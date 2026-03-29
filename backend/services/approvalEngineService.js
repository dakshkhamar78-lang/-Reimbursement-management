import Expense from '../models/Expense.js';
import ApprovalFlow from '../models/ApprovalFlow.js';
import User from '../models/User.js';
import Role from '../models/Role.js';
import { APPROVAL_STATUS, EXPENSE_STATUS } from '../config/constants.js';

class ApprovalEngineService {
  // Initialize approval chain for an expense - supports multi-level sequential approvals
  async initializeApprovalChain(expense, flow = null) {
    try {
      console.log('🔄 Initializing approval chain for expense:', expense._id);

      // Find or use provided approval flow
      let approvalFlow = flow;
      if (!approvalFlow) {
        approvalFlow = await ApprovalFlow.findDefaultForCompany(expense.companyId);
      }

      console.log('📋 Using approval flow:', approvalFlow?.name || 'default');

      // If no flow configured, create default 3-level chain: Manager → Finance → Director
      if (!approvalFlow) {
        console.log('⚠️ No approval flow found, creating default chain');
        return await this._createDefaultApprovalChain(expense);
      }

      // Build approval chain from flow configuration
      const approvalChain = [];

      for (const levelConfig of approvalFlow.levels) {
        let approver = null;

        // Get approver for this level
        if (levelConfig.specificApproverId) {
          // Specific approver designated
          approver = await User.findById(levelConfig.specificApproverId);
        } else {
          // Find user with required role
          approver = await User.findOne({
            companyId: expense.companyId,
            role: levelConfig.approverRoleId?.name || 'manager',
            isActive: true,
            _id: { $ne: expense.userId }
          });
        }

        if (approver) {
          approvalChain.push({
            approverId: approver._id,
            level: levelConfig.level,
            role: approver.role,
            status: approvalChain.length === 0 ? APPROVAL_STATUS.PENDING : 'waiting',
            comments: '',
            decidedAt: null,
          });
        }
      }

      // If no approvers found in flow, fall back to default
      if (approvalChain.length === 0) {
        console.log('⚠️ No approvers found in flow, using default chain');
        return await this._createDefaultApprovalChain(expense);
      }

      console.log('✅ Built approval chain with', approvalChain.length, 'levels');

      expense.approvalChain = approvalChain;
      expense.currentApproverId = approvalChain[0].approverId;
      expense.currentApprovalStep = 1;
      expense.status = EXPENSE_STATUS.PENDING;
      expense.approvalFlowId = approvalFlow._id;

      await expense.save();

      console.log('✅ Expense saved with approval chain. Current approver:', expense.currentApproverId);

      return {
        initialized: true,
        autoApproved: false,
        approvers: approvalChain.map(a => a.approverId),
        currentApprover: expense.currentApproverId,
        chainLength: approvalChain.length,
      };
    } catch (error) {
      console.error('❌ Initialize approval chain error:', error.message);
      throw error;
    }
  }

