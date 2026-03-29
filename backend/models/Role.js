import mongoose from 'mongoose';

const roleSchema = new mongoose.Schema({
  companyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
    required: true,
    index: true,
  },
  name: {
    type: String,
    required: [true, 'Role name is required'],
    trim: true,
  },
  description: {
    type: String,
    trim: true,
  },
  permissions: [{
    type: String,
  }],
  approvalLevel: {
    type: Number,
    default: 1,
    min: 1,
  },
  isSystemRole: {
    type: Boolean,
    default: false,
  },
  color: {
    type: String,
    default: '#6B7280',
  },
}, {
  timestamps: true,
});

// Ensure unique role names per company
roleSchema.index({ companyId: 1, name: 1 }, { unique: true });

// Static method to create default roles for a company
roleSchema.statics.createDefaultRoles = async function(companyId) {
  const defaultRoles = [
    {
      name: 'Admin',
      description: 'Full access to all company features',
      permissions: [
        'manage_company',
        'manage_users',
        'manage_workflows',
        'view_all_expenses',
        'approve_all_expenses',
        'delete_expenses',
        'manage_settings',
      ],
      approvalLevel: 5,
      isSystemRole: true,
      color: '#EF4444',
    },
    {
      name: 'Manager',
      description: 'Can approve team expenses and view reports',
      permissions: [
        'approve_expenses',
        'view_team_expenses',
        'submit_expenses',
        'view_own_expenses',
      ],
      approvalLevel: 2,
      isSystemRole: true,
      color: '#3B82F6',
    },
    {
      name: 'Employee',
      description: 'Can submit and view own expenses',
      permissions: [
        'submit_expenses',
        'view_own_expenses',
      ],
      approvalLevel: 1,
      isSystemRole: true,
      color: '#10B981',
    },
    {
      name: 'Finance',
      description: 'Can review budgets and approve finance-level expenses',
      permissions: [
        'approve_expenses',
        'view_all_expenses',
        'submit_expenses',
        'view_own_expenses',
      ],
      approvalLevel: 3,
      isSystemRole: true,
      color: '#8B5CF6',
    },
    {
      name: 'Director',
      description: 'High-level approval authority',
      permissions: [
        'approve_expenses',
        'view_all_expenses',
        'submit_expenses',
        'view_own_expenses',
        'approve_all_expenses',
      ],
      approvalLevel: 4,
      isSystemRole: true,
      color: '#F59E0B',
    },
  ];
  
  const roles = await Promise.all(
    defaultRoles.map(role => 
      this.findOneAndUpdate(
        { companyId, name: role.name },
        { ...role, companyId },
        { upsert: true, new: true }
      )
    )
  );
  
  return roles;
};

// Method to check if role has permission
roleSchema.methods.hasPermission = function(permission) {
  return this.permissions.includes(permission);
};

const Role = mongoose.model('Role', roleSchema);

export default Role;
