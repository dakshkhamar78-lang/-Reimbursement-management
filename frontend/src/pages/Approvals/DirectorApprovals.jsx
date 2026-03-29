import React from 'react';
import ApprovalBoard from './ApprovalBoard';

const DirectorApprovals = () => {
  return <ApprovalBoard title="Director Approvals" roleFilter="director" description="Final sign-offs for high-value or exception-based expenses." />;
};

export default DirectorApprovals;
