import Company from '../models/Company.js';
import User from '../models/User.js';
import Role from '../models/Role.js';

// @desc    Get company details
// @route   GET /api/companies/:id
// @access  Private
export const getCompany = async (req, res, next) => {
  try {
    const company = await Company.findById(req.params.id || req.user.companyId);

    if (!company) {
      return res.status(404).json({ success: false, message: 'Company not found' });
    }

    res.json({
      success: true,
      data: { company },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update company settings
// @route   PUT /api/companies/:id
// @access  Private (Admin)
export const updateCompany = async (req, res, next) => {
  try {
    const { name, logo, settings } = req.body;

    const company = await Company.findByIdAndUpdate(
      req.params.id || req.user.companyId,
      { name, logo, settings },
      { new: true, runValidators: true }
    );

    if (!company) {
      return res.status(404).json({ success: false, message: 'Company not found' });
    }

    res.json({
      success: true,
      data: { company },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all company members
// @route   GET /api/companies/:id/members
// @access  Private (Admin, Manager)
export const getCompanyMembers = async (req, res, next) => {
  try {
    const members = await User.find({ 
      companyId: req.params.id || req.user.companyId,
      isActive: true 
    })
      .select('-password')
      .populate('companyId');

    res.json({
      success: true,
      data: { members },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Invite team member
// @route   POST /api/companies/:id/invite
// @access  Private (Admin)
export const inviteMember = async (req, res, next) => {
  try {
    const { email, role } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({ 
        success: false, 
        message: 'User with this email already exists' 
      });
    }

    // For now, just return invitation info (implement actual email sending)
    res.json({
      success: true,
      data: {
        message: 'Invitation would be sent',
        email,
        role,
        companyId: req.params.id || req.user.companyId,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create role
// @route   POST /api/companies/roles
// @access  Private (Admin)
export const createRole = async (req, res, next) => {
  try {
    const { name, description, permissions, approvalLevel, color } = req.body;

    const role = await Role.create({
      companyId: req.user.companyId,
      name,
      description,
      permissions,
      approvalLevel,
      color,
    });

    res.status(201).json({
      success: true,
      data: { role },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all roles for company
// @route   GET /api/companies/roles
// @access  Private
export const getRoles = async (req, res, next) => {
  try {
    const roles = await Role.find({ companyId: req.user.companyId });

    res.json({
      success: true,
      data: { roles },
    });
  } catch (error) {
    next(error);
  }
};
