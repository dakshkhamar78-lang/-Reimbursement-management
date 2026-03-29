import User from '../models/User.js';
import Company from '../models/Company.js';
import Role from '../models/Role.js';
import { PERMISSIONS } from '../config/constants.js';

// @desc    Get all users (filtered by company and role)
// @route   GET /api/users
// @access  Private (Admin only)
export const getUsers = async (req, res, next) => {
  try {
    console.log('📥 Fetching users for company:', req.user.companyId);
    
    const { role, department, isActive, page = 1, limit = 20, search } = req.query;

    const query = { companyId: req.user.companyId };

    // Apply filters
    if (role) query.role = role;
    if (department) query.department = department;
    if (isActive !== undefined) query.isActive = isActive === 'true';

    // Search by name or email
    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    console.log('🔍 User query:', JSON.stringify(query));

    // Pagination
    const skip = (page - 1) * limit;

    const users = await User.find(query)
      .populate('managerId', 'firstName lastName email')
      .populate('companyId', 'name currency country')
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await User.countDocuments(query);

    console.log(`✅ Found ${users.length} users (Page ${page}/${Math.ceil(total / limit)})`);

    res.json({
      success: true,
      data: {
        users,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    console.error('❌ Get users error:', error.message);
    next(error);
  }
};

// @desc    Get single user
// @route   GET /api/users/:id
// @access  Private (Admin or same user)
export const getUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id)
      .populate('managerId', 'firstName lastName email role')
      .populate('companyId', 'name currency country logo')
      .select('-password');

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Check permissions
    if (user.companyId._id.toString() !== req.user.companyId.toString() && 
        req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to view this user' });
    }

    res.json({
      success: true,
      data: { user },
    });
  } catch (error) {
    console.error('❌ Get user error:', error.message);
    next(error);
  }
};

// @desc    Create new user
// @route   POST /api/users
// @access  Private (Admin only)
export const createUser = async (req, res, next) => {
  try {
    console.log('📝 Creating new user:', req.body);
    
    const { email, password, firstName, lastName, role, department, managerId, approvalLimit } = req.body;

    // Validate required fields
    if (!email || !password || !firstName || !lastName) {
      return res.status(400).json({ 
        success: false, 
        message: 'Missing required fields',
        received: { email, password, firstName, lastName }
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email, companyId: req.user.companyId });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'User with this email already exists' });
    }

    // Create user
    const user = await User.create({
      email,
      password,
      firstName,
      lastName,
      role: role || 'employee',
      department,
      companyId: req.user.companyId,
      managerId: managerId || null,
      approvalLimit: approvalLimit || 0,
    });

    console.log('✅ User created:', user._id);

    // Populate user data
    const populatedUser = await User.findById(user._id)
      .populate('managerId', 'firstName lastName email')
      .populate('companyId', 'name currency')
      .select('-password');

    res.status(201).json({
      success: true,
      data: { user: populatedUser },
    });
  } catch (error) {
    console.error('❌ Create user error:', error.message);
    next(error);
  }
};

// @desc    Update user
// @route   PUT /api/users/:id
// @access  Private (Admin or user themselves)
export const updateUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Check permissions
    if (user.companyId.toString() !== req.user.companyId.toString() && 
        req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to update this user' });
    }

    const { firstName, lastName, department, managerId, approvalLimit, role, isActive } = req.body;

    // Update allowed fields
    if (firstName) user.firstName = firstName;
    if (lastName) user.lastName = lastName;
    if (department) user.department = department;
    if (managerId !== undefined) user.managerId = managerId;
    if (approvalLimit !== undefined) user.approvalLimit = approvalLimit;
    if (role && req.user.role === 'admin') user.role = role;
    if (isActive !== undefined && req.user.role === 'admin') user.isActive = isActive;

    await user.save();

    // Populate updated user
    const updatedUser = await User.findById(user._id)
      .populate('managerId', 'firstName lastName email')
      .populate('companyId', 'name currency')
      .select('-password');

    res.json({
      success: true,
      data: { user: updatedUser },
    });
  } catch (error) {
    console.error('❌ Update user error:', error.message);
    next(error);
  }
};

// @desc    Delete/deactivate user
// @route   DELETE /api/users/:id
// @access  Private (Admin only)
export const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Check permissions
    if (user.companyId.toString() !== req.user.companyId.toString() && 
        req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this user' });
    }

    // Soft delete - deactivate user
    user.isActive = false;
    await user.save();

    res.json({
      success: true,
      data: { message: 'User deactivated successfully' },
    });
  } catch (error) {
    console.error('❌ Delete user error:', error.message);
    next(error);
  }
};

// @desc    Get user statistics
// @route   GET /api/users/stats
// @access  Private (Admin only)
export const getUserStats = async (req, res, next) => {
  try {
    const companyId = req.user.companyId;

    // Get counts by role
    const adminCount = await User.countDocuments({ companyId, role: 'admin', isActive: true });
    const managerCount = await User.countDocuments({ companyId, role: 'manager', isActive: true });
    const employeeCount = await User.countDocuments({ companyId, role: 'employee', isActive: true });
    const totalCount = await User.countDocuments({ companyId, isActive: true });

    // Get recent activity
    const recentUsers = await User.find({ companyId })
      .select('firstName lastName email role createdAt')
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({
      success: true,
      data: {
        total: totalCount,
        byRole: {
          admin: adminCount,
          manager: managerCount,
          employee: employeeCount,
        },
        recentUsers,
      },
    });
  } catch (error) {
    console.error('❌ Get user stats error:', error.message);
    next(error);
  }
};

// @desc    Invite user by email
// @route   POST /api/users/invite
// @access  Private (Admin only)
export const inviteUser = async (req, res, next) => {
  try {
    const { email, role, department } = req.body;

    if (!email) {
      return res.status(400).json({ success: false, message: 'Email is required' });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email, companyId: req.user.companyId });
    if (existingUser) {
      return res.status(400).json({ 
        success: false, 
        message: 'User already exists in this company' 
      });
    }

    // Generate temporary password and invite token
    const tempPassword = Math.random().toString(36).slice(-8);
    const inviteToken = Math.random().toString(36).slice(-16);

    // Create pending user
    const user = await User.create({
      email,
      password: tempPassword, // Will be changed on first login
      firstName: 'Pending',
      lastName: 'User',
      role: role || 'employee',
      department,
      companyId: req.user.companyId,
      isActive: false, // Activate after they accept invite
    });

    // TODO: Send email with invite link and temporary password
    // For now, return the invite details
    console.log('📧 Invite created for:', email, 'Temp password:', tempPassword);

    res.json({
      success: true,
      data: {
        message: 'Invitation created successfully',
        inviteToken,
        tempPassword,
        user: {
          id: user._id,
          email: user.email,
          role: user.role,
        },
      },
    });
  } catch (error) {
    console.error('❌ Invite user error:', error.message);
    next(error);
  }
};