  // Helper method: Create default 3-level approval chain
  async _createDefaultApprovalChain(expense) {
    const approvalChain = [];

    // Find potential approvers by role
    const users = await User.find({
      companyId: expense.companyId,
      role: { $in: ['manager', 'finance', 'director', 'admin'] },
      isActive: true,
      _id: { $ne: expense.userId }
    }).sort({ role: 1 });

    if (users.length === 0) {
      // Keep as pending if no approvers available (manual admin action required)
      console.log('⚠️ No approvers found, keeping expense pending for manual review');
      expense.status = EXPENSE_STATUS.PENDING;
      expense.currentApproverId = null;
      expense.currentApprovalStep = null;
      await expense.save();
      return {
        initialized: true,
        autoApproved: false,
        requiresManualReview: true,
        chainLength: 0,
      };
    }

    // Level 1: Manager approval (if employee submitted it, they likely have a direct manager, or fallback to any general manager)
    let manager = null;
    if (expense.userId) {
       const userDoc = await User.findById(expense.userId);
       if (userDoc && userDoc.managerId) {
          manager = users.find(u => u._id.equals(userDoc.managerId));
       }
    }
    if (!manager) {
       manager = users.find(u => u.role === 'manager');
    }

    if (manager) {
      // Only push if manager isn't the one who submitted the expense!
      if (manager._id.toString() !== expense.userId.toString()) {
        approvalChain.push({
          approverId: manager._id,
          level: 1,
          role: 'manager',
          status: APPROVAL_STATUS.PENDING,
          comments: '',
          decidedAt: null,
        });
      }
    }

    // Level 2: Finance approval
    const finance = users.find(u => u.role === 'finance');
    if (finance && finance._id.toString() !== expense.userId.toString() && finance._id.toString() !== manager?._id.toString()) {
      approvalChain.push({
        approverId: finance._id,
        level: approvalChain.length + 1,
        role: 'finance',
        status: approvalChain.length === 0 ? APPROVAL_STATUS.PENDING : 'waiting',
        comments: '',
        decidedAt: null,
      });
    }

    // Level 3: Director approval
    const director = users.find(u => u.role === 'director' || u.role === 'admin');
    if (director && director._id.toString() !== expense.userId.toString() && director._id.toString() !== finance?._id.toString() && director._id.toString() !== manager?._id.toString()) {
      approvalChain.push({
        approverId: director._id,
        level: approvalChain.length + 1,
        role: director.role,
        status: approvalChain.length === 0 ? APPROVAL_STATUS.PENDING : 'waiting',
        comments: '',
        decidedAt: null,
      });
    }

    // If less than specific levels, use first available approver
    if (approvalChain.length === 0 && users.length > 0) {
      approvalChain.push({
        approverId: users[0]._id,
        level: 1,
        role: users[0].role,
        status: APPROVAL_STATUS.PENDING,
        comments: '',
        decidedAt: null,
      });
    }

    expense.approvalChain = approvalChain;
    expense.currentApproverId = approvalChain[0]?.approverId || null;
    expense.currentApprovalStep = 1;
    expense.status = EXPENSE_STATUS.PENDING;

    await expense.save();

    return {
      initialized: true,
      autoApproved: false,
      approvers: approvalChain.map(a => a.approverId),
      currentApprover: expense.currentApproverId,
      chainLength: approvalChain.length,
    };
  }

