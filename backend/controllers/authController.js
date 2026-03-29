import User from '../models/User.js';
import Company from '../models/Company.js';
import Role from '../models/Role.js';
import { generateToken, generateRefreshToken } from '../services/authService.js';
import currencyService from '../services/currencyService.js';
import { ROLES } from '../config/constants.js';

// @desc    Register new user and create company
// @route   POST /api/auth/signup
// @access  Public
export const signup = async (req, res, next) => {
  try {
    console.log('📝 Signup request received:', req.body);
    
    const { email, password, firstName, lastName, companyName, country } = req.body;

    // Validate required fields
    if (!email || !password || !firstName || !lastName || !companyName || !country) {
      console.error('❌ Missing required fields:', { email, password, firstName, lastName, companyName, country });
      return res.status(400).json({ 
        success: false, 
        message: 'Missing required fields',
        received: { email: !!email, password: !!password, firstName: !!firstName, lastName: !!lastName, companyName: !!companyName, country: !!country }
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      console.warn('⚠️ User already exists:', email);
      return res.status(400).json({ success: false, message: 'User already exists' });
    }

    console.log('✅ Creating company:', companyName, 'in country:', country);
    // Create company with auto-currency detection
    const company = await Company.createWithAutoCurrency(companyName, country);
    console.log('✅ Company created:', company._id);

    console.log('✅ Creating admin user:', email);
    // Create admin user
    const user = await User.create({
      email,
      password,
      firstName,
      lastName,
      role: ROLES.ADMIN,
      companyId: company._id,
    });
    console.log('✅ User created:', user._id);

    // Create default roles
    await Role.createDefaultRoles(company._id);
    console.log('✅ Default roles created');

    // Generate tokens
    const token = generateToken(user._id);
    const refreshToken = generateRefreshToken(user._id);

    console.log('✅ Signup successful for:', email);
    res.status(201).json({
      success: true,
      data: {
        user: {
          id: user._id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
          companyId: company._id,
        },
        company: {
          id: company._id,
          name: company.name,
          currency: company.currency,
          country: company.country,
        },
        token,
        refreshToken,
      },
    });
  } catch (error) {
    console.error('❌ Signup error:', error.message);
    console.error('Stack trace:', error.stack);
    next(error);
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email and password' });
    }

    // Find user with password field
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    // Check if user is active
    if (!user.isActive) {
      return res.status(403).json({ success: false, message: 'Account is deactivated' });
    }

    // Verify password
    const isPasswordMatch = await user.comparePassword(password);
    if (!isPasswordMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    // Generate tokens
    const token = generateToken(user._id);
    const refreshToken = generateRefreshToken(user._id);

    res.json({
      success: true,
      data: {
        user: {
          id: user._id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
          companyId: user.companyId,
          avatar: user.avatar,
        },
        token,
        refreshToken,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current user profile
// @route   GET /api/auth/me
// @access  Private
export const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id)
      .populate('companyId')
      .select('-password');

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.json({
      success: true,
      data: {
        user: {
          id: user._id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
          companyId: user.companyId,
          avatar: user.avatar,
          permissions: user.permissions,
        },
        company: user.companyId,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user profile
// @route   PUT /api/auth/me
// @access  Private
export const updateProfile = async (req, res, next) => {
  try {
    const { firstName, lastName, avatar } = req.body;

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { firstName, lastName, avatar },
      { new: true, runValidators: true }
    );

    res.json({
      success: true,
      data: {
        id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        avatar: user.avatar,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Change password
// @route   PUT /api/auth/change-password
// @access  Private
export const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, message: 'Please provide current and new password' });
    }

    const user = await User.findById(req.user.id).select('+password');

    // Verify current password
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Current password is incorrect' });
    }

    // Update password
    user.password = newPassword;
    await user.save();

    res.json({
      success: true,
      message: 'Password changed successfully',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Refresh access token
// @route   POST /api/auth/refresh
// @access  Public
export const refreshToken = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({ success: false, message: 'Refresh token required' });
    }

    // Verify refresh token (implement proper verification)
    const newAccessToken = generateToken(req.user?.id || 'temp');

    res.json({
      success: true,
      data: { token: newAccessToken },
    });
  } catch (error) {
    next(error);
  }
};
