import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { expenseService } from '../../services';
import Card from '@/components/common/Card/Card';
import Button from '@/components/common/Button/Button';
import Navbar from '@/components/Navbar/Navbar';

const ExpenseList = () => {
  const navigate = useNavigate();
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refresh, setRefresh] = useState(false);
  const [selectedExpense, setSelectedExpense] = useState(null);
  const [showModal, setShowModal] = useState(false);

  // Fetch expenses on mount and when refresh changes
  useEffect(() => {
    const fetchExpenses = async () => {
      console.log('📥 Fetching expenses...');
      setLoading(true);
      setError('');

      try {
        // Get user's expenses from backend
        const response = await expenseService.getMyExpenses({
          page: 1,
          limit: 50,
        });

        console.log('✅ Expenses fetched:', response.data);
        
        if (response.success) {
          setExpenses(response.data.expenses);
        } else {
          setError('Failed to load expenses');
        }
      } catch (err) {
        console.error('❌ Error fetching expenses:', err);
        setError(err.response?.data?.message || 'Unable to load expenses. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchExpenses();
  }, [refresh]);

  // Format currency
  const formatCurrency = (amount, currency = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
    }).format(amount);
  };

  // Format date
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  // Get status badge color
  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30',
      approved: 'bg-green-500/20 text-green-400 border border-green-500/30',
      rejected: 'bg-red-500/20 text-red-400 border border-red-500/30',
      needs_revision: 'bg-orange-500/20 text-orange-400 border border-orange-500/30',
    };
    return colors[status] || 'bg-gray-500/20 text-slate-700 font-semibold border border-gray-500/30';
  };

  const getStatusIcon = (status) => {
    const icons = {
      pending: '⏳',
      approved: '✅',
      rejected: '❌',
      needs_revision: '🔄',
    };
    return icons[status] || '📋';
  };

  const openExpenseModal = (expense) => {
    setSelectedExpense(expense);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedExpense(null);
  };

  // Calculate stats
  const stats = {
    total: expenses.length,
    pending: expenses.filter(e => e.status === 'pending').length,
    approved: expenses.filter(e => e.status === 'approved').length,
    rejected: expenses.filter(e => e.status === 'rejected').length,
    totalAmount: expenses.reduce((sum, e) => sum + (e.amount || 0), 0),
  };

  return (
    <>
      <Navbar />
      <div className="min-h-screen p-8" style={{ background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 50%, #e2e8f0 100%)' }}>
        <div className="max-w-7xl mx-auto">
        {/* Back Button */}
        <button
          onClick={() => navigate(-1)}
          className="mb-6 inline-flex items-center gap-2 px-4 py-2 text-slate-600 hover:text-slate-800 bg-white shadow-sm border border-slate-200 hover:bg-white shadow-md border border-slate-200 rounded-lg border border-slate-200 hover:border-white/20 transition-all duration-300"
        >
          ← Back
        </button>

        <div className="flex flex-col md:flex-row md:justify-between md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-4xl font-bold" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              My Expenses
            </h1>
            <p className="text-slate-700 font-semibold mt-2">Track and manage your expense submissions</p>
          </div>
          <Link 
            to="/expenses/new" 
            className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-slate-800 font-semibold rounded-xl hover:shadow-lg hover:shadow-indigo-500/30 transition-all duration-300"
          >
            ➕ New Expense
          </Link>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
          <div className="p-4 rounded-xl bg-white shadow-sm border border-slate-200 backdrop-blur border border-slate-200 hover:border-indigo-500/30 transition-all">
            <div className="text-2xl mb-1">📊</div>
            <div className="text-2xl font-bold text-slate-800">{stats.total}</div>
            <div className="text-sm text-slate-700 font-semibold">Total</div>
          </div>
          <div className="p-4 rounded-xl bg-white shadow-sm border border-slate-200 backdrop-blur border border-slate-200 hover:border-yellow-500/30 transition-all">
            <div className="text-2xl mb-1">⏳</div>
            <div className="text-2xl font-bold text-yellow-400">{stats.pending}</div>
            <div className="text-sm text-slate-700 font-semibold">Pending</div>
          </div>
          <div className="p-4 rounded-xl bg-white shadow-sm border border-slate-200 backdrop-blur border border-slate-200 hover:border-green-500/30 transition-all">
            <div className="text-2xl mb-1">✅</div>
            <div className="text-2xl font-bold text-green-400">{stats.approved}</div>
            <div className="text-sm text-slate-700 font-semibold">Approved</div>
          </div>
          <div className="p-4 rounded-xl bg-white shadow-sm border border-slate-200 backdrop-blur border border-slate-200 hover:border-red-500/30 transition-all">
            <div className="text-2xl mb-1">❌</div>
            <div className="text-2xl font-bold text-red-400">{stats.rejected}</div>
            <div className="text-sm text-slate-700 font-semibold">Rejected</div>
          </div>
          <div className="p-4 rounded-xl bg-white shadow-sm border border-slate-200 backdrop-blur border border-slate-200 hover:border-purple-500/30 transition-all">
            <div className="text-2xl mb-1">💰</div>
            <div className="text-xl font-bold text-purple-400">{formatCurrency(stats.totalAmount)}</div>
            <div className="text-sm text-slate-700 font-semibold">Total Amount</div>
          </div>
        </div>

        {/* Refresh Button */}
        <button
          onClick={() => setRefresh(!refresh)}
          className="mb-4 flex items-center gap-2 text-sm text-slate-700 font-semibold hover:text-slate-800 transition-all px-4 py-2 rounded-lg hover:bg-white shadow-sm border border-slate-200"
        >
          <span className={loading ? 'animate-spin' : ''}>🔄</span> Refresh List
        </button>

        {/* Loading State */}
        {loading && (
          <div className="p-12 text-center rounded-xl bg-white shadow-sm border border-slate-200 backdrop-blur border border-slate-200">
            <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-slate-600">Loading expenses...</p>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="p-6 mb-6 rounded-xl bg-red-500/10 border border-red-500/30">
            <p className="text-red-400 font-medium">⚠️ {error}</p>
            <button 
              onClick={() => setRefresh(!refresh)} 
              className="mt-2 text-sm text-red-300 hover:text-slate-800"
            >
              Try Again →
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && expenses.length === 0 && (
          <div className="p-12 text-center rounded-xl bg-white shadow-sm border border-slate-200 backdrop-blur border border-slate-200">
            <span className="text-5xl mb-4 block">📋</span>
            <h3 className="text-xl font-bold text-slate-800 mb-2">No Expenses Yet</h3>
            <p className="text-slate-700 font-semibold mb-6">Start by submitting your first expense!</p>
            <Link 
              to="/expenses/new" 
              className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-slate-800 font-semibold rounded-xl hover:shadow-lg transition-all"
            >
              Submit Expense →
            </Link>
          </div>
        )}

        {/* Expenses Table */}
        {!loading && expenses.length > 0 && (
          <div className="rounded-xl overflow-hidden bg-white shadow-sm border border-slate-200 backdrop-blur border border-slate-200">
            <table className="w-full">
              <thead className="bg-black/20">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-700 font-semibold uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-700 font-semibold uppercase tracking-wider">
                    Category
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-700 font-semibold uppercase tracking-wider hidden md:table-cell">
                    Description
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-700 font-semibold uppercase tracking-wider">
                    Amount
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-700 font-semibold uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-4 text-center text-xs font-semibold text-slate-700 font-semibold uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {expenses.map((expense, idx) => (
                  <tr 
                    key={expense._id} 
                    className="hover:bg-white shadow-sm border border-slate-200 transition-all cursor-pointer"
                    onClick={() => openExpenseModal(expense)}
                    style={{ animationDelay: `${idx * 50}ms` }}
                  >
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                      {formatDate(expense.date)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-3 py-1 rounded-lg text-sm bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
                        {expense.category}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600 max-w-xs truncate hidden md:table-cell">
                      {expense.description}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-slate-800">
                      {formatCurrency(expense.amount, expense.currency)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(expense.status)}`}>
                        {getStatusIcon(expense.status)} {expense.status.charAt(0).toUpperCase() + expense.status.slice(1).replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          openExpenseModal(expense);
                        }}
                        className="px-4 py-2 text-sm text-indigo-400 hover:text-slate-800 hover:bg-indigo-500/20 rounded-lg transition-all"
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Expense Detail Modal */}
        {showModal && selectedExpense && (
          <div 
            className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={closeModal}
          >
            <div 
              className="w-full max-w-lg rounded-2xl overflow-hidden"
              style={{ background: 'rgba(255, 255, 255, 0.95)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.1)' }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6 border-b border-slate-200 flex justify-between items-center">
                <h2 className="text-xl font-bold text-slate-800">Expense Details</h2>
                <button onClick={closeModal} className="text-slate-700 font-semibold hover:text-slate-800 text-2xl">✕</button>
              </div>
              
              <div className="p-6 space-y-4">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-slate-700 font-semibold text-sm">Amount</span>
                    <div className="text-3xl font-bold" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                      {formatCurrency(selectedExpense.amount, selectedExpense.currency)}
                    </div>
                  </div>
                  <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(selectedExpense.status)}`}>
                    {getStatusIcon(selectedExpense.status)} {selectedExpense.status.charAt(0).toUpperCase() + selectedExpense.status.slice(1)}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 rounded-lg bg-white shadow-sm border border-slate-200">
                    <span className="text-slate-700 font-semibold text-xs">Category</span>
                    <div className="text-slate-800 font-medium mt-1">{selectedExpense.category}</div>
                  </div>
                  <div className="p-3 rounded-lg bg-white shadow-sm border border-slate-200">
                    <span className="text-slate-700 font-semibold text-xs">Date</span>
                    <div className="text-slate-800 font-medium mt-1">{formatDate(selectedExpense.date)}</div>
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-white shadow-sm border border-slate-200">
                  <span className="text-slate-700 font-semibold text-xs">Description</span>
                  <div className="text-slate-800 mt-1">{selectedExpense.description || 'No description'}</div>
                </div>

                {selectedExpense.notes && (
                  <div className="p-3 rounded-lg bg-white shadow-sm border border-slate-200">
                    <span className="text-slate-700 font-semibold text-xs">Notes</span>
                    <div className="text-slate-800 mt-1">{selectedExpense.notes}</div>
                  </div>
                )}

                {selectedExpense.receipt && (
                  <div className="p-3 rounded-lg bg-green-500/10 border border-green-500/20 flex items-center gap-2">
                    <span>📎</span>
                    <span className="text-green-400">Receipt Attached</span>
                  </div>
                )}

                {selectedExpense.approverComments && (
                  <div className="p-3 rounded-lg bg-blue-500/10 border border-blue-500/20">
                    <span className="text-blue-400 text-xs">Approver Comments</span>
                    <div className="text-slate-800 mt-1">{selectedExpense.approverComments}</div>
                  </div>
                )}

                <div className="text-xs text-slate-700 font-semibold">
                  Submitted: {formatDate(selectedExpense.createdAt)}
                  {selectedExpense.updatedAt && selectedExpense.updatedAt !== selectedExpense.createdAt && (
                    <span> • Updated: {formatDate(selectedExpense.updatedAt)}</span>
                  )}
                </div>
              </div>

              <div className="p-6 border-t border-slate-200">
                <Button variant="secondary" onClick={closeModal} className="w-full">
                  Close
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
    </>
  );
};

export default ExpenseList;
