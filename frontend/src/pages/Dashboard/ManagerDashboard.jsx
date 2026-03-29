import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth, useDashboard } from '../../hooks';
import StatsCard from '@/components/dashboard/StatsCard/StatsCard';
import Card from '@/components/common/Card/Card';
import Navbar from '@/components/Navbar/Navbar';
import ApprovalFlow from '@/components/dashboard/ApprovalFlow/ApprovalFlow';
import PendingActions from '@/components/dashboard/PendingActions/PendingActions';
import RecentActivity from '@/components/dashboard/RecentActivity/RecentActivity';

const ManagerDashboard = () => {
  const { user } = useAuth();
  const {
    stats,
    pendingApprovals,
    recentActivity,
    approvalRules,
    isLoading,
    loadDashboardData,
    quickApprove,
    quickReject
  } = useDashboard();

  useEffect(() => {
    const loadData = async () => {
      try {
        await loadDashboardData({
          startDate: new Date(Date.now() - 30*24*60*60*1000),
          endDate: new Date()
        });
      } catch (error) {
        console.error('Failed to load dashboard:', error);
      }
    };
    loadData();
  }, [loadDashboardData]);

  // Use real-time stats from API
  const metrics = stats || {
    totalExpenses: 0,
    pendingCount: 0,
    approvedCount: 0,
    rejectedCount: 0,
    approvalRate: 0,
    employeeCount: 0
  };

  // Format currency based on USD or first expense's currency
  const formatAmount = (amount, currency = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
    }).format(amount || 0);
  };

  const statsCards = [
    {
      title: 'Pending Approvals',
      value: pendingApprovals?.length || metrics?.pendingCount || 0,
      icon: '⏳',
      color: 'warning',
    },
    {
      title: 'Team Expenses',
      value: formatAmount(metrics?.totalExpenses ?? 0),
      icon: '💰',
      color: 'primary',
    },
    {
      title: 'Approval Rate',
      value: `${metrics?.approvalRate ?? 0}%`,
      icon: '✅',
      color: 'success',
    },
    {
      title: 'Team Members',
      value: metrics?.employeeCount || 0,
      icon: '👥',
      color: 'primary',
    },
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full border-4 border-indigo-500 border-t-transparent animate-spin" />
          <p className="text-slate-700 font-semibold">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <Navbar />
      <div className="min-h-screen p-8">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <h1 className="text-4xl font-bold gradient-text mb-2">
              Hello, {user?.firstName || 'Manager'}!
            </h1>
            <p className="text-slate-700 font-semibold">Manage your team's expenses and approvals.</p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {statsCards.map((stat, index) => (
              <StatsCard key={index} {...stat} />
            ))}
          </div>

          {/* Action Panels */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Pending Actions Widget */}
            <PendingActions
              pendingApprovals={pendingApprovals}
              onApprove={quickApprove}
              onReject={quickReject}
              isLoading={isLoading}
            />

            {/* Recent Activity Feed */}
            <RecentActivity 
              activities={recentActivity}
              isLoading={isLoading}
            />
          </div>

          {/* Approval Flow Visualization */}
          {pendingApprovals?.length > 0 && (
            <div className="mt-6">
              <ApprovalFlow
                expense={pendingApprovals[0]}
                approvalRules={approvalRules}
              />
            </div>
          )}

          <div className="mt-8 flex gap-4 flex-wrap">
            <Link to="/approvals" className="glass-button">
              View All Approvals
            </Link>
            <Link to="/analytics" className="glass-button">
              Team Analytics
            </Link>
          </div>
        </div>
      </div>
    </>
  );
};

export default ManagerDashboard;
