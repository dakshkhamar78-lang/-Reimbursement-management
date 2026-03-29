import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth, useDashboard } from '../../hooks';
import StatsCard from '@/components/dashboard/StatsCard/StatsCard';
import Card from '@/components/common/Card/Card';
import Navbar from '@/components/Navbar/Navbar';
import ApprovalFlow from '@/components/dashboard/ApprovalFlow/ApprovalFlow';
import PendingActions from '@/components/dashboard/PendingActions/PendingActions';
import RecentActivity from '@/components/dashboard/RecentActivity/RecentActivity';
import DynamicAnalytics from '@/components/dashboard/DynamicAnalytics/DynamicAnalytics';
import ManagerHierarchy from '@/components/dashboard/ManagerHierarchy/ManagerHierarchy';

const AdminDashboard = () => {
  const { user } = useAuth();
  const {
    stats,
    pendingApprovals,
    recentActivity,
    approvalRules,
    isLoading,
    error,
    loadDashboardData,
    quickApprove,
    quickReject
  } = useDashboard();

  useEffect(() => {
    const loadData = async () => {
      try {
        console.log('🔄 AdminDashboard: Loading real-time data...');
        await loadDashboardData({
          startDate: new Date(Date.now() - 30*24*60*60*1000),
          endDate: new Date()
        });
        console.log('✅ AdminDashboard: Real-time data loaded');
      } catch (error) {
        console.error('❌ Failed to load dashboard:', error);
      }
    };
    loadData();
  }, [loadDashboardData]);

  // Log real-time metrics for debugging
  console.log('📊 AdminDashboard real-time stats:', stats);
  console.log('📋 Pending approvals:', pendingApprovals);
  console.log('� Recent activity:', recentActivity);
  console.log('⚖️ Approval rules:', approvalRules);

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
      title: 'Total Expenses',
      value: formatAmount(metrics?.totalExpenses ?? 0),
      change: `+${metrics?.approvalRate || 0}%`,
      icon: '💰',
      color: 'primary',
    },
    {
      title: 'Pending Approvals',
      value: pendingApprovals?.length || metrics?.pendingCount || 0,
      icon: '⏳',
      color: 'warning',
    },
    {
      title: 'Approval Rate',
      value: `${metrics?.approvalRate ?? 0}%`,
      change: '+5.2%',
      icon: '✅',
      color: 'success',
    },
    {
      title: 'Employees',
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
              Welcome back, {user?.firstName || 'Admin'}!
            </h1>
            <p className="text-slate-700 font-semibold">Here's what's happening with your company today.</p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {statsCards.map((stat, index) => (
              <StatsCard key={index} {...stat} />
            ))}
          </div>

          {/* Main Dashboard Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Quick Actions & Recent Activity */}
            <div className="lg:col-span-1 space-y-6">
              <Card title="Quick Actions" className="h-fit">
                <div className="grid grid-cols-2 gap-3">
                  <Link to="/expenses/new" className="glass-button w-full h-12">
                    Submit Expense
                  </Link>
                  <Link to="/approvals" className="glass-button w-full h-12 bg-emerald-600 hover:bg-emerald-700">
                    Approvals
                  </Link>
                  <Link to="/analytics" className="glass-button w-full h-12 bg-amber-600 hover:bg-amber-700">
                    Analytics
                  </Link>
                  <Link to="/users" className="glass-button w-full h-12 bg-slate-700 hover:bg-slate-800">
                    Users
                  </Link>
                </div>
              </Card>

              {/* Recent Activity Feed */}
              <RecentActivity 
                activities={recentActivity}
                isLoading={isLoading}
              />
            </div>

            {/* Analytics & Actions Section */}
            <div className="lg:col-span-2 space-y-6">
              {/* Pending Actions Widget */}
              <PendingActions
                pendingApprovals={pendingApprovals}
                onApprove={quickApprove}
                onReject={quickReject}
                isLoading={isLoading}
              />

              {/* Approval Flow Visualization */}
              {pendingApprovals?.length > 0 && (
                <ApprovalFlow
                  expense={pendingApprovals[0]}
                  approvalRules={approvalRules}
                />
              )}

              {/* Dynamic Analytics */}
              <DynamicAnalytics timeRange="30days" userRole={user?.role} />

              <Card title="Manager Hierarchy" className="p-6">
                <ManagerHierarchy userRole={user?.role} />
              </Card>

              <Card title="Approval Rules Engine" className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-bold">Multi-Level Approval System</h3>
                    <p className="text-sm text-slate-700 font-semibold">Automated approval workflow based on amount and category.</p>
                  </div>
                  <span className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-xs font-bold animate-pulse">
                    ACTIVE
                  </span>
                </div>
                <div className="space-y-2">
                  {approvalRules?.slice(0, 3).map((rule, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                      <div>
                        <p className="font-medium text-sm">{rule.name}</p>
                        <p className="text-xs text-slate-600">{rule.condition}</p>
                      </div>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        rule.required ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100 text-slate-700'
                      }`}>
                        {rule.required ? 'Required' : 'Optional'}
                      </span>
                    </div>
                  )) || (
                    <p className="text-sm text-slate-600">Default approval rules apply</p>
                  )}
                </div>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default AdminDashboard;
