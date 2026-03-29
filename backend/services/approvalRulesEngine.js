import { APPROVAL_STATUS } from '../config/constants.js';

/**
 * Approval Rules Engine
 * Handles conditional approval logic: percentage-based, specific approver, hybrid rules
 */
class ApprovalRulesEngine {
  /**
   * Evaluate if an approval level can auto-approve based on configured rules
   * @param {Object} expense - The expense document with approvalChain
   * @param {Object} levelConfig - The level configuration from ApprovalFlow
   * @returns {boolean} - True if level meets auto-approval criteria
   */
  evaluateRule(expense, levelConfig) {
    if (!levelConfig) return false;

    try {
      switch (levelConfig.condition?.type) {
        case 'percentage':
          return this.evaluatePercentageRule(expense, levelConfig);
        case 'specific':
          return this.evaluateSpecificApproverRule(expense, levelConfig);
        case 'hybrid':
          return this.evaluateHybridRule(expense, levelConfig);
        default:
          return false;
      }
    } catch (error) {
      console.error('❌ Error evaluating rule:', error.message);
      return false;
    }
  }

  /**
   * Percentage-based rule: X% of approvers at this level must approve
   * Useful for parallel approvals where multiple approvers are needed
   */
  evaluatePercentageRule(expense, levelConfig) {
    const levelApprovals = expense.approvalChain.filter(
      item => item.level === levelConfig.level
    );

    if (levelApprovals.length === 0) return false;

    const requiredPercentage = levelConfig.percentageRequired || 50;
    const approvedCount = levelApprovals.filter(
      item => item.status === APPROVAL_STATUS.APPROVED
    ).length;

    const approvalPercentage = (approvedCount / levelApprovals.length) * 100;

    console.log(
      `🔍 Percentage rule: ${approvedCount}/${levelApprovals.length} (${approvalPercentage.toFixed(1)}% >= ${requiredPercentage}%)`
    );

    return approvalPercentage >= requiredPercentage;
  }

  /**
   * Specific approver rule: Requires approval from a specific role or user
   * Useful for CFO approval, director signoff, etc.
   */
  evaluateSpecificApproverRule(expense, levelConfig) {
    const requiredRole = levelConfig.condition?.value;

    if (!requiredRole) return false;

    const hasApprovalFromRole = expense.approvalChain.some(
      item => item.role === requiredRole && item.status === APPROVAL_STATUS.APPROVED
    );

    console.log(`🔍 Specific approver rule: Looking for ${requiredRole} approval - ${hasApprovalFromRole ? 'Found' : 'Not found'}`);

    return hasApprovalFromRole;
  }

  /**
   * Hybrid rule: Combines percentage and specific approver with AND/OR logic
   * Example: (60% approved) OR (CFO approved)
   */
  evaluateHybridRule(expense, levelConfig) {
    const condition = levelConfig.condition;
    const percentagePass = this.evaluatePercentageRule(expense, levelConfig);
    const specificPass = this.evaluateSpecificApproverRule(expense, levelConfig);

    const logic = condition?.logic || 'OR';

    if (logic === 'OR') {
      const result = percentagePass || specificPass;
      console.log(`🔍 Hybrid OR rule: ${percentagePass} OR ${specificPass} = ${result}`);
      return result;
    } else if (logic === 'AND') {
      const result = percentagePass && specificPass;
      console.log(`🔍 Hybrid AND rule: ${percentagePass} AND ${specificPass} = ${result}`);
      return result;
    }

    return false;
  }

  /**
   * Get next approvers for a specific level
   * @param {Object} approvalFlow - The approval flow configuration
   * @param {number} level - The current level
   * @returns {Array} - Array of approver objects for next level
   */
  getNextApproversForLevel(approvalFlow, level) {
    const nextLevelConfig = approvalFlow.levels.find(l => l.level === level + 1);
    return nextLevelConfig ? [nextLevelConfig] : [];
  }

  /**
   * Check if expense qualifies for amount-based approval rule
   * @param {number} amount - Expense amount
   * @param {number} threshold - Threshold amount
   * @returns {boolean} - True if amount exceeds threshold
   */
  checkAmountThreshold(amount, threshold) {
    return amount >= threshold;
  }

  /**
   * Check if expense category requires specific approval
   * @param {string} category - Expense category
   * @param {Array} restrictedCategories - Categories requiring special approval
   * @returns {boolean} - True if category is in restricted list
   */
  checkCategoryRestriction(category, restrictedCategories = []) {
    if (!restrictedCategories || restrictedCategories.length === 0) return false;
    return restrictedCategories.includes(category);
  }

  /**
   * Evaluate all conditions to determine if expense can auto-approve
   * @param {Object} expense - The expense document
   * @param {Object} approvalFlow - The approval flow configuration
   * @returns {boolean} - True if qualifies for auto-approval
   */
  canAutoApprove(expense, approvalFlow) {
    if (!approvalFlow || !expense) return false;

    // Check amount threshold
    if (approvalFlow.triggers?.amountThreshold) {
      if (!this.checkAmountThreshold(expense.amount, approvalFlow.triggers.amountThreshold)) {
        return false;
      }
    }

    // Check category restriction
    if (approvalFlow.triggers?.categories) {
      if (this.checkCategoryRestriction(expense.category, approvalFlow.triggers.categories)) {
        return false;
      }
    }

    // Check each level's rule
    for (const levelConfig of approvalFlow.levels) {
      if (!this.evaluateRule(expense, levelConfig)) {
        return false;
      }
    }

    return true;
  }

  /**
   * Get approval summary for UI display
   * @param {Object} expense - The expense with approvalChain
   * @returns {Object} - Summary object with progress, stats, next approver info
   */
  getApprovalSummary(expense) {
    if (!expense.approvalChain || expense.approvalChain.length === 0) {
      return null;
    }

    const total = expense.approvalChain.length;
    const approved = expense.approvalChain.filter(
      item => item.status === APPROVAL_STATUS.APPROVED
    ).length;
    const rejected = expense.approvalChain.filter(
      item => item.status === APPROVAL_STATUS.REJECTED
    ).length;
    const pending = expense.approvalChain.find(item => item.status === APPROVAL_STATUS.PENDING);

    const progressPercentage = Math.round((approved / total) * 100);

    return {
      progressPercentage,
      approvedCount: approved,
      rejectedCount: rejected,
      totalCount: total,
      isRejected: rejected > 0,
      isApproved: approved === total,
      isPending: !rejected > 0 && approved < total,
      nextApprover: pending,
      currentStep: expense.currentApprovalStep,
      totalSteps: total,
    };
  }
}

export default new ApprovalRulesEngine();
