import React, { useState } from 'react';
import { CheckCircle, XCircle, Clock, DollarSign, Calendar, User } from 'lucide-react';

const PendingActions = ({ pendingApprovals = [], onApprove, onReject, isLoading = false }) => {
  const [selectedItems, setSelectedItems] = useState(new Set());
  const [rejectComment, setRejectComment] = useState('');
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectingItem, setRejectingItem] = useState(null);

  const handleSelect = (id) => {
    const newSelected = new Set(selectedItems);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedItems(newSelected);
  };

  const handleSelectAll = () => {
    if (selectedItems.size === pendingApprovals.length) {
      setSelectedItems(new Set());
    } else {
      setSelectedItems(new Set(pendingApprovals.map(item => item._id)));
    }
  };

  const handleBulkApprove = async () => {
    if (selectedItems.size === 0) return;
    
    try {
      await Promise.all(
        Array.from(selectedItems).map(id => onApprove(id))
      );
      setSelectedItems(new Set());
    } catch (error) {
      console.error('Bulk approve failed:', error);
    }
  };

  const handleRejectClick = (item) => {
    setRejectingItem(item);
    setShowRejectModal(true);
    setRejectComment('');
  };

  const handleRejectConfirm = async () => {
    if (!rejectingItem) return;
    
    try {
      await onReject(rejectingItem._id, rejectComment);
      setShowRejectModal(false);
      setRejectingItem(null);
      setRejectComment('');
    } catch (error) {
      console.error('Reject failed:', error);
    }
  };

  const formatAmount = (amount, currency = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
    }).format(amount || 0);
  };

  const getUrgencyColor = (amount) => {
    if (amount > 5000) return 'border-red-200 bg-red-50';
    if (amount > 1000) return 'border-amber-200 bg-amber-50';
    return 'border-slate-200 bg-white';
  };

  const getDaysPending = (date) => {
    const now = new Date();
    const submitted = new Date(date);
    const diffTime = Math.abs(now - submitted);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  if (pendingApprovals.length === 0) {
    return (
      <div className="p-6 bg-white rounded-xl border border-slate-200">
        <div className="text-center py-8">
          <CheckCircle className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
          <h3 className="text-lg font-semibold text-slate-800 mb-1">All Caught Up!</h3>
          <p className="text-sm text-slate-600">No pending approvals at the moment.</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="p-6 bg-white rounded-xl border border-slate-200">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-bold text-slate-800">Pending Actions</h3>
            <p className="text-sm text-slate-600">
              {pendingApprovals.length} item{pendingApprovals.length !== 1 ? 's' : ''} awaiting approval
            </p>
          </div>
          
          {selectedItems.size > 0 && (
            <div className="flex items-center gap-2">
              <span className="text-sm text-slate-600">
                {selectedItems.size} selected
              </span>
              <button
                onClick={handleBulkApprove}
                disabled={isLoading}
                className="px-3 py-1 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Approve All
              </button>
            </div>
          )}
        </div>

        {/* Bulk actions */}
        {pendingApprovals.length > 1 && (
          <div className="mb-4 p-3 bg-slate-50 rounded-lg">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={selectedItems.size === pendingApprovals.length}
                onChange={handleSelectAll}
                className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              <span className="text-sm font-medium text-slate-700">Select All</span>
            </label>
          </div>
        )}

        {/* Pending items */}
        <div className="space-y-3">
          {pendingApprovals.slice(0, 5).map((item) => {
            const isSelected = selectedItems.has(item._id);
            const daysPending = getDaysPending(item.createdAt);
            const isUrgent = daysPending > 3 || item.amount > 5000;

            return (
              <div
                key={item._id}
                className={`p-4 rounded-lg border transition-all duration-200 ${getUrgencyColor(item.amount)} ${
                  isSelected ? 'ring-2 ring-indigo-500' : ''
                }`}
              >
                <div className="flex items-start gap-3">
                  {/* Checkbox */}
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => handleSelect(item._id)}
                    className="mt-1 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-semibold text-slate-800 truncate">
                            {item.description || 'General Expense'}
                          </h4>
                          {isUrgent && (
                            <span className="px-2 py-1 bg-red-100 text-red-700 rounded-full text-xs font-medium">
                              Urgent
                            </span>
                          )}
                        </div>
                        
                        <div className="flex items-center gap-4 text-sm text-slate-600 mb-2">
                          <div className="flex items-center gap-1">
                            <User className="w-4 h-4" />
                            <span>
                              {item.userId?.firstName} {item.userId?.lastName}
                            </span>
                          </div>
                          <div className="flex items-center gap-1">
                            <DollarSign className="w-4 h-4" />
                            <span className="font-medium">
                              {formatAmount(item.amount, item.currency)}
                            </span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            <span>{daysPending} days ago</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="px-2 py-1 bg-slate-100 text-slate-700 rounded text-xs font-medium">
                            {item.category || 'Other'}
                          </span>
                          {item.receiptUrl && (
                            <span className="px-2 py-1 bg-emerald-100 text-emerald-700 rounded text-xs font-medium">
                              Receipt Attached
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-2 ml-4">
                        <button
                          onClick={() => onApprove(item._id)}
                          disabled={isLoading}
                          className="p-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                          title="Approve"
                        >
                          <CheckCircle className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleRejectClick(item)}
                          disabled={isLoading}
                          className="p-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                          title="Reject"
                        >
                          <XCircle className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* View more link */}
        {pendingApprovals.length > 5 && (
          <div className="mt-4 text-center">
            <button className="text-indigo-600 hover:text-indigo-700 text-sm font-medium">
              View all {pendingApprovals.length} pending items →
            </button>
          </div>
        )}
      </div>

      {/* Reject Modal */}
      {showRejectModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h3 className="text-lg font-bold text-slate-800 mb-4">Reject Expense</h3>
            
            <div className="mb-4">
              <p className="text-sm text-slate-600 mb-2">
                <strong>Expense:</strong> {rejectingItem?.description || 'General Expense'}
              </p>
              <p className="text-sm text-slate-600 mb-2">
                <strong>Amount:</strong> {formatAmount(rejectingItem?.amount, rejectingItem?.currency)}
              </p>
              <p className="text-sm text-slate-600">
                <strong>Submitted by:</strong> {rejectingItem?.userId?.firstName} {rejectingItem?.userId?.lastName}
              </p>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Reason for rejection (required)
              </label>
              <textarea
                value={rejectComment}
                onChange={(e) => setRejectComment(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                rows={3}
                placeholder="Please provide a reason for rejection..."
              />
            </div>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowRejectModal(false)}
                className="px-4 py-2 text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleRejectConfirm}
                disabled={!rejectComment.trim() || isLoading}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Reject Expense
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default PendingActions;
