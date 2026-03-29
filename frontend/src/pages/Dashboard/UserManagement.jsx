import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks';
import useUserStore from '../../store/useUserStore';
import Card from '@/components/common/Card/Card';
import Button from '@/components/common/Button/Button';

const UserManagement = () => {
  const navigate = useNavigate();
  const { user: currentUser } = useAuth();
  const { 
    users, 
    fetchUsers, 
    createUser,
    updateUser, 
    deleteUser,
    inviteUser,
    loading, 
    error,
    pagination 
  } = useUserStore();

  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('create');
  const [selectedUser, setSelectedUser] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    role: 'employee',
    department: '',
    password: '',
  });

  useEffect(() => {
    fetchUsers({ search: searchQuery, role: roleFilter || undefined });
  }, [searchQuery, roleFilter]);

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const openCreateModal = () => {
    setModalMode('create');
    setFormData({
      firstName: '',
      lastName: '',
      email: '',
      role: 'employee',
      department: '',
      password: '',
    });
    setShowModal(true);
  };

  const openEditModal = (user) => {
    setModalMode('edit');
    setSelectedUser(user);
    setFormData({
      firstName: user.firstName || '',
      lastName: user.lastName || '',
      email: user.email || '',
      role: user.role || 'employee',
      department: user.department || '',
      password: '',
    });
    setShowModal(true);
  };

  const openInviteModal = () => {
    setModalMode('invite');
    setFormData({
      firstName: '',
      lastName: '',
      email: '',
      role: 'employee',
      department: '',
      password: '',
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedUser(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    
    try {
      if (modalMode === 'create') {
        await createUser(formData);
      } else if (modalMode === 'edit' && selectedUser) {
        const updateData = { ...formData };
        if (!updateData.password) delete updateData.password;
        await updateUser(selectedUser._id, updateData);
      } else if (modalMode === 'invite') {
        await inviteUser({ email: formData.email, role: formData.role });
      }
      closeModal();
      fetchUsers();
    } catch (err) {
      console.error('User operation failed:', err);
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;
    
    try {
      await deleteUser(userId);
    } catch (err) {
      console.error('Delete failed:', err);
    }
  };

  const getRoleBadgeClass = (role) => {
    const baseClass = 'px-3 py-1 rounded-full text-xs font-semibold uppercase';
    switch (role) {
      case 'admin': return `${baseClass} bg-purple-500/20 text-purple-400 border border-purple-500/30`;
      case 'manager': return `${baseClass} bg-blue-500/20 text-blue-400 border border-blue-500/30`;
      default: return `${baseClass} bg-green-500/20 text-green-400 border border-green-500/30`;
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  // Ensure users is always an array
  const usersList = users || [];

  if (loading && usersList.length === 0) {
    return (
      <div className="min-h-screen p-8" style={{ background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 50%, #e2e8f0 100%)' }}>
        <div className="max-w-7xl mx-auto">
          <h1 className="text-4xl font-bold gradient-text mb-8">User Management</h1>
          <div className="flex flex-col items-center justify-center p-16">
            <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-slate-700 font-semibold mt-4">Loading users...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-8" style={{ background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 50%, #e2e8f0 100%)' }}>
      <div className="max-w-7xl mx-auto">
        {/* Back Button */}
        <button
          onClick={() => navigate(-1)}
          className="mb-6 inline-flex items-center gap-2 px-4 py-2 text-slate-600 hover:text-slate-800 bg-white shadow-sm border border-slate-200 hover:bg-white shadow-md border border-slate-200 rounded-lg border border-slate-200 hover:border-white/20 transition-all duration-300"
        >
          ← Back
        </button>

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold gradient-text">User Management</h1>
            <p className="text-slate-700 font-semibold mt-2">Manage your team members and their access</p>
          </div>
          <div className="flex gap-3 mt-4 md:mt-0">
            <Button variant="secondary" onClick={openInviteModal}>
              ✉️ Invite User
            </Button>
            <Button variant="primary" onClick={openCreateModal}>
              ➕ Add User
            </Button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-700 font-semibold">🔍</span>
            <input
              type="text"
              placeholder="Search users..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-white shadow-sm border border-slate-200 border border-slate-200 rounded-xl text-slate-800 placeholder-gray-500 focus:outline-none focus:border-indigo-500"
            />
          </div>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-4 py-3 bg-white shadow-sm border border-slate-200 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-indigo-500"
          >
            <option value="">All Roles</option>
            <option value="admin">Admin</option>
            <option value="manager">Manager</option>
            <option value="employee">Employee</option>
          </select>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { icon: '👥', count: usersList.length, label: 'Total Users' },
            { icon: '👑', count: usersList.filter(u => u.role === 'admin').length, label: 'Admins' },
            { icon: '📊', count: usersList.filter(u => u.role === 'manager').length, label: 'Managers' },
            { icon: '💼', count: usersList.filter(u => u.role === 'employee').length, label: 'Employees' },
          ].map((stat, idx) => (
            <div key={idx} className="p-4 bg-white shadow-sm border border-slate-200 backdrop-blur-sm border border-slate-200 rounded-xl flex items-center gap-3 hover:border-indigo-500/30 transition-all">
              <span className="text-2xl">{stat.icon}</span>
              <div>
                <span className="text-2xl font-bold text-slate-800">{stat.count}</span>
                <span className="block text-sm text-slate-700 font-semibold">{stat.label}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-xl flex items-center gap-3">
            <span>⚠️</span>
            <span className="text-red-400 flex-1">{error}</span>
            <Button variant="secondary" size="sm" onClick={() => fetchUsers()}>Retry</Button>
          </div>
        )}

        {/* Users Table */}
        <Card className="overflow-hidden" style={{ background: 'rgba(255,255,255,0.05)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.1)' }}>
          {usersList.length === 0 ? (
            <div className="text-center py-16">
              <span className="text-5xl mb-4 block">👥</span>
              <h3 className="text-xl font-bold text-slate-800 mb-2">No Users Found</h3>
              <p className="text-slate-700 font-semibold mb-6">Start by adding team members to your organization.</p>
              <Button variant="primary" onClick={openCreateModal}>Add First User</Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="text-left p-4 text-slate-700 font-semibold font-medium">User</th>
                    <th className="text-left p-4 text-slate-700 font-semibold font-medium">Role</th>
                    <th className="text-left p-4 text-slate-700 font-semibold font-medium hidden md:table-cell">Department</th>
                    <th className="text-left p-4 text-slate-700 font-semibold font-medium hidden lg:table-cell">Joined</th>
                    <th className="text-left p-4 text-slate-700 font-semibold font-medium">Status</th>
                    <th className="text-right p-4 text-slate-700 font-semibold font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {usersList.map((user) => (
                    <tr key={user._id} className="border-b border-slate-100 hover:bg-white shadow-sm border border-slate-200 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-slate-800 font-semibold">
                            {user.firstName?.charAt(0) || user.email?.charAt(0) || '?'}
                          </div>
                          <div>
                            <div className="text-slate-800 font-medium">{user.firstName} {user.lastName}</div>
                            <div className="text-slate-700 font-semibold text-sm">{user.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        <span className={getRoleBadgeClass(user.role)}>{user.role}</span>
                      </td>
                      <td className="p-4 hidden md:table-cell">
                        <span className="text-slate-700 font-semibold">{user.department || '—'}</span>
                      </td>
                      <td className="p-4 hidden lg:table-cell">
                        <span className="text-slate-700 font-semibold">{formatDate(user.createdAt)}</span>
                      </td>
                      <td className="p-4">
                        <span className={`px-2 py-1 rounded-full text-xs ${user.isActive !== false ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                          {user.isActive !== false ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => openEditModal(user)}
                            className="p-2 hover:bg-white shadow-md border border-slate-200 rounded-lg transition-colors"
                            title="Edit"
                          >
                            ✏️
                          </button>
                          {user._id !== currentUser?._id && (
                            <button
                              onClick={() => handleDelete(user._id)}
                              className="p-2 hover:bg-red-500/20 rounded-lg transition-colors"
                              title="Delete"
                            >
                              🗑️
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        {/* Pagination */}
        {pagination && pagination.totalPages > 1 && (
          <div className="flex items-center justify-center gap-4 mt-6">
            <Button
              variant="secondary"
              size="sm"
              disabled={pagination.page <= 1}
              onClick={() => fetchUsers({ page: pagination.page - 1 })}
            >
              Previous
            </Button>
            <span className="text-slate-700 font-semibold">
              Page {pagination.page} of {pagination.totalPages}
            </span>
            <Button
              variant="secondary"
              size="sm"
              disabled={pagination.page >= pagination.totalPages}
              onClick={() => fetchUsers({ page: pagination.page + 1 })}
            >
              Next
            </Button>
          </div>
        )}

        {/* Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={closeModal}>
            <div 
              className="w-full max-w-lg rounded-2xl p-6"
              style={{ background: 'rgba(255, 255, 255, 0.95)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.1)' }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-slate-800">
                  {modalMode === 'create' && 'Add New User'}
                  {modalMode === 'edit' && 'Edit User'}
                  {modalMode === 'invite' && 'Invite User'}
                </h2>
                <button onClick={closeModal} className="text-slate-700 font-semibold hover:text-slate-800 text-xl">✕</button>
              </div>

              <form onSubmit={handleSubmit}>
                {modalMode !== 'invite' && (
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="block text-slate-700 font-semibold text-sm mb-2">First Name</label>
                      <input
                        type="text"
                        name="firstName"
                        value={formData.firstName}
                        onChange={handleInputChange}
                        required
                        className="w-full px-4 py-3 bg-white shadow-sm border border-slate-200 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-700 font-semibold text-sm mb-2">Last Name</label>
                      <input
                        type="text"
                        name="lastName"
                        value={formData.lastName}
                        onChange={handleInputChange}
                        required
                        className="w-full px-4 py-3 bg-white shadow-sm border border-slate-200 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                  </div>
                )}

                <div className="mb-4">
                  <label className="block text-slate-700 font-semibold text-sm mb-2">Email</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-3 bg-white shadow-sm border border-slate-200 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-slate-700 font-semibold text-sm mb-2">Role</label>
                    <select
                      name="role"
                      value={formData.role}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 bg-white shadow-sm border border-slate-200 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-indigo-500"
                    >
                      <option value="employee">Employee</option>
                      <option value="manager">Manager</option>
                      <option value="admin">Admin</option>
                    </select>
                  </div>
                  {modalMode !== 'invite' && (
                    <div>
                      <label className="block text-slate-700 font-semibold text-sm mb-2">Department</label>
                      <input
                        type="text"
                        name="department"
                        value={formData.department}
                        onChange={handleInputChange}
                        placeholder="e.g., Engineering"
                        className="w-full px-4 py-3 bg-white shadow-sm border border-slate-200 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                  )}
                </div>

                {(modalMode === 'create' || modalMode === 'edit') && (
                  <div className="mb-6">
                    <label className="block text-slate-700 font-semibold text-sm mb-2">
                      {modalMode === 'create' ? 'Password' : 'New Password (leave blank to keep current)'}
                    </label>
                    <input
                      type="password"
                      name="password"
                      value={formData.password}
                      onChange={handleInputChange}
                      required={modalMode === 'create'}
                      minLength={6}
                      className="w-full px-4 py-3 bg-white shadow-sm border border-slate-200 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                )}

                <div className="flex gap-3">
                  <Button type="button" variant="secondary" onClick={closeModal} className="flex-1">
                    Cancel
                  </Button>
                  <Button type="submit" variant="primary" loading={actionLoading} className="flex-1">
                    {modalMode === 'create' && 'Create User'}
                    {modalMode === 'edit' && 'Save Changes'}
                    {modalMode === 'invite' && 'Send Invite'}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>

      <style>{`
        .gradient-text {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
      `}</style>
    </div>
  );
};

export default UserManagement;
