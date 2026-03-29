import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { ROLES } from '../config/constants.js';

// Generate JWT token
export const generateToken = (userId, expiresIn = process.env.JWT_EXPIRE) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn });
};

// Generate refresh token
export const generateRefreshToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, { 
    expiresIn: process.env.JWT_REFRESH_EXPIRE 
  });
};

// Verify JWT token
export const verifyToken = (token) => {
  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    throw new Error('Invalid or expired token');
  }
};

// Generate password reset token
export const generatePasswordResetToken = () => {
  const resetToken = crypto.randomBytes(32).toString('hex');
  
  return {
    resetToken,
    hashedToken: crypto.createHash('sha256').update(resetToken).digest('hex'),
  };
};

// Get user role hierarchy
export const getUserRoleHierarchy = (role) => {
  const hierarchy = {
    [ROLES.EMPLOYEE]: 1,
    [ROLES.MANAGER]: 2,
    [ROLES.ADMIN]: 3,
  };
  
  return hierarchy[role] || 0;
};

// Check if user has permission to perform action
export const hasPermission = (userRole, requiredPermission) => {
  const permissionMatrix = {
    [ROLES.ADMIN]: ['manage_company', 'manage_users', 'manage_workflows', 'view_all_expenses', 'approve_all_expenses'],
    [ROLES.MANAGER]: ['approve_expenses', 'view_team_expenses', 'submit_expenses', 'view_own_expenses'],
    [ROLES.EMPLOYEE]: ['submit_expenses', 'view_own_expenses'],
  };
  
  return permissionMatrix[userRole]?.includes(requiredPermission) || false;
};
