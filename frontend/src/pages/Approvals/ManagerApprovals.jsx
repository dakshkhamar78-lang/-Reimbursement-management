import React from 'react';
import ApprovalBoard from './ApprovalBoard';

const ManagerApprovals = () => {
  return <ApprovalBoard title="Manager Approvals" roleFilter="manager" description="Review expenses waiting for Level 1 team management signoff." />;
};

export default ManagerApprovals;