  // Process approval/rejection decision - handles multi-level sequential approvals
  async processDecision(expenseId, approverId, decision, comments = '') {
    try {
      console.log('🔄 Processing decision:', { expenseId, approverId, decision });

      const expense = await Expense.findById(expenseId)
        .populate('companyId')
        .populate('userId', 'firstName lastName email');

      if (!expense) {
        throw new Error('Expense not found');
      }

      console.log('📋 Current expense status:', expense.status);
      console.log('👤 Current approver:', expense.currentApproverId?.toString());
      console.log('🔗 Current step:', expense.currentApprovalStep);

      // Verify approver is authorized
      const approverIdStr = approverId.toString();
      const currentApproverStr = expense.currentApproverId?.toString();

      // Check if user is the current approver OR has admin override
      const isCurrentApprover = currentApproverStr === approverIdStr;
      const approver = await User.findById(approverId);
      const isAdmin = approver?.role === 'admin';

      if (!isCurrentApprover && !isAdmin) {
        console.log('❌ Authorization failed:', { isCurrentApprover, isAdmin, approverIdStr, currentApproverStr });
        throw new Error('You are not authorized to approve this expense');
      }

      // Find the current pending approval item
      let approvalItem = expense.approvalChain.find(
        item => item.approverId.toString() === approverIdStr &&
                item.status === APPROVAL_STATUS.PENDING
      );

      // If admin override, find ANY pending item
      if (!approvalItem && isAdmin) {
        approvalItem = expense.approvalChain.find(
          item => item.status === APPROVAL_STATUS.PENDING
        );
      }

      if (!approvalItem) {
        throw new Error('No pending approval found for this expense');
      }

      // Normalize decision value
      const normalizedDecision = decision.toLowerCase() === 'rejected' ? APPROVAL_STATUS.REJECTED : APPROVAL_STATUS.APPROVED;

      // Record decision
      approvalItem.status = normalizedDecision;
      approvalItem.comments = comments || '';
      approvalItem.decidedAt = new Date();

      console.log('✅ Updated approval item at level', approvalItem.level, ':', approvalItem.status);

      // Handle rejection - mark entire expense as rejected
      if (normalizedDecision === APPROVAL_STATUS.REJECTED) {
        expense.status = EXPENSE_STATUS.REJECTED;
        expense.currentApproverId = null;
        expense.currentApprovalStep = null;
        await expense.save();

        console.log('❌ Expense rejected at level', approvalItem.level);
        return {
          completed: true,
          approved: false,
          status: EXPENSE_STATUS.REJECTED,
          message: `Expense has been rejected at approval level ${approvalItem.level}`,
          rejectedAt: approvalItem.decidedAt,
        };
      }

      // Handle approval - find next level and activate it
      const currentLevel = approvalItem.level;
      const nextApprovalItem = expense.approvalChain.find(
        item => item.level > currentLevel && item.status === 'waiting'
      );

      if (nextApprovalItem) {
        // Activate next approver
        nextApprovalItem.status = APPROVAL_STATUS.PENDING;
        expense.currentApproverId = nextApprovalItem.approverId;
        expense.currentApprovalStep = nextApprovalItem.level;

        await expense.save();

        console.log('➡️ Moved to approval level', nextApprovalItem.level, 'Approver:', nextApprovalItem.approverId);
        return {
          completed: false,
          approved: false,
          status: EXPENSE_STATUS.PENDING,
          message: `Approved at level ${currentLevel}. Forwarded to level ${nextApprovalItem.level}`,
          nextApprover: nextApprovalItem.approverId,
          nextLevel: nextApprovalItem.level,
          currentStep: expense.currentApprovalStep,
          totalSteps: expense.approvalChain.length,
        };
      } else {
        // All approvals complete! Expense is fully approved
        expense.status = EXPENSE_STATUS.APPROVED;
        expense.approvedAt = new Date();
        expense.currentApproverId = null;
        expense.currentApprovalStep = null;

        await expense.save();

        console.log('✅ Expense fully approved at all', expense.approvalChain.length, 'levels');
        return {
          completed: true,
          approved: true,
          status: EXPENSE_STATUS.APPROVED,
          message: 'Expense has been fully approved at all levels',
          approvedAt: expense.approvedAt,
          totalSteps: expense.approvalChain.length,
        };
      }
    } catch (error) {
      console.error('❌ Process decision error:', error.message);
      throw error;
    }
  }

