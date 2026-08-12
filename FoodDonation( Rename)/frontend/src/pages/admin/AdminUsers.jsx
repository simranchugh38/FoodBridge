import React, { useEffect, useState } from 'react';
import { FiSearch, FiUsers, FiShield, FiPackage, FiBarChart2, FiTrash2, FiSlash, FiCheckCircle } from 'react-icons/fi';
import Sidebar from '../../components/common/Sidebar';
import Pagination from '../../components/common/Pagination';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { adminAPI } from '../../utils/api';
import toast from 'react-hot-toast';

const sidebarLinks = [
  { to: '/admin/dashboard', icon: FiBarChart2, label: 'Overview' },
  { to: '/admin/users', icon: FiUsers, label: 'Users' },
  { to: '/admin/ngos', icon: FiShield, label: 'NGO Approvals' },
  { to: '/admin/donations', icon: FiPackage, label: 'Donations' },
];

const roleColors = {
  donor: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  ngo: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  volunteer: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
  admin: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
};

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [filters, setFilters] = useState({ search: '', role: '', status: '' });

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 15, ...filters };
      const res = await adminAPI.getUsers(params);
      setUsers(res.data.data);
      setTotalPages(res.data.pages);
      setTotal(res.data.total);
    } catch {
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, [page, filters]);

  const handleToggleBlock = async (id, isBlocked) => {
    try {
      await adminAPI.toggleBlock(id);
      toast.success(`User ${isBlocked ? 'unblocked' : 'blocked'} successfully`);
      setUsers(prev => prev.map(u => u._id === id ? { ...u, isBlocked: !u.isBlocked } : u));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    }
  };

  const handleDelete = async (id, name) => {
    if (!confirm(`Delete user "${name}"? This cannot be undone.`)) return;
    try {
      await adminAPI.deleteUser(id);
      toast.success('User deleted');
      setUsers(prev => prev.filter(u => u._id !== id));
      setTotal(t => t - 1);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-gray-950">
      <Sidebar links={sidebarLinks} title="Admin Panel" emoji="⚙️" />
      <main className="flex-1 lg:p-8 p-4 pt-16 lg:pt-8 overflow-x-hidden">
        <div className="mb-8">
          <h1 className="font-display font-bold text-2xl lg:text-3xl text-gray-900 dark:text-white">User Management</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">{total} total users</p>
        </div>

        {/* Filters */}
        <div className="card mb-6">
          <div className="flex flex-wrap gap-3">
            <div className="flex-1 min-w-48">
              <div className="relative">
                <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                <input
                  value={filters.search}
                  onChange={(e) => setFilters(f => ({ ...f, search: e.target.value }))}
                  className="input pl-9"
                  placeholder="Search by name or email..."
                />
              </div>
            </div>
            <select value={filters.role} onChange={(e) => setFilters(f => ({ ...f, role: e.target.value }))} className="input w-36">
              <option value="">All Roles</option>
              <option value="donor">Donor</option>
              <option value="ngo">NGO</option>
              <option value="volunteer">Volunteer</option>
              <option value="admin">Admin</option>
            </select>
            <select value={filters.status} onChange={(e) => setFilters(f => ({ ...f, status: e.target.value }))} className="input w-36">
              <option value="">All Status</option>
              <option value="active">Active</option>
              <option value="blocked">Blocked</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>
        ) : (
          <>
            <div className="card overflow-hidden p-0">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-100 dark:border-gray-800">
                      <th className="text-left px-6 py-4 text-sm font-semibold text-gray-500 dark:text-gray-400">User</th>
                      <th className="text-left px-4 py-4 text-sm font-semibold text-gray-500 dark:text-gray-400">Phone</th>
                      <th className="text-left px-4 py-4 text-sm font-semibold text-gray-500 dark:text-gray-400">Role</th>
                      <th className="text-left px-4 py-4 text-sm font-semibold text-gray-500 dark:text-gray-400">Status</th>
                      <th className="text-left px-4 py-4 text-sm font-semibold text-gray-500 dark:text-gray-400">Joined</th>
                      <th className="text-right px-6 py-4 text-sm font-semibold text-gray-500 dark:text-gray-400">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
                    {users.map(user => (
                      <tr key={user._id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-full bg-primary-100 dark:bg-primary-900/40 flex items-center justify-center text-primary-700 dark:text-primary-400 font-bold text-sm flex-shrink-0">
                              {user.name?.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <p className="font-semibold text-gray-900 dark:text-white text-sm">{user.name}</p>
                              <p className="text-xs text-gray-500 dark:text-gray-400">{user.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4 text-sm text-gray-600 dark:text-gray-400">{user.phone}</td>
                        <td className="px-4 py-4">
                          <span className={`badge ${roleColors[user.role]} capitalize`}>{user.role}</span>
                        </td>
                        <td className="px-4 py-4">
                          <span className={`badge ${user.isBlocked ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' : 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'}`}>
                            {user.isBlocked ? 'Blocked' : 'Active'}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-sm text-gray-500 dark:text-gray-400">
                          {new Date(user.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center justify-end gap-2">
                            {user.role !== 'admin' && (
                              <>
                                <button
                                  onClick={() => handleToggleBlock(user._id, user.isBlocked)}
                                  className={`p-2 rounded-lg transition-colors ${user.isBlocked ? 'text-green-500 hover:bg-green-50 dark:hover:bg-green-900/20' : 'text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-900/20'}`}
                                  title={user.isBlocked ? 'Unblock' : 'Block'}
                                >
                                  {user.isBlocked ? <FiCheckCircle size={16} /> : <FiSlash size={16} />}
                                </button>
                                <button
                                  onClick={() => handleDelete(user._id, user.name)}
                                  className="p-2 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                                  title="Delete user"
                                >
                                  <FiTrash2 size={16} />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {users.length === 0 && (
                  <div className="text-center py-16">
                    <div className="text-5xl mb-3">👥</div>
                    <p className="text-gray-500 dark:text-gray-400">No users found</p>
                  </div>
                )}
              </div>
            </div>
            <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
          </>
        )}
      </main>
    </div>
  );
}
