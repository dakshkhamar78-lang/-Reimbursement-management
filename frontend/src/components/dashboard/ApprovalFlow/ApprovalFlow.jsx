import React from 'react';
import { CheckCircle, Clock, AlertCircle, User } from 'lucide-react';

const ApprovalFlow = ({ expense, approvalRules = [] }) => {
  // Determine current approval stage based on expense amount and rules
  const getApprovalStages = () => {
    const stages = [];
    const amount = expense?.amount || 0;
    
    // Default stages if no rules exist
    if (approvalRules.length === 0) {
      stages.push(
        { name: 'Manager', type: 'manager', required: amount > 100 },
        { name: 'Finance', type: 'finance', required: amount > 1000 },
        { name: 'CFO', type: 'cfo', required: amount > 5000 }
      );
    } else {
      // Use actual approval rules
      approvalRules.forEach(rule => {
        if (amount >= rule.minAmount && (!rule.maxAmount || amount <= rule.maxAmount)) {
          stages.push({
            name: rule.name,
            type: rule.approverType,
            required: rule.required,
            priority: rule.priority
          });
        }
      });
    }

    // Sort by priority
    stages.sort((a, b) => a.priority - b.priority);
    return stages;
  };

  const stages = getApprovalStages();
  const approvals = expense?.approvals || [];
  
  // Determine the status of each stage
  const getStageStatus = (stage, index) => {
    const stageApproval = approvals.find(a => 
      a.approverType === stage.type || 
      a.approverRole === stage.type
    );

    if (stageApproval) {
      return {
        status: stageApproval.status,
        completed: true,
        approver: stageApproval.approverId,
        timestamp: stageApproval.createdAt,
        comment: stageApproval.comment
      };
    }

    // Check if this stage is currently pending
    const previousStagesCompleted = stages.slice(0, index).every((prevStage, prevIndex) => {
      const prevApproval = approvals.find(a => 
        a.approverType === prevStage.type || 
        a.approverRole === prevStage.type
      );
      return prevApproval && prevApproval.status === 'approved';
    });

    return {
      status: previousStagesCompleted ? 'pending' : 'waiting',
      completed: false,
      approver: null,
      timestamp: null,
      comment: null
    };
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'approved':
        return <CheckCircle className="w-5 h-5 text-emerald-500" />;
      case 'rejected':
        return <AlertCircle className="w-5 h-5 text-red-500" />;
      case 'pending':
        return <Clock className="w-5 h-5 text-amber-500 animate-pulse" />;
      default:
        return <Clock className="w-5 h-5 text-slate-400" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'approved':
        return 'bg-emerald-50 border-emerald-200';
      case 'rejected':
        return 'bg-red-50 border-red-200';
      case 'pending':
        return 'bg-amber-50 border-amber-200';
      default:
        return 'bg-slate-50 border-slate-200';
    }
  };

  const getConnectorColor = (index) => {
    const currentStage = getStageStatus(stages[index], index);
    const nextStage = getStageStatus(stages[index + 1], index + 1);
    
    if (currentStage.status === 'approved' && nextStage.status !== 'waiting') {
      return 'bg-emerald-500';
    } else if (currentStage.status === 'rejected') {
      return 'bg-red-500';
    } else {
      return 'bg-slate-300';
    }
  };

  return (
    <div className="p-6 bg-white rounded-xl border border-slate-200">
      <h3 className="text-lg font-bold mb-6 text-slate-800">Approval Pipeline</h3>
      
      <div className="relative">
        {/* Progress line */}
        <div className="absolute top-8 left-8 right-8 h-1 bg-slate-200 rounded-full">
          <div 
            className="h-full bg-emerald-500 rounded-full transition-all duration-500"
            style={{
              width: `${(stages.filter((stage, index) => {
                const stageStatus = getStageStatus(stage, index);
                return stageStatus.completed && stageStatus.status === 'approved';
              }).length / stages.length) * 100}%`
            }}
          />
        </div>

        {/* Stages */}
        <div className="relative flex justify-between">
          {stages.map((stage, index) => {
            const stageStatus = getStageStatus(stage, index);
            
            return (
              <div key={index} className="flex flex-col items-center z-10">
                {/* Stage circle */}
                <div className={`w-16 h-16 rounded-full border-2 flex items-center justify-center mb-3 transition-all duration-300 ${getStatusColor(stageStatus.status)}`}>
                  {getStatusIcon(stageStatus.status)}
                </div>

                {/* Stage name */}
                <p className="text-sm font-semibold text-slate-700 mb-1">{stage.name}</p>
                
                {/* Status text */}
                <p className="text-xs text-slate-500 mb-2">
                  {stageStatus.completed 
                    ? stageStatus.status.charAt(0).toUpperCase() + stageStatus.status.slice(1)
                    : stageStatus.status === 'pending' ? 'In Progress' : 'Waiting'
                  }
                </p>

                {/* Approver info */}
                {stageStatus.approver && (
                  <div className="text-center">
                    <div className="flex items-center gap-1 text-xs text-slate-600">
                      <User className="w-3 h-3" />
                      <span>{stageStatus.approver.firstName} {stageStatus.approver.lastName}</span>
                    </div>
                    {stageStatus.timestamp && (
                      <p className="text-xs text-slate-500 mt-1">
                        {new Date(stageStatus.timestamp).toLocaleDateString()}
                      </p>
                    )}
                    {stageStatus.comment && (
                      <p className="text-xs text-slate-600 mt-1 italic">
                        "{stageStatus.comment}"
                      </p>
                    )}
                  </div>
                )}

                {/* Required indicator */}
                {stage.required && (
                  <span className="mt-2 px-2 py-1 bg-indigo-100 text-indigo-700 rounded-full text-xs font-medium">
                    Required
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Summary */}
      <div className="mt-8 p-4 bg-slate-50 rounded-lg">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-700">
              Total Progress
            </p>
            <p className="text-xs text-slate-500">
              {stages.filter((stage, index) => {
                const stageStatus = getStageStatus(stage, index);
                return stageStatus.completed;
              }).length} of {stages.length} stages completed
            </p>
          </div>
          <div className="text-right">
            <p className="text-lg font-bold text-slate-800">
              {Math.round((stages.filter((stage, index) => {
                const stageStatus = getStageStatus(stage, index);
                return stageStatus.completed && stageStatus.status === 'approved';
              }).length / stages.length) * 100)}%
            </p>
            <p className="text-xs text-slate-500">Complete</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ApprovalFlow;
