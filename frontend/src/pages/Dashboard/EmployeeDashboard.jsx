import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth, useDashboard } from '../../hooks';
import StatsCard from '@/components/dashboard/StatsCard/StatsCard';
import Card from '@/components/common/Card/Card';
import Navbar from '@/components/Navbar/Navbar';
import ApprovalFlow from '@/components/dashboard/ApprovalFlow/ApprovalFlow';
import RecentActivity from '@/components/dashboard/RecentActivity/RecentActivity';
import MultiCurrency from '@/components/dashboard/MultiCurrency/MultiCurrency';
import OCRStatus from '@/components/dashboard/OCRStatus/OCRStatus';

const EmployeeDashboard = () => {
  const { user } = useAuth();
  const {
    stats,
    pendingApprovals,
    recentActivity,
    approvalRules,
    isLoading,
    loadDashboardData
  } = useDashboard();

  useEffect(() => {
    const loadData = async () => {
      try {
        console.log('🔄 EmployeeDashboard: Loading real-time data...');
        await loadDashboardData({
          startDate: new Date(Date.now() - 30*24*60*60*1000),
          endDate: new Date()
        });
        console.log('✅ EmployeeDashboard: Real-time data loaded');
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
    approvalRate: 0
  };

  console.log('📊 EmployeeDashboard real-time stats:', metrics);

  // Format currency based on USD or first expense's currency
  const formatAmount = (amount, currency = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
    }).format(amount || 0);
  };

  const statsCards = [
    {
      title: 'My Expenses',
      value: metrics.approvedCount + metrics.pendingCount + metrics.rejectedCount,
      icon: '📊',
      color: 'primary',
    },
    {
      title: 'Approved',
      value: metrics.approvedCount,
      icon: '✅',
      color: 'success',
    },
    {
      title: 'Pending',
      value: metrics.pendingCount,
      icon: '⏳',
      color: 'warning',
    },
    {
      title: 'Total Amount',
      value: formatAmount(metrics.totalExpenses),
      icon: '💰',
      color: 'primary',
    },
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full border-4 border-indigo-500 border-t-transparent animate-spin" />
          <p className="text-slate-700 font-semibold">Loading your dashboard...</p>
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
              Welcome back, {user?.firstName || 'Employee'}!
            </h1>
            <p className="text-slate-700 font-semibold">Track and manage your expense reimbursements.</p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {statsCards.map((card, index) => (
              <StatsCard key={index} {...card} />
            ))}
          </div>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Recent Activity & Status */}
            <div className="lg:col-span-1 space-y-6">
              {/* Recent Activity */}
              <RecentActivity 
                activities={recentActivity}
                isLoading={isLoading}
              />

              {/* OCR Status for most recent expense */}
              {pendingApprovals?.length > 0 && (
                <Card title="Receipt OCR Status">
                  <OCRStatus expense={pendingApprovals[0]} />
                </Card>
              )}
            </div>

            {/* Multi-Currency & Approval Flow */}
            <div className="lg:col-span-2 space-y-6">
              {/* Multi-Currency View */}
              <MultiCurrency 
                baseAmount={metrics.totalExpenses}
                baseCurrency="USD"
              />

              {/* Approval Flow */}
              {pendingApprovals?.length > 0 && (
                <ApprovalFlow
                  expense={pendingApprovals[0]}
                  approvalRules={approvalRules}
                />
              )}

              {/* Quick Actions */}
              <Card title="Quick Actions" className="p-6">
                <div className="grid grid-cols-2 gap-4">
                  <Link to="/expenses/new" className="glass-button w-full h-12">
                    Submit New Expense
                  </Link>
                  <Link to="/expenses" className="glass-button w-full h-12 bg-slate-700 hover:bg-slate-800">
                    My Expenses
                  </Link>
                  <Link to="/analytics" className="glass-button w-full h-12 bg-emerald-600 hover:bg-emerald-700">
                    View Analytics
                  </Link>
                  <Link to="/profile" className="glass-button w-full h-12 bg-blue-600 hover:bg-blue-700">
                    Profile Settings
                  </Link>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default EmployeeDashboard;