  // Get pending approvals for a user - returns only expenses waiting for their action
  async getPendingApprovals(userId, options = {}) {
    try {
      console.log('🔍 Getting pending approvals for user:', userId);

      const user = await User.findById(userId);
      if (!user) {
        throw new Error('User not found');
      }

      console.log('👤 User role:', user.role, 'Company:', user.companyId);

      let query = {
        status: EXPENSE_STATUS.PENDING,
      };

      // Admin sees all pending approvals in their company (can override any level)
      if (user.role === 'admin') {
        query.companyId = user.companyId;
        console.log('👑 Admin query - all company pending expenses');
      }
      // Managers and other approvers only see expenses where they are the current approver
      else {
        query.currentApproverId = userId;
        query.companyId = user.companyId;
        console.log('👔 Role:', user.role, 'query - only assigned to user');
      }

      // Pagination support
      const page = options.page || 1;
      const limit = options.limit || 20;
      const skip = (page - 1) * limit;

      const expenses = await Expense.find(query)
        .populate('userId', 'firstName lastName email department avatar')
        .populate('companyId', 'name currency')
        .populate('approvalChain.approverId', 'firstName lastName email role')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);

      const total = await Expense.countDocuments(query);

      console.log(`📋 Found ${expenses.length} pending approvals (Page ${page}/${Math.ceil(total / limit)})`);

      // Calculate stats
      const stats = {
        pending: expenses.length,
        totalAmount: expenses.reduce((sum, e) => sum + (e.amount || 0), 0),
      };

      return {
        approvals: expenses,
        count: expenses.length,
        stats,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
      };
    } catch (error) {
      console.error('❌ Get pending approvals error:', error.message);
      throw error;
    }
  }

  // Get approval history for an expense
  async getApprovalHistory(expenseId) {
    const expense = await Expense.findById(expenseId)
      .populate('approvalChain.approverId', 'firstName lastName email role avatar')
      .populate('userId', 'firstName lastName email')
      .populate('companyId');

    if (!expense) {
      throw new Error('Expense not found');
    }

    return {
      expenseId: expense._id,
      status: expense.status,
      submittedBy: expense.userId,
      amount: expense.amount,
      currency: expense.currency,
      category: expense.category,
      description: expense.description,
      approvalChain: expense.approvalChain,
      createdAt: expense.createdAt,
      approvedAt: expense.approvedAt,
    };
  }

  // Get approval stats for a user or company
  async getApprovalStats(userId, companyId) {
    try {
      console.log('📊 Getting approval stats for user:', userId, 'company:', companyId);

      const user = await User.findById(userId);
      const query = { companyId };

      // Admin can query any company, others only see their own
      if (!user?.role === 'admin') {
        query.companyId = user?.companyId;
      }

      const stats = await Expense.aggregate([
        { $match: query },
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 },
            totalAmount: { $sum: '$amount' },
            avgAmount: { $avg: '$amount' },
          },
        },
      ]);

      // Calculate approval time
      const approvedExpenses = await Expense.find({
        ...query,
        status: EXPENSE_STATUS.APPROVED,
        approvedAt: { $exists: true },
        createdAt: { $exists: true },
      });

      const avgApprovalTime = approvedExpenses.length > 0
        ? approvedExpenses.reduce((sum, e) => {
            const hours = (e.approvedAt - e.createdAt) / (1000 * 60 * 60);
            return sum + hours;
          }, 0) / approvedExpenses.length
        : 0;

      // Format result
      const result = {
        pending: 0,
        approved: 0,
        rejected: 0,
        totalAmount: 0,
        avgAmount: 0,
        avgApprovalTimeHours: Math.round(avgApprovalTime * 10) / 10,
      };

      stats.forEach(stat => {
        result[stat._id] = stat.count;
        result.totalAmount += stat.totalAmount;
      });

      // Calculate overall average
      const totalCount = result.pending + result.approved + result.rejected;
      result.avgAmount = totalCount > 0 ? Math.round((result.totalAmount / totalCount) * 100) / 100 : 0;

      console.log('✅ Approval stats:', result);
      return result;
    } catch (error) {
      console.error('❌ Get approval stats error:', error.message);
      throw error;
    }
  }

  // Check percentage-based approval rule
  async checkPercentageRule(expense, level, percentageRequired) {
    const levelApprovals = expense.approvalChain.filter(
      item => item.level === level
    );

    const totalApprovers = levelApprovals.length;
    const approvedCount = levelApprovals.filter(
      item => item.status === APPROVAL_STATUS.APPROVED
    ).length;

    const approvalPercentage = totalApprovers > 0
      ? (approvedCount / totalApprovers) * 100
      : 0;

    console.log(`🔍 Level ${level}: ${approvedCount}/${totalApprovers} approved (${approvalPercentage.toFixed(1)}% >= ${percentageRequired}%)`);
    return approvalPercentage >= percentageRequired;
  }

  // Check specific approver rule
  async checkSpecificApproverRule(expense, requiredApproversRole) {
    const approversWithRole = expense.approvalChain.filter(
      item => item.role === requiredApproversRole && item.status === APPROVAL_STATUS.APPROVED
    );

    console.log(`🔍 Looking for ${requiredApproversRole}: found ${approversWithRole.length}`);
    return approversWithRole.length > 0;
  }

  // Check hybrid rule (percentage OR specific)
  async checkHybridRule(expense, level, percentageRequired, requiredApproverRole) {
    const percentagePass = await this.checkPercentageRule(expense, level, percentageRequired);
    const specificPass = await this.checkSpecificApproverRule(expense, requiredApproverRole);

    console.log(`🔍 Hybrid rule: percentage=${percentagePass}, specific=${specificPass}`);
    return percentagePass || specificPass;
  }
}

export default new ApprovalEngineService();
