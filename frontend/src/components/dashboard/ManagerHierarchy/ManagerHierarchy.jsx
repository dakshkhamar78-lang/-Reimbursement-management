import React, { useState, useEffect } from 'react';
import { Users, ChevronDown, ChevronRight, User, Mail, Building } from 'lucide-react';
import { dashboardService } from '../../../services/dashboardService';

const ManagerHierarchy = ({ userRole = 'admin' }) => {
  const [hierarchy, setHierarchy] = useState([]);
  const [expandedNodes, setExpandedNodes] = useState(new Set());
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetchHierarchy = async () => {
      try {
        setIsLoading(true);
        const response = await dashboardService.getHierarchy();
        setHierarchy(response.data || []);
      } catch (error) {
        console.error('Failed to fetch hierarchy:', error);
        // Fallback mock data
        setHierarchy([
          {
            _id: '1',
            firstName: 'John',
            lastName: 'Doe',
            email: 'john.doe@company.com',
            role: 'admin',
            managerId: null,
            subordinates: [
              {
                _id: '2',
                firstName: 'Jane',
                lastName: 'Smith',
                email: 'jane.smith@company.com',
                role: 'manager',
                managerId: '1',
                subordinates: [
                  {
                    _id: '4',
                    firstName: 'Alice',
                    lastName: 'Johnson',
                    email: 'alice.johnson@company.com',
                    role: 'employee',
                    managerId: '2',
                    subordinates: []
                  },
                  {
                    _id: '5',
                    firstName: 'Bob',
                    lastName: 'Wilson',
                    email: 'bob.wilson@company.com',
                    role: 'employee',
                    managerId: '2',
                    subordinates: []
                  }
                ]
              },
              {
                _id: '3',
                firstName: 'Mike',
                lastName: 'Brown',
                email: 'mike.brown@company.com',
                role: 'manager',
                managerId: '1',
                subordinates: [
                  {
                    _id: '6',
                    firstName: 'Carol',
                    lastName: 'Davis',
                    email: 'carol.davis@company.com',
                    role: 'employee',
                    managerId: '3',
                    subordinates: []
                  }
                ]
              }
            ]
          }
        ]);
      } finally {
        setIsLoading(false);
      }
    };

    if (userRole === 'admin' || userRole === 'manager') {
      fetchHierarchy();
    }
  }, [userRole]);

  const toggleNode = (nodeId) => {
    const newExpanded = new Set(expandedNodes);
    if (newExpanded.has(nodeId)) {
      newExpanded.delete(nodeId);
    } else {
      newExpanded.add(nodeId);
    }
    setExpandedNodes(newExpanded);
  };

  const getRoleColor = (role) => {
    switch (role) {
      case 'admin':
        return 'bg-purple-100 text-purple-700 border-purple-200';
      case 'manager':
        return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'finance':
        return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      case 'employee':
        return 'bg-slate-100 text-slate-700 border-slate-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const getRoleIcon = (role) => {
    switch (role) {
      case 'admin':
        return <Building className="w-4 h-4" />;
      case 'manager':
        return <Users className="w-4 h-4" />;
      case 'finance':
        return <User className="w-4 h-4" />;
      default:
        return <User className="w-4 h-4" />;
    }
  };

  const TreeNode = ({ node, level = 0 }) => {
    const hasChildren = node.subordinates && node.subordinates.length > 0;
    const isExpanded = expandedNodes.has(node._id);

    return (
      <div className="select-none">
        <div
          className={`flex items-center gap-3 p-3 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer ${
            level > 0 ? 'ml-6' : ''
          }`}
          onClick={() => hasChildren && toggleNode(node._id)}
        >
          {/* Expand/Collapse Icon */}
          {hasChildren && (
            <div className="w-5 h-5 flex items-center justify-center">
              {isExpanded ? (
                <ChevronDown className="w-4 h-4 text-slate-500" />
              ) : (
                <ChevronRight className="w-4 h-4 text-slate-500" />
              )}
            </div>
          )}

          {/* User Avatar */}
          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${getRoleColor(node.role)}`}>
            {getRoleIcon(node.role)}
          </div>

          {/* User Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h4 className="font-semibold text-slate-800 truncate">
                {node.firstName} {node.lastName}
              </h4>
              <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getRoleColor(node.role)}`}>
                {node.role}
              </span>
            </div>
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <Mail className="w-3 h-3" />
              <span className="truncate">{node.email}</span>
            </div>
          </div>

          {/* Team Size */}
          {hasChildren && (
            <div className="text-right">
              <p className="text-sm font-medium text-slate-700">
                {node.subordinates.length} {node.subordinates.length === 1 ? 'member' : 'members'}
              </p>
            </div>
          )}
        </div>

        {/* Subordinates */}
        {hasChildren && isExpanded && (
          <div className="mt-1">
            {node.subordinates.map((subordinate) => (
              <TreeNode
                key={subordinate._id}
                node={subordinate}
                level={level + 1}
              />
            ))}
          </div>
        )}
      </div>
    );
  };

  const getTotalEmployees = (nodes) => {
    let count = 0;
    nodes.forEach(node => {
      if (node.role === 'employee') {
        count++;
      }
      if (node.subordinates) {
        count += getTotalEmployees(node.subordinates);
      }
    });
    return count;
  };

  const getTotalManagers = (nodes) => {
    let count = 0;
    nodes.forEach(node => {
      if (node.role === 'manager' || node.role === 'admin') {
        count++;
      }
      if (node.subordinates) {
        count += getTotalManagers(node.subordinates);
      }
    });
    return count;
  };

  if (userRole !== 'admin' && userRole !== 'manager') {
    return (
      <div className="p-6 bg-white rounded-xl border border-slate-200">
        <div className="text-center py-8">
          <Users className="w-12 h-12 text-slate-400 mx-auto mb-3" />
          <h3 className="text-lg font-semibold text-slate-800 mb-1">Access Restricted</h3>
          <p className="text-sm text-slate-600">Manager hierarchy view is only available to admins and managers.</p>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="p-6 bg-white rounded-xl border border-slate-200">
        <div className="animate-pulse">
          <div className="h-4 bg-slate-200 rounded w-1/3 mb-4" />
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="w-10 h-10 bg-slate-200 rounded-full" />
                <div className="flex-1">
                  <div className="h-4 bg-slate-200 rounded w-1/2 mb-2" />
                  <div className="h-3 bg-slate-200 rounded w-3/4" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-white rounded-xl border border-slate-200">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
            <Users className="w-5 h-5 text-indigo-600" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-800">Manager Hierarchy</h3>
            <p className="text-sm text-slate-600">Organization structure and reporting lines</p>
          </div>
        </div>

        {/* Stats */}
        <div className="flex items-center gap-4">
          <div className="text-center">
            <p className="text-lg font-bold text-slate-800">{getTotalManagers(hierarchy)}</p>
            <p className="text-xs text-slate-600">Managers</p>
          </div>
          <div className="text-center">
            <p className="text-lg font-bold text-slate-800">{getTotalEmployees(hierarchy)}</p>
            <p className="text-xs text-slate-600">Employees</p>
          </div>
        </div>
      </div>

      {/* Hierarchy Tree */}
      {hierarchy.length > 0 ? (
        <div className="space-y-2">
          {hierarchy.map((node) => (
            <TreeNode key={node._id} node={node} />
          ))}
        </div>
      ) : (
        <div className="text-center py-8">
          <Users className="w-12 h-12 text-slate-400 mx-auto mb-3" />
          <h3 className="text-lg font-semibold text-slate-800 mb-1">No Hierarchy Data</h3>
          <p className="text-sm text-slate-600">Organization structure is not available.</p>
        </div>
      )}

      {/* Legend */}
      <div className="mt-6 pt-4 border-t border-slate-200">
        <h4 className="text-sm font-medium text-slate-700 mb-3">Role Legend</h4>
        <div className="flex flex-wrap gap-3">
          {[
            { role: 'admin', color: 'purple', description: 'System Administrator' },
            { role: 'manager', color: 'blue', description: 'Team Manager' },
            { role: 'finance', color: 'emerald', description: 'Finance Team' },
            { role: 'employee', color: 'slate', description: 'Regular Employee' }
          ].map(({ role, color, description }) => (
            <div key={role} className="flex items-center gap-2">
              <div className={`w-4 h-4 rounded-full bg-${color}-100 border border-${color}-200`} />
              <span className="text-sm text-slate-600">{role}: {description}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ManagerHierarchy;
