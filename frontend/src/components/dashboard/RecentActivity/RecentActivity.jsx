import React from 'react';
import { 
  CheckCircle, 
  XCircle, 
  Clock, 
  DollarSign, 
  FileText, 
  TrendingUp,
  User,
  Calendar
} from 'lucide-react';

const RecentActivity = ({ activities = [], isLoading = false }) => {
  const getActivityIcon = (type, status) => {
    switch (type) {
      case 'submission':
        return <FileText className="w-4 h-4 text-blue-500" />;
      case 'approval':
        if (status === 'approved') {
          return <CheckCircle className="w-4 h-4 text-emerald-500" />;
        } else if (status === 'rejected') {
          return <XCircle className="w-4 h-4 text-red-500" />;
        } else {
          return <Clock className="w-4 h-4 text-amber-500" />;
        }
      default:
        return <TrendingUp className="w-4 h-4 text-slate-500" />;
    }
  };

  const getActivityColor = (type, status) => {
    switch (type) {
      case 'submission':
        return 'bg-blue-50 border-blue-200';
      case 'approval':
        if (status === 'approved') {
          return 'bg-emerald-50 border-emerald-200';
        } else if (status === 'rejected') {
          return 'bg-red-50 border-red-200';
        } else {
          return 'bg-amber-50 border-amber-200';
        }
      default:
        return 'bg-slate-50 border-slate-200';
    }
  };

  const formatAmount = (amount, currency = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
    }).format(amount || 0);
  };

  const formatTimeAgo = (timestamp) => {
    const now = new Date();
    const time = new Date(timestamp);
    const diffMs = now - time;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} minute${diffMins !== 1 ? 's' : ''} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours !== 1 ? 's' : ''} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays !== 1 ? 's' : ''} ago`;
    
    return time.toLocaleDateString();
  };

  const getActivityTitle = (activity) => {
    if (activity.type === 'submission') {
      return 'New Expense Submitted';
    } else if (activity.type === 'approval') {
      if (activity.status === 'approved') {
        return 'Expense Approved';
      } else if (activity.status === 'rejected') {
        return 'Expense Rejected';
      } else {
        return 'Expense Under Review';
      }
    }
    return 'Activity';
  };

  if (isLoading) {
    return (
      <div className="p-6 bg-white rounded-xl border border-slate-200">
        <div className="space-y-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="animate-pulse">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-slate-200 rounded-full" />
                <div className="flex-1">
                  <div className="h-4 bg-slate-200 rounded w-3/4 mb-2" />
                  <div className="h-3 bg-slate-200 rounded w-1/2" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (activities.length === 0) {
    return (
      <div className="p-6 bg-white rounded-xl border border-slate-200">
        <div className="text-center py-8">
          <Clock className="w-12 h-12 text-slate-400 mx-auto mb-3" />
          <h3 className="text-lg font-semibold text-slate-800 mb-1">No Recent Activity</h3>
          <p className="text-sm text-slate-600">Activity will appear here as expenses are submitted and processed.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-white rounded-xl border border-slate-200">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-bold text-slate-800">Recent Activity</h3>
          <p className="text-sm text-slate-600">
            Latest updates from your team
          </p>
        </div>
        <button className="text-sm text-indigo-600 hover:text-indigo-700 font-medium">
          View All
        </button>
      </div>

      {/* Activity Feed */}
      <div className="space-y-4">
        {activities.map((activity, index) => (
          <div
            key={activity.id || index}
            className={`p-4 rounded-lg border transition-all duration-200 hover:shadow-sm ${getActivityColor(
              activity.type,
              activity.status
            )}`}
          >
            <div className="flex items-start gap-3">
              {/* Icon */}
              <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center flex-shrink-0">
                {getActivityIcon(activity.type, activity.status)}
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h4 className="font-semibold text-slate-800 text-sm">
                      {getActivityTitle(activity)}
                    </h4>
                    <p className="text-xs text-slate-600 mt-1">
                      {activity.description}
                    </p>
                  </div>
                  <span className="text-xs text-slate-500 whitespace-nowrap ml-2">
                    {formatTimeAgo(activity.timestamp)}
                  </span>
                </div>

                {/* Activity Details */}
                <div className="flex items-center gap-4 text-xs text-slate-600">
                  {activity.user && (
                    <div className="flex items-center gap-1">
                      <User className="w-3 h-3" />
                      <span>
                        {activity.user.firstName} {activity.user.lastName}
                      </span>
                    </div>
                  )}
                  
                  {activity.amount && (
                    <div className="flex items-center gap-1">
                      <DollarSign className="w-3 h-3" />
                      <span className="font-medium">
                        {formatAmount(activity.amount, activity.currency)}
                      </span>
                    </div>
                  )}
                  
                  {activity.category && (
                    <span className="px-2 py-1 bg-slate-100 text-slate-700 rounded text-xs">
                      {activity.category}
                    </span>
                  )}

                  {activity.status && (
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      activity.status === 'approved' 
                        ? 'bg-emerald-100 text-emerald-700'
                        : activity.status === 'rejected'
                        ? 'bg-red-100 text-red-700'
                        : 'bg-amber-100 text-amber-700'
                    }`}>
                      {activity.status.charAt(0).toUpperCase() + activity.status.slice(1)}
                    </span>
                  )}
                </div>

                {/* Additional metadata */}
                {activity.timestamp && (
                  <div className="flex items-center gap-1 mt-2 text-xs text-slate-500">
                    <Calendar className="w-3 h-3" />
                    <span>
                      {new Date(activity.timestamp).toLocaleString()}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Load More */}
      {activities.length >= 10 && (
        <div className="mt-6 text-center">
          <button className="text-indigo-600 hover:text-indigo-700 text-sm font-medium">
            Load More Activity →
          </button>
        </div>
      )}
    </div>
  );
};

export default RecentActivity;
