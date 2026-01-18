import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Shield,
  Users,
  Settings,
  Plus,
  Edit,
  Trash2,
  Eye,
  Check,
  X,
  Lock,
  Unlock,
  ChevronDown,
  ChevronRight,
  Search,
  AlertTriangle,
  Save
} from 'lucide-react';

interface Permission {
  id: string;
  name: string;
  description: string;
  module: string;
  actions: ('view' | 'create' | 'edit' | 'delete' | 'export' | 'manage')[];
}

interface Role {
  id: string;
  name: string;
  description: string;
  permissions: string[];
  userCount: number;
  isSystem: boolean;
  createdAt: string;
}

const RolePermissionManager: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'roles' | 'permissions'>('roles');
  const [roles, setRoles] = useState<Role[]>([]);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [expandedModule, setExpandedModule] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  // Form state for role
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    permissions: [] as string[]
  });

  const modules = [
    { id: 'users', name: 'User Management', icon: Users },
    { id: 'content', name: 'Content Management', icon: Settings },
    { id: 'counselors', name: 'Counselor Management', icon: Users },
    { id: 'bookings', name: 'Booking Management', icon: Settings },
    { id: 'finance', name: 'Financial Management', icon: Settings },
    { id: 'reports', name: 'Reports & Analytics', icon: Settings },
    { id: 'support', name: 'Support Tickets', icon: Settings },
    { id: 'settings', name: 'System Settings', icon: Settings }
  ];

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      
      setRoles([
        {
          id: '1',
          name: 'Super Admin',
          description: 'Full access to all system features and settings',
          permissions: ['*'],
          userCount: 2,
          isSystem: true,
          createdAt: '2024-01-01'
        },
        {
          id: '2',
          name: 'Platform Admin',
          description: 'Manage users, content, and platform operations',
          permissions: ['users.view', 'users.create', 'users.edit', 'content.*', 'counselors.*', 'bookings.*', 'reports.view'],
          userCount: 5,
          isSystem: true,
          createdAt: '2024-01-01'
        },
        {
          id: '3',
          name: 'Content Manager',
          description: 'Manage colleges, careers, and educational content',
          permissions: ['content.view', 'content.create', 'content.edit', 'content.delete'],
          userCount: 8,
          isSystem: false,
          createdAt: '2024-02-15'
        },
        {
          id: '4',
          name: 'Support Agent',
          description: 'Handle customer support tickets and queries',
          permissions: ['support.view', 'support.create', 'support.edit', 'users.view'],
          userCount: 12,
          isSystem: false,
          createdAt: '2024-03-01'
        },
        {
          id: '5',
          name: 'Finance Manager',
          description: 'Manage payments, refunds, and financial reports',
          permissions: ['finance.*', 'reports.view', 'reports.export'],
          userCount: 3,
          isSystem: false,
          createdAt: '2024-03-15'
        },
        {
          id: '6',
          name: 'Moderator',
          description: 'Review and moderate user-generated content',
          permissions: ['content.view', 'content.edit', 'users.view'],
          userCount: 6,
          isSystem: false,
          createdAt: '2024-04-01'
        }
      ]);

      setPermissions([
        { id: 'users.view', name: 'View Users', description: 'View user list and details', module: 'users', actions: ['view'] },
        { id: 'users.create', name: 'Create Users', description: 'Create new user accounts', module: 'users', actions: ['create'] },
        { id: 'users.edit', name: 'Edit Users', description: 'Edit user information', module: 'users', actions: ['edit'] },
        { id: 'users.delete', name: 'Delete Users', description: 'Delete user accounts', module: 'users', actions: ['delete'] },
        { id: 'content.view', name: 'View Content', description: 'View colleges, careers, FAQs', module: 'content', actions: ['view'] },
        { id: 'content.create', name: 'Create Content', description: 'Add new content', module: 'content', actions: ['create'] },
        { id: 'content.edit', name: 'Edit Content', description: 'Modify existing content', module: 'content', actions: ['edit'] },
        { id: 'content.delete', name: 'Delete Content', description: 'Remove content', module: 'content', actions: ['delete'] },
        { id: 'counselors.view', name: 'View Counselors', description: 'View counselor profiles', module: 'counselors', actions: ['view'] },
        { id: 'counselors.approve', name: 'Approve Counselors', description: 'Approve counselor applications', module: 'counselors', actions: ['manage'] },
        { id: 'counselors.edit', name: 'Edit Counselors', description: 'Edit counselor profiles', module: 'counselors', actions: ['edit'] },
        { id: 'bookings.view', name: 'View Bookings', description: 'View session bookings', module: 'bookings', actions: ['view'] },
        { id: 'bookings.manage', name: 'Manage Bookings', description: 'Manage and modify bookings', module: 'bookings', actions: ['manage'] },
        { id: 'finance.view', name: 'View Finance', description: 'View financial data', module: 'finance', actions: ['view'] },
        { id: 'finance.manage', name: 'Manage Finance', description: 'Process payments and refunds', module: 'finance', actions: ['manage'] },
        { id: 'reports.view', name: 'View Reports', description: 'View analytics and reports', module: 'reports', actions: ['view'] },
        { id: 'reports.export', name: 'Export Reports', description: 'Export data and reports', module: 'reports', actions: ['export'] },
        { id: 'support.view', name: 'View Tickets', description: 'View support tickets', module: 'support', actions: ['view'] },
        { id: 'support.manage', name: 'Manage Tickets', description: 'Reply and resolve tickets', module: 'support', actions: ['manage'] },
        { id: 'settings.view', name: 'View Settings', description: 'View system settings', module: 'settings', actions: ['view'] },
        { id: 'settings.manage', name: 'Manage Settings', description: 'Modify system settings', module: 'settings', actions: ['manage'] }
      ]);
    } catch (err) {
      console.error('Failed to fetch data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateRole = () => {
    setFormData({ name: '', description: '', permissions: [] });
    setModalMode('create');
    setShowModal(true);
  };

  const handleEditRole = (role: Role) => {
    setSelectedRole(role);
    setFormData({
      name: role.name,
      description: role.description,
      permissions: role.permissions
    });
    setModalMode('edit');
    setShowModal(true);
  };

  const handleSaveRole = () => {
    // Save role logic
    console.log('Saving role:', formData);
    setShowModal(false);
  };

  const handleDeleteRole = (roleId: string) => {
    if (!window.confirm('Are you sure you want to delete this role?')) return;
    setRoles(prev => prev.filter(r => r.id !== roleId));
  };

  const togglePermission = (permissionId: string) => {
    setFormData(prev => ({
      ...prev,
      permissions: prev.permissions.includes(permissionId)
        ? prev.permissions.filter(p => p !== permissionId)
        : [...prev.permissions, permissionId]
    }));
  };

  const toggleModulePermissions = (moduleId: string) => {
    const modulePermissions = permissions.filter(p => p.module === moduleId).map(p => p.id);
    const allSelected = modulePermissions.every(p => formData.permissions.includes(p));
    
    setFormData(prev => ({
      ...prev,
      permissions: allSelected
        ? prev.permissions.filter(p => !modulePermissions.includes(p))
        : Array.from(new Set([...prev.permissions, ...modulePermissions]))
    }));
  };

  const getModulePermissions = (moduleId: string) => {
    return permissions.filter(p => p.module === moduleId);
  };

  const filteredRoles = roles.filter(r => 
    r.name.toLowerCase().includes(search.toLowerCase()) ||
    r.description.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Roles & Permissions</h1>
          <p className="text-gray-600">Manage user roles and access permissions</p>
        </div>
        <button
          onClick={handleCreateRole}
          className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-xl hover:bg-primary-700"
        >
          <Plus className="w-4 h-4" />
          Create Role
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl border border-gray-200 p-4"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Roles</p>
              <p className="text-2xl font-bold text-gray-900">{roles.length}</p>
            </div>
            <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center">
              <Shield className="w-6 h-6 text-primary-600" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-xl border border-gray-200 p-4"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">System Roles</p>
              <p className="text-2xl font-bold text-blue-600">{roles.filter(r => r.isSystem).length}</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
              <Lock className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-xl border border-gray-200 p-4"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Permissions</p>
              <p className="text-2xl font-bold text-purple-600">{permissions.length}</p>
            </div>
            <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
              <Settings className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </motion.div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="border-b border-gray-200 flex">
          <button
            onClick={() => setActiveTab('roles')}
            className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'roles'
                ? 'border-primary-600 text-primary-600 bg-primary-50'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            Roles
          </button>
          <button
            onClick={() => setActiveTab('permissions')}
            className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'permissions'
                ? 'border-primary-600 text-primary-600 bg-primary-50'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            Permissions Matrix
          </button>
        </div>

        {/* Roles Tab */}
        {activeTab === 'roles' && (
          <div className="p-6">
            {/* Search */}
            <div className="relative max-w-md mb-6">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search roles..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>

            {/* Roles Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredRoles.map(role => (
                <motion.div
                  key={role.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="border border-gray-200 rounded-xl p-5 hover:border-primary-300 transition-colors"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                        role.isSystem ? 'bg-blue-100' : 'bg-primary-100'
                      }`}>
                        <Shield className={`w-5 h-5 ${role.isSystem ? 'text-blue-600' : 'text-primary-600'}`} />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">{role.name}</h3>
                        {role.isSystem && (
                          <span className="text-xs text-blue-600">System Role</span>
                        )}
                      </div>
                    </div>
                    {!role.isSystem && (
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleEditRole(role)}
                          className="p-1.5 text-gray-400 hover:text-blue-600 rounded"
                          title="Edit"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteRole(role.id)}
                          className="p-1.5 text-gray-400 hover:text-red-600 rounded"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                  <p className="text-sm text-gray-500 mb-4">{role.description}</p>
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-1 text-gray-500">
                      <Users className="w-4 h-4" />
                      {role.userCount} users
                    </span>
                    <span className="text-gray-400">{role.permissions.length} permissions</span>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* Permissions Matrix Tab */}
        {activeTab === 'permissions' && (
          <div className="p-6">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase w-64">Permission</th>
                    {roles.map(role => (
                      <th key={role.id} className="px-4 py-3 text-center text-xs font-semibold text-gray-600 uppercase">
                        {role.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {modules.map(module => (
                    <React.Fragment key={module.id}>
                      <tr className="bg-gray-100">
                        <td colSpan={roles.length + 1} className="px-4 py-2">
                          <span className="font-semibold text-gray-700">{module.name}</span>
                        </td>
                      </tr>
                      {getModulePermissions(module.id).map(permission => (
                        <tr key={permission.id} className="hover:bg-gray-50">
                          <td className="px-4 py-3">
                            <div>
                              <p className="text-sm font-medium text-gray-900">{permission.name}</p>
                              <p className="text-xs text-gray-500">{permission.description}</p>
                            </div>
                          </td>
                          {roles.map(role => (
                            <td key={role.id} className="px-4 py-3 text-center">
                              {role.permissions.includes('*') || role.permissions.includes(permission.id) || role.permissions.includes(`${permission.module}.*`) ? (
                                <Check className="w-5 h-5 text-green-600 mx-auto" />
                              ) : (
                                <X className="w-5 h-5 text-gray-300 mx-auto" />
                              )}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Create/Edit Role Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setShowModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col"
              onClick={e => e.stopPropagation()}
            >
              <div className="p-6 border-b border-gray-200">
                <h2 className="text-xl font-semibold text-gray-900">
                  {modalMode === 'create' ? 'Create New Role' : 'Edit Role'}
                </h2>
              </div>
              
              <div className="p-6 space-y-6 overflow-y-auto flex-1">
                {/* Role Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Role Name</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Enter role name"
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Enter role description"
                    rows={2}
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
                  />
                </div>

                {/* Permissions */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">Permissions</label>
                  <div className="space-y-2">
                    {modules.map(module => {
                      const modulePermissions = getModulePermissions(module.id);
                      const selectedCount = modulePermissions.filter(p => formData.permissions.includes(p.id)).length;
                      const isExpanded = expandedModule === module.id;
                      
                      return (
                        <div key={module.id} className="border border-gray-200 rounded-lg overflow-hidden">
                          <button
                            onClick={() => setExpandedModule(isExpanded ? null : module.id)}
                            className="w-full flex items-center justify-between px-4 py-3 bg-gray-50 hover:bg-gray-100"
                          >
                            <div className="flex items-center gap-3">
                              {isExpanded ? (
                                <ChevronDown className="w-4 h-4 text-gray-500" />
                              ) : (
                                <ChevronRight className="w-4 h-4 text-gray-500" />
                              )}
                              <span className="font-medium text-gray-900">{module.name}</span>
                              <span className="text-xs text-gray-500">
                                ({selectedCount}/{modulePermissions.length} selected)
                              </span>
                            </div>
                            <button
                              onClick={(e) => { e.stopPropagation(); toggleModulePermissions(module.id); }}
                              className="text-xs text-primary-600 hover:text-primary-700"
                            >
                              {selectedCount === modulePermissions.length ? 'Deselect All' : 'Select All'}
                            </button>
                          </button>
                          {isExpanded && (
                            <div className="p-4 space-y-2">
                              {modulePermissions.map(permission => (
                                <label
                                  key={permission.id}
                                  className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-lg cursor-pointer"
                                >
                                  <input
                                    type="checkbox"
                                    checked={formData.permissions.includes(permission.id)}
                                    onChange={() => togglePermission(permission.id)}
                                    className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                                  />
                                  <div>
                                    <p className="text-sm font-medium text-gray-900">{permission.name}</p>
                                    <p className="text-xs text-gray-500">{permission.description}</p>
                                  </div>
                                </label>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
                <button
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-gray-600 bg-gray-100 rounded-xl hover:bg-gray-200"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveRole}
                  disabled={!formData.name.trim()}
                  className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-xl hover:bg-primary-700 disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  {modalMode === 'create' ? 'Create Role' : 'Save Changes'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default RolePermissionManager;
