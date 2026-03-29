import React, { useEffect, useState } from 'react';
import { useApprovals } from '../../hooks';
import Card from '@/components/common/Card/Card';
import Button from '@/components/common/Button/Button';
import './ApprovalBoard.css';

const ApprovalBoard = () => {
  const { 
    pendingApprovals, 
    fetchPendingApprovals, 
    makeDecision,
    loading 
  } = useApprovals();
  
  const [selectedApproval, setSelectedApproval] = useState(null);
  const [decisionComment, setDecisionComment] = useState('');
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    console.log('🔄 ApprovalBoard: Fetching approvals...');
    fetchPendingApprovals();
  }, []);

  // Debug: Log approvals when they change
  useEffect(() => {
    console.log('📊 ApprovalBoard: pendingApprovals updated:', pendingApprovals);
  }, [pendingApprovals]);

  const handleApprove = async (approvalId) => {
    try {
      await makeDecision(approvalId, {
        decision: 'approved',
        comments: decisionComment,
      });
      setShowModal(false);
      setDecisionComment('');
    } catch (error) {
      console.error('Failed to approve:', error);
      alert(error.response?.data?.message || 'Failed to approve expense');
    }
  };

  const handleReject = async (approvalId) => {
    try {
      await makeDecision(approvalId, {
        decision: 'rejected',
        comments: decisionComment,
      });
      setShowModal(false);
      setDecisionComment('');
    } catch (error) {
      console.error('Failed to reject:', error);
      alert(error.response?.data?.message || 'Failed to reject expense');
    }
  };

  const openDecisionModal = (approval) => {
    setSelectedApproval(approval);
    setShowModal(true);
  };

  return (
    <div className="approval-board-page">
      <div className="max-w-7xl mx-auto">
        <div className="page-header mb-8">
          <h1 className="page-title gradient-text">Approval Board</h1>
          <p className="page-subtitle">Review and approve pending expenses</p>
        </div>

        {/* Stats Summary */}
        <div className="approval-stats mb-8">
          <Card className="stat-card">
            <div className="stat-value">{pendingApprovals.length}</div>
            <div className="stat-label">Pending Approvals</div>
          </Card>
          <Card className="stat-card">
            <div className="stat-value">
              ${pendingApprovals.reduce((sum, a) => sum + (a.amount || 0), 0).toFixed(2)}
            </div>
            <div className="stat-label">Total Amount</div>
          </Card>
          <Card className="stat-card">
            <div className="stat-value">
              {new Set(pendingApprovals.map(a => a.userId?._id || a.userId)).size}
            </div>
            <div className="stat-label">Employees Waiting</div>
          </Card>
        </div>

        {/* Approvals List */}
        {pendingApprovals.length === 0 ? (
          <Card className="empty-state">
            <div className="empty-icon">🎉</div>
            <h3>All Caught Up!</h3>
            <p>No pending approvals at the moment.</p>
          </Card>
        ) : (
          <div className="approvals-grid">
            {pendingApprovals.map((expense) => {
              // The API returns expenses directly, not wrapped in an "expense" property
              const submitter = expense.userId || {};
              const submitterName = submitter.firstName 
                ? `${submitter.firstName} ${submitter.lastName || ''}`.trim()
                : submitter.name || 'Employee';
              
              return (
                <Card key={expense._id} className="approval-card">
                  <div className="approval-header">
                    <div className="employee-info">
                      <div className="employee-avatar">
                        {submitterName.charAt(0) || '👤'}
                      </div>
                      <div className="employee-details">
                        <h4 className="employee-name">{submitterName}</h4>
                        <p className="employee-dept">
                          {submitter.department || 'N/A'}
                        </p>
                      </div>
                    </div>
                    <span className="status-badge pending">Pending</span>
                  </div>

                  <div className="approval-body">
                    <div className="expense-detail">
                      <div className="detail-row">
                        <span className="detail-label">Description:</span>
                        <span className="detail-value">
                          {expense.description || 'N/A'}
                        </span>
                      </div>
                      <div className="detail-row">
                        <span className="detail-label">Category:</span>
                        <span className="detail-value category-tag">
                          {expense.category || 'N/A'}
                        </span>
                      </div>
                      <div className="detail-row">
                        <span className="detail-label">Amount:</span>
                        <span className="detail-value amount">
                          ${expense.amount?.toFixed(2) || '0.00'}
                        </span>
                      </div>
                      <div className="detail-row">
                        <span className="detail-label">Date:</span>
                        <span className="detail-value">
                          {new Date(expense.date || expense.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    {(expense.receipts?.length > 0 || expense.receipt) && (
                      <div className="receipt-preview">
                        <span className="receipt-icon">📎</span>
                        <span>Receipt Attached</span>
                      </div>
                    )}
                  </div>

                  <div className="approval-actions">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => openDecisionModal(expense)}
                    >
                      Review & Decide
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        )}

        {/* Decision Modal */}
        {showModal && selectedApproval && (
          <div className="modal-overlay" onClick={() => setShowModal(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2>Make Decision</h2>
                <button 
                  className="modal-close"
                  onClick={() => setShowModal(false)}
                >
                  ✕
                </button>
              </div>

              <div className="modal-body">
                <div className="summary-box">
                  <p><strong>Employee:</strong> {
                    selectedApproval.userId?.firstName 
                      ? `${selectedApproval.userId.firstName} ${selectedApproval.userId.lastName || ''}`.trim()
                      : selectedApproval.userId?.name || 'Employee'
                  }</p>
                  <p><strong>Amount:</strong> ${selectedApproval.amount?.toFixed(2) || '0.00'}</p>
                  <p><strong>Description:</strong> {selectedApproval.description || 'N/A'}</p>
                  <p><strong>Category:</strong> {selectedApproval.category || 'N/A'}</p>
                </div>

                <div className="form-group">
                  <label htmlFor="comment">Comments (Optional)</label>
                  <textarea
                    id="comment"
                    value={decisionComment}
                    onChange={(e) => setDecisionComment(e.target.value)}
                    placeholder="Add any notes about your decision..."
                    rows="4"
                    className="form-input"
                  />
                </div>
              </div>

              <div className="modal-actions">
                <Button
                  variant="secondary"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </Button>
                <Button
                  variant="danger"
                  onClick={() => handleReject(selectedApproval._id)}
                  loading={loading}
                >
                  Reject
                </Button>
                <Button
                  variant="success"
                  onClick={() => handleApprove(selectedApproval._id)}
                  loading={loading}
                >
                  Approve
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ApprovalBoard;
