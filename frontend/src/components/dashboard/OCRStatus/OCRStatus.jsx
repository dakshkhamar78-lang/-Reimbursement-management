import React from 'react';
import { Camera, CheckCircle, AlertCircle, Clock, FileText, Zap } from 'lucide-react';

const OCRStatus = ({ expense }) => {
  const getOCRStatus = () => {
    const receiptUrl = expense?.receiptUrl;
    const ocrData = expense?.ocrData;
    const isOcrProcessed = ocrData && Object.keys(ocrData).length > 0;
    const hasAutoFilledData = ocrData?.amount || ocrData?.vendor || ocrData?.date;

    if (!receiptUrl) {
      return {
        status: 'no-receipt',
        label: 'No Receipt',
        color: 'slate',
        icon: FileText,
        description: 'No receipt uploaded'
      };
    }

    if (!isOcrProcessed) {
      return {
        status: 'pending',
        label: 'OCR Pending',
        color: 'amber',
        icon: Clock,
        description: 'Receipt uploaded, OCR processing...'
      };
    }

    if (hasAutoFilledData) {
      return {
        status: 'processed',
        label: 'OCR Processed',
        color: 'emerald',
        icon: CheckCircle,
        description: 'Data auto-filled from receipt'
      };
    }

    return {
      status: 'manual',
      label: 'Manual Entry',
      color: 'blue',
      icon: Camera,
      description: 'Receipt scanned, manual entry required'
    };
  };

  const ocrStatus = getOCRStatus();
  const Icon = ocrStatus.icon;

  const getStatusColor = (color) => {
    switch (color) {
      case 'emerald':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'amber':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'slate':
        return 'bg-slate-50 text-slate-700 border-slate-200';
      case 'blue':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      default:
        return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  const getIconColor = (color) => {
    switch (color) {
      case 'emerald':
        return 'text-emerald-500';
      case 'amber':
        return 'text-amber-500';
      case 'slate':
        return 'text-slate-500';
      case 'blue':
        return 'text-blue-500';
      default:
        return 'text-slate-500';
    }
  };

  const getOCRFields = () => {
    const ocrData = expense?.ocrData || {};
    const fields = [];

    if (ocrData.amount) {
      fields.push({
        label: 'Amount',
        value: `$${ocrData.amount}`,
        matched: Math.abs(ocrData.amount - (expense?.amount || 0)) < 0.01
      });
    }

    if (ocrData.vendor) {
      fields.push({
        label: 'Vendor',
        value: ocrData.vendor,
        matched: ocrData.vendor.toLowerCase() === (expense?.description || '').toLowerCase()
      });
    }

    if (ocrData.date) {
      const ocrDate = new Date(ocrData.date).toLocaleDateString();
      const expenseDate = new Date(expense?.date).toLocaleDateString();
      fields.push({
        label: 'Date',
        value: ocrDate,
        matched: ocrDate === expenseDate
      });
    }

    if (ocrData.category) {
      fields.push({
        label: 'Category',
        value: ocrData.category,
        matched: ocrData.category === (expense?.category || '')
      });
    }

    return fields;
  };

  const ocrFields = getOCRFields();

  return (
    <div className="p-4 bg-white rounded-lg border border-slate-200">
      {/* Status Header */}
      <div className="flex items-center gap-3 mb-4">
        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${getStatusColor(ocrStatus.color)}`}>
          <Icon className={`w-4 h-4 ${getIconColor(ocrStatus.color)}`} />
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h4 className="font-semibold text-slate-800">{ocrStatus.label}</h4>
            {ocrStatus.status === 'processed' && (
              <span className="px-2 py-1 bg-emerald-100 text-emerald-700 rounded-full text-xs font-medium flex items-center gap-1">
                <Zap className="w-3 h-3" />
                Auto-filled
              </span>
            )}
          </div>
          <p className="text-sm text-slate-600">{ocrStatus.description}</p>
        </div>
      </div>

      {/* OCR Data Details */}
      {ocrStatus.status === 'processed' && ocrFields.length > 0 && (
        <div className="space-y-2 mb-4">
          <h5 className="text-sm font-medium text-slate-700">Extracted Data</h5>
          <div className="space-y-2">
            {ocrFields.map((field, index) => (
              <div key={index} className="flex items-center justify-between p-2 bg-slate-50 rounded">
                <span className="text-sm text-slate-600">{field.label}:</span>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-slate-800">{field.value}</span>
                  {field.matched ? (
                    <CheckCircle className="w-4 h-4 text-emerald-500" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-amber-500" />
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Processing Status */}
      {ocrStatus.status === 'pending' && (
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm text-amber-700">
            <Clock className="w-4 h-4 animate-pulse" />
            <span>Processing receipt with OCR...</span>
          </div>
          <div className="w-full bg-amber-100 rounded-full h-2">
            <div className="bg-amber-500 h-2 rounded-full animate-pulse" style={{ width: '60%' }} />
          </div>
        </div>
      )}

      {/* No Receipt Status */}
      {ocrStatus.status === 'no-receipt' && (
        <div className="text-center py-4">
          <FileText className="w-8 h-8 text-slate-400 mx-auto mb-2" />
          <p className="text-sm text-slate-600">Upload a receipt for OCR processing</p>
        </div>
      )}

      {/* Manual Entry Required */}
      {ocrStatus.status === 'manual' && (
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm text-blue-700">
            <Camera className="w-4 h-4" />
            <span>Receipt scanned, please verify and complete the information</span>
          </div>
          <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
            <p className="text-xs text-blue-700">
              Some fields couldn't be automatically detected. Please review and fill in the missing information.
            </p>
          </div>
        </div>
      )}

      {/* Receipt Preview */}
      {expense?.receiptUrl && (
        <div className="mt-4">
          <h5 className="text-sm font-medium text-slate-700 mb-2">Receipt Preview</h5>
          <div className="border border-slate-200 rounded-lg overflow-hidden">
            <img
              src={expense.receiptUrl}
              alt="Receipt"
              className="w-full h-32 object-cover"
              onError={(e) => {
                e.target.style.display = 'none';
                e.target.nextSibling.style.display = 'flex';
              }}
            />
            <div className="hidden items-center justify-center h-32 bg-slate-100 text-slate-500">
              <FileText className="w-8 h-8" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OCRStatus;
