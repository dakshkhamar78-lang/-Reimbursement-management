import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuthStore from '../../store/useAuthStore';
import './Navbar.css';

const Navbar = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const [showUserMenu, setShowUserMenu] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const toggleUserMenu = () => {
    setShowUserMenu(!showUserMenu);
  };

  const getUserInitials = () => {
    if (!user) return '';
    return `${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}`.toUpperCase();
  };

  const getUserRole = (role) => {
    const roleMap = {
      admin: '👑 Admin',
      manager: '👔 Manager',
      employee: '👤 Employee'
    };
    return roleMap[role] || role;
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        {/* Left - Logo */}
        <div className="navbar-left">
          <div className="navbar-logo" onClick={() => navigate('/dashboard')}>
            <span className="logo-icon">💰</span>
            <span className="logo-text">Reimbursement</span>
          </div>
        </div>

        {/* Center - Search (Extra Feature) */}
        <div className="navbar-center hidden md:flex items-center flex-1 max-w-md mx-8">
          <div className="relative w-full">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-600 font-bold">
              🔍
            </span>
            <input
              type="text"
              className="block w-full pl-10 pr-3 py-2 border border-slate-200 rounded-lg leading-5 bg-slate-50 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition-all"
              placeholder="Search expenses, users..."
            />
          </div>
        </div>

        {/* Right - Global Actions */}
        <div className="navbar-right flex items-center gap-4">
          {/* Notifications (Extra Feature) */}
          <button className="relative p-2 text-slate-700 font-semibold hover:text-indigo-600 hover:bg-slate-50 rounded-full transition-all">
            <span className="text-xl">🔔</span>
            <span className="absolute top-1 right-1 flex h-4 w-4">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-4 w-4 bg-red-500 text-[10px] text-white items-center justify-center">
                2
              </span>
            </span>
          </button>

          <div className="user-menu-container">
            <button
              className="user-menu-button border-none bg-transparent hover:bg-slate-50"
              onClick={toggleUserMenu}
              title={`${user?.firstName} ${user?.lastName}`}
            >
              <div className="user-avatar shadow-sm">
                {getUserInitials()}
              </div>
              <div className="user-info text-left hidden lg:flex">
                <p className="user-name">
                  {user?.firstName} {user?.lastName}
                </p>
                <p className="user-role uppercase tracking-tighter font-black">
                  {getUserRole(user?.role)}
                </p>
              </div>
              <span className={`dropdown-icon ml-2 ${showUserMenu ? 'open' : ''}`}>
                ▼
              </span>
            </button>

            {/* Dropdown Menu */}
            {showUserMenu && (
              <div className="dropdown-menu">
                <div className="dropdown-header">
                  <p className="dropdown-email">{user?.email}</p>
                </div>

                <div className="dropdown-divider"></div>

                <button
                  className="dropdown-item"
                  onClick={() => {
                    navigate('/dashboard');
                    setShowUserMenu(false);
                  }}
                >
                  📊 Dashboard
                </button>

                <button
                  className="dropdown-item"
                  onClick={() => {
                    navigate('/expenses');
                    setShowUserMenu(false);
                  }}
                >
                  💸 My Expenses
                </button>

                {(user?.role === 'manager' || user?.role === 'admin') && (
                  <>
                    <button
                      className="dropdown-item"
                      onClick={() => {
                        navigate('/approvals/manager');
                        setShowUserMenu(false);
                      }}
                    >
                      ✅ Manager Approvals
                    </button>
                  </>
                )}
                
                {(user?.role === 'finance' || user?.role === 'admin') && (
                  <>
                    <button
                      className="dropdown-item"
                      onClick={() => {
                        navigate('/approvals/finance');
                        setShowUserMenu(false);
                      }}
                    >
                      🏦 Finance Approvals
                    </button>
                  </>
                )}

                {(user?.role === 'director' || user?.role === 'admin') && (
                  <>
                    <button
                      className="dropdown-item"
                      onClick={() => {
                        navigate('/approvals/director');
                        setShowUserMenu(false);
                      }}
                    >
                      👑 Director Approvals
                    </button>
                  </>
                )}

                {['admin', 'manager', 'finance', 'director'].includes(user?.role) && (
                  <>
                    <button
                      className="dropdown-item"
                      onClick={() => {
                        navigate('/analytics');
                        setShowUserMenu(false);
                      }}
                    >
                      📈 Analytics
                    </button>
                  </>
                )}

                {user?.role === 'admin' && (
                  <button
                    className="dropdown-item"
                    onClick={() => {
                      navigate('/users');
                      setShowUserMenu(false);
                    }}
                  >
                    👥 Manage Users
                  </button>
                )}

                <div className="dropdown-divider"></div>

                <button
                  className="dropdown-item logout-item"
                  onClick={() => {
                    setShowUserMenu(false);
                    handleLogout();
                  }}
                >
                  🚪 Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
