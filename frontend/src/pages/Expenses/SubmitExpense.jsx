import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useExpenses, useAuth, useAnalytics } from '../../hooks';
import Card from '@/components/common/Card/Card';
import Button from '@/components/common/Button/Button';
import Navbar from '@/components/Navbar/Navbar';
import './SubmitExpense.css';

const CATEGORIES = [
  'Travel',
  'Meals',
  'Equipment',
  'Software',
  'Office Supplies',
  'Professional Services',
  'Training',
  'Other',
];

const SubmitExpense = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { createExpense, uploadReceipt, loading, fetchExpenses } = useExpenses();
  const { fetchDashboard } = useAnalytics();

  const [formData, setFormData] = useState({
    description: '',
    amount: '',
    category: '',
    date: new Date().toISOString().split('T')[0],
    notes: '',
  });

  const [receiptFile, setReceiptFile] = useState(null);
  const [uploadingReceipt, setUploadingReceipt] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file && file.size <= 5 * 1024 * 1024) { // 5MB limit
      setReceiptFile(file);
    } else {
      alert('File must be less than 5MB');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      // Create expense first
      const expenseData = {
        ...formData,
        amount: parseFloat(formData.amount),
        currency: 'USD', // Default currency
      };

      const response = await createExpense(expenseData);
      const expenseId = response.data.data.expense._id;

      // Upload receipt if exists
      if (receiptFile) {
        setUploadingReceipt(true);
        try {
          await uploadReceipt(expenseId, receiptFile);
        } catch (error) {
          console.error('Failed to upload receipt:', error);
        } finally {
          setUploadingReceipt(false);
        }
      }

      // Show success state
      setSubmitSuccess(true);

      // Refresh dashboard data and expenses list
      await Promise.all([
        fetchDashboard?.({ 
          startDate: new Date(Date.now() - 30*24*60*60*1000), 
          endDate: new Date() 
        }),
        fetchExpenses?.()
      ]);

      // Navigate to expenses list after a brief delay
      setTimeout(() => {
        navigate('/expenses');
      }, 1500);
    } catch (error) {
      console.error('Failed to submit expense:', error);
      alert(error.response?.data?.message || 'Failed to submit expense');
    }
  };

  if (submitSuccess) {
    return (
      <>
        <Navbar />
        <div className="submit-expense-page">
          <div className="max-w-3xl mx-auto">
          <Card className="p-12 text-center success-card">
            <div className="success-icon">✅</div>
            <h2 className="text-2xl font-bold text-slate-800 mt-4">Expense Submitted!</h2>
            <p className="text-slate-700 font-semibold mt-2">Your expense has been submitted for approval.</p>
            <div className="mt-6 flex justify-center gap-4">
              <Button variant="secondary" onClick={() => navigate('/expenses')}>
                View Expenses
              </Button>
              <Button variant="primary" onClick={() => {
                setSubmitSuccess(false);
                setFormData({
                  description: '',
                  amount: '',
                  category: '',
                  date: new Date().toISOString().split('T')[0],
                  notes: '',
                });
                setReceiptFile(null);
              }}>
                Submit Another
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="submit-expense-page">
        <div className="max-w-3xl mx-auto">
        {/* Back Button */}
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="back-button mb-6"
        >
          ← Back
        </button>

        <h1 className="page-title gradient-text mb-8">Submit New Expense</h1>

        <Card className="p-8">
          <form onSubmit={handleSubmit} className="expense-form">
            {/* Description */}
            <div className="form-group">
              <label htmlFor="description">Description *</label>
              <input
                type="text"
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                required
                placeholder="e.g., Client dinner at Restaurant XYZ"
                className="form-input"
              />
            </div>

            {/* Amount and Date */}
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="amount">Amount ($) *</label>
                <input
                  type="number"
                  id="amount"
                  name="amount"
                  value={formData.amount}
                  onChange={handleChange}
                  required
                  min="0.01"
                  step="0.01"
                  placeholder="0.00"
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label htmlFor="date">Date *</label>
                <input
                  type="date"
                  id="date"
                  name="date"
                  value={formData.date}
                  onChange={handleChange}
                  required
                  max={new Date().toISOString().split('T')[0]}
                  className="form-input"
                />
              </div>
            </div>

            {/* Category */}
            <div className="form-group">
              <label htmlFor="category">Category *</label>
              <select
                id="category"
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
                className="form-input"
              >
                <option value="">Select a category</option>
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Notes */}
            <div className="form-group">
              <label htmlFor="notes">Additional Notes</label>
              <textarea
                id="notes"
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                rows="4"
                placeholder="Any additional details about this expense..."
                className="form-input"
              />
            </div>

            {/* Receipt Upload */}
            <div className="form-group">
              <label htmlFor="receipt">Receipt (Optional)</label>
              <div className="file-upload-area">
                <input
                  type="file"
                  id="receipt"
                  accept="image/*,.pdf"
                  onChange={handleFileChange}
                  className="file-input"
                />
                {receiptFile && (
                  <div className="file-info">
                    <span className="file-name">{receiptFile.name}</span>
                    <span className="file-size">
                      ({(receiptFile.size / 1024).toFixed(1)} KB)
                    </span>
                  </div>
                )}
                <p className="file-hint">
                  Upload a photo or PDF of your receipt (max 5MB)
                </p>
              </div>
            </div>

            {/* Actions */}
            <div className="form-actions">
              <Button
                type="button"
                variant="secondary"
                onClick={() => navigate(-1)}
                disabled={loading}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                loading={loading || uploadingReceipt}
              >
                {uploadingReceipt ? 'Uploading Receipt...' : 'Submit Expense'}
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
    </>
  );
};

export default SubmitExpense;
