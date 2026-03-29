import React from 'react';
import './ApprovalTimeline.css';

const ApprovalTimeline = ({ approvalChain, currentApprovalStep }) => {
  if (!approvalChain || approvalChain.length === 0) {
    return null;
  }

  return (
    <div className="approval-timeline">
      <div className="timeline-header">
        <h3 className="timeline-title">Approval Progress</h3>
        <span className="timeline-step-count">
          Step {currentApprovalStep || 1} of {approvalChain.length}
        </span>
      </div>

      <div className="timeline-container">
        {approvalChain.map((item, index) => {
          const isCompleted = item.status === 'approved';
          const isRejected = item.status === 'rejected';
          const isPending = item.status === 'pending';
          const isWaiting = item.status === 'waiting';

          return (
            <div key={index} className="timeline-item">
              <div className={`timeline-step ${isCompleted ? 'completed' : ''} ${isRejected ? 'rejected' : ''} ${isPending ? 'pending' : ''}`}>
                <div className="step-number">
                  {isCompleted && <span className="step-icon">✓</span>}
                  {isRejected && <span className="step-icon">✕</span>}
                  {(isPending || isWaiting) && <span className="step-number-text">{item.level}</span>}
                </div>
              </div>

              <div className="timeline-content">
                <div className="step-info">
                  <p className="step-role">
                    {item.approverId?.firstName ? `${item.approverId.firstName} ${item.approverId.lastName || ''}` : item.role}
                  </p>
                  <p className="step-status">
                    <span className={`status-badge ${item.status}`}>
                      {item.status === 'pending' && '⏳ Pending'}
                      {item.status === 'approved' && '✅ Approved'}
                      {item.status === 'rejected' && '❌ Rejected'}
                      {item.status === 'waiting' && '⏸ Waiting'}
                    </span>
                  </p>
                </div>

                {item.decidedAt && (
                  <div className="step-date">
                    {new Date(item.decidedAt).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </div>
                )}

                {item.comments && (
                  <div className="step-comments">
                    <p className="comments-label">Comment:</p>
                    <p className="comments-text">{item.comments}</p>
                  </div>
                )}
              </div>

              {index < approvalChain.length - 1 && (
                <div className={`timeline-connector ${isCompleted ? 'completed' : ''}`}></div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ApprovalTimeline;
