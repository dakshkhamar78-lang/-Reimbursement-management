import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApprovals, useAnalytics, useExpenses } from '../../hooks';
import Card from '@/components/common/Card/Card';
import Navbar from '@/components/Navbar/Navbar';
import './PendingApprovals.css';

const PendingApprovals = () => {
  const navigate = useNavigate();

  const { pendingApprovals = [], fetchPendingApprovals, makeDecision, loading, error } = useApprovals();
  const { fetchDashboard } = useAnalytics();
  const { fetchExpenses } = useExpenses();

  const [actionLoadingId, setActionLoadingId] = useState(null);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    fetchPendingApprovals?.();
  }, [fetchPendingApprovals]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2400);
    return () => clearTimeout(timer);
  }, [toast]);

  const refreshAll = async () => {
    await Promise.all([
      fetchPendingApprovals?.(),
      fetchExpenses?.({ limit: 100 }),
      fetchDashboard?.({
        startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
        endDate: new Date(),
      }),
    ]);
  };

  const approveExpense = async (id) => {
    try {
      setActionLoadingId(id);
      await makeDecision(id, { decision: 'approved' });
      await refreshAll();
      setToast({ type: 'success', message: 'Expense Approved' });
    } catch (err) {
      console.error('Approve error:', err);
      setToast({ type: 'error', message: err?.response?.data?.message || 'Failed to approve expense' });
    } finally {
      setActionLoadingId(null);
    }
  };

  const rejectExpense = async (id) => {
    try {
      setActionLoadingId(id);
      await makeDecision(id, { decision: 'rejected' });
      await refreshAll();
      setToast({ type: 'success', message: 'Expense Rejected' });
    } catch (err) {
      console.error('Reject error:', err);
      setToast({ type: 'error', message: err?.response?.data?.message || 'Failed to reject expense' });
    } finally {
      setActionLoadingId(null);
    }
  };

  const formatCurrency = (amount, currency = 'USD') =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(amount || 0);

  const formatDate = (dateString) =>
    new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });

  const totalPendingAmount = pendingApprovals.reduce((sum, exp) => sum + (exp.amount || 0), 0);

  return (
    <>
      <Navbar />
      <div className="pending-approvals-page">
        <div className="max-w-7xl mx-auto">
          <button onClick={() => navigate(-1)} className="back-button mb-6">
            ← Back
          </button>

          <div className="page-header mb-8">
            <h1 className="text-4xl font-bold gradient-text">Pending Approvals</h1>
            <p className="text-slate-700 font-semibold mt-2">Review and process all pending expense submissions</p>
          </div>

          {toast && (
            <div className={`approval-toast ${toast.type === 'error' ? 'error' : 'success'}`}>
              {toast.message}
            </div>
          )}

          <div className="approval-stats-grid mb-8">
            <Card className="stat-card-glow">
              <div className="stat-icon">📋</div>
              <div className="stat-content">
                <div className="stat-value">{pendingApprovals.length}</div>
                <div className="stat-label">Pending</div>
              </div>
            </Card>

            <Card className="stat-card-glow">
              <div className="stat-icon">💵</div>
              <div className="stat-content">
                <div className="stat-value">{formatCurrency(totalPendingAmount)}</div>
                <div className="stat-label">Pending Amount</div>
              </div>
            </Card>
          </div>

          {loading && pendingApprovals.length === 0 ? (
            <Card className="p-8 text-center">
              <div className="spinner-large" />
              <p className="text-slate-700 font-semibold mt-4">Loading pending approvals...</p>
            </Card>
          ) : error ? (
            <Card className="error-card p-6">
              <div className="text-center">
                <p className="text-red-400 mb-4">{error}</p>
                <button className="glass-button" onClick={() => fetchPendingApprovals?.()}>
                  Try Again
                </button>
              </div>
            </Card>
          ) : pendingApprovals.length === 0 ? (
            <Card className="empty-state-card p-12">
              <div className="text-center">
                <span className="text-6xl mb-4 block">🎉</span>
                <h3 className="text-2xl font-bold text-slate-800 mb-2">All Caught Up!</h3>
                <p className="text-slate-700 font-semibold">No pending approvals at the moment.</p>
              </div>
            </Card>
          ) : (
            <div className="approvals-grid">
              {pendingApprovals.map((expense) => {
                const submitter = expense.userId || {};
                const isRowLoading = actionLoadingId === expense._id;

                return (
                  <Card key={expense._id} className="approval-card-animated">
                    <div className="approval-header">
                      <div className="employee-info">
                        <div className="employee-avatar">{submitter.firstName?.charAt(0) || '👤'}</div>
                        <div className="employee-details">
                          <h4 className="employee-name">
                            {submitter.firstName
                              ? `${submitter.firstName} ${submitter.lastName || ''}`.trim()
                              : 'Employee'}
                          </h4>
                          <p className="employee-dept">{submitter.department || submitter.email || 'N/A'}</p>
                        </div>
                      </div>
                      <span className="status-badge pending">Pending</span>
                    </div>

                    <div className="approval-body">
                      <div className="detail-row">
                        <span className="detail-label">Description</span>
                        <span className="detail-value">{expense.description || 'N/A'}</span>
                      </div>
                      <div className="detail-row">
                        <span className="detail-label">Category</span>
                        <span className="detail-value category-tag">{expense.category || 'N/A'}</span>
                      </div>
                      <div className="detail-row">
                        <span className="detail-label">Amount</span>
                        <span className="detail-value amount-highlight">
                          {formatCurrency(expense.amount, expense.currency || 'USD')}
                        </span>
                      </div>
                      <div className="detail-row">
                        <span className="detail-label">Date</span>
                        <span className="detail-value">{formatDate(expense.date || expense.createdAt)}</span>
                      </div>
                    </div>

                    <div className="approval-actions">
                      <button
                        className="approval-action-btn reject-btn"
                        onClick={() => rejectExpense(expense._id)}
                        disabled={isRowLoading}
                      >
                        ❌ Reject
                      </button>
                      <button
                        className="approval-action-btn approve-btn"
                        onClick={() => approveExpense(expense._id)}
                        disabled={isRowLoading}
                      >
                        ✅ Approve
                      </button>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default PendingApprovals;
