import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiUsers, FiShield, FiPackage, FiBarChart2, FiFlag, FiSearch, FiExternalLink } from 'react-icons/fi';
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

const statusColors = {
  pending: 'badge-pending', accepted: 'badge-accepted',
  picked_up: 'badge-picked_up', delivered: 'badge-delivered',
  expired: 'badge-expired', cancelled: 'badge-expired',
};

const foodTypeEmoji = { veg: '🌱', 'non-veg': '🍗', vegan: '🥦', mixed: '🍱' };

export default function AdminDonations() {
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [filters, setFilters] = useState({ status: '', flagged: '' });
  const [flagging, setFlagging] = useState('');
  const [flagModal, setFlagModal] = useState(null);
  const [flagReason, setFlagReason] = useState('');

  const fetchDonations = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 15, ...filters };
      const res = await adminAPI.getDonations(params);
      setDonations(res.data.data);
      setTotalPages(res.data.pages);
      setTotal(res.data.total);
    } catch {
      toast.error('Failed to load donations');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchDonations(); }, [page, filters]);

  const handleFlag = async () => {
    if (!flagReason) { toast.error('Please enter a reason'); return; }
    setFlagging(flagModal._id);
    try {
      await adminAPI.flagDonation(flagModal._id, flagReason);
      toast.success('Donation flagged');
      setDonations(prev => prev.map(d => d._id === flagModal._id ? { ...d, isFlagged: true } : d));
      setFlagModal(null);
      setFlagReason('');
    } catch (err) {
      toast.error('Flag failed');
    } finally {
      setFlagging('');
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-gray-950">
      <Sidebar links={sidebarLinks} title="Admin Panel" emoji="⚙️" />
      <main className="flex-1 lg:p-8 p-4 pt-16 lg:pt-8 overflow-x-hidden">
        <div className="mb-8">
          <h1 className="font-display font-bold text-2xl lg:text-3xl text-gray-900 dark:text-white">Donation Management</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">{total} total donations on the platform</p>
        </div>

        {/* Filters */}
        <div className="card mb-6">
          <div className="flex flex-wrap gap-3">
            <select value={filters.status} onChange={(e) => setFilters(f => ({ ...f, status: e.target.value }))} className="input w-40">
              <option value="">All Status</option>
              <option value="pending">Pending</option>
              <option value="accepted">Accepted</option>
              <option value="picked_up">Picked Up</option>
              <option value="delivered">Delivered</option>
              <option value="expired">Expired</option>
            </select>
            <label className="flex items-center gap-2 px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
              <input type="checkbox" checked={filters.flagged === 'true'} onChange={(e) => setFilters(f => ({ ...f, flagged: e.target.checked ? 'true' : '' }))} className="w-4 h-4 accent-primary-600" />
              <span className="text-sm text-gray-700 dark:text-gray-300 font-medium">🚩 Flagged only</span>
            </label>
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
                      <th className="text-left px-6 py-4 text-sm font-semibold text-gray-500 dark:text-gray-400">Food</th>
                      <th className="text-left px-4 py-4 text-sm font-semibold text-gray-500 dark:text-gray-400">Donor</th>
                      <th className="text-left px-4 py-4 text-sm font-semibold text-gray-500 dark:text-gray-400">Servings</th>
                      <th className="text-left px-4 py-4 text-sm font-semibold text-gray-500 dark:text-gray-400">Status</th>
                      <th className="text-left px-4 py-4 text-sm font-semibold text-gray-500 dark:text-gray-400">City</th>
                      <th className="text-left px-4 py-4 text-sm font-semibold text-gray-500 dark:text-gray-400">Date</th>
                      <th className="text-right px-6 py-4 text-sm font-semibold text-gray-500 dark:text-gray-400">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
                    {donations.map(d => (
                      <tr key={d._id} className={`hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors ${d.isFlagged ? 'bg-red-50/50 dark:bg-red-900/5' : ''}`}>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <span>{foodTypeEmoji[d.foodType] || '🍱'}</span>
                            <div>
                              <p className="font-semibold text-sm text-gray-900 dark:text-white">{d.foodName}</p>
                              <p className="text-xs text-gray-500 dark:text-gray-400">{d.quantity}</p>
                            </div>
                            {d.isFlagged && <span className="badge bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 ml-1">🚩</span>}
                          </div>
                        </td>
                        <td className="px-4 py-4 text-sm text-gray-600 dark:text-gray-400">{d.donorId?.name || 'N/A'}</td>
                        <td className="px-4 py-4 text-sm text-gray-900 dark:text-white font-medium">{d.servings}</td>
                        <td className="px-4 py-4">
                          <span className={`badge ${statusColors[d.status] || 'badge-pending'}`}>{d.status?.replace('_', ' ')}</span>
                        </td>
                        <td className="px-4 py-4 text-sm text-gray-600 dark:text-gray-400">{d.pickupAddress?.city}</td>
                        <td className="px-4 py-4 text-sm text-gray-500 dark:text-gray-400">
                          {new Date(d.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center justify-end gap-2">
                            <Link to={`/donations/${d._id}`} className="p-2 rounded-lg text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors" title="View">
                              <FiExternalLink size={15} />
                            </Link>
                            {!d.isFlagged && (
                              <button onClick={() => setFlagModal(d)} className="p-2 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors" title="Flag">
                                <FiFlag size={15} />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {donations.length === 0 && (
                  <div className="text-center py-16">
                    <div className="text-5xl mb-3">📦</div>
                    <p className="text-gray-500 dark:text-gray-400">No donations found</p>
                  </div>
                )}
              </div>
            </div>
            <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
          </>
        )}

        {/* Flag modal */}
        {flagModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
            <div className="card w-full max-w-md animate-slide-up">
              <h3 className="font-display font-bold text-xl text-gray-900 dark:text-white mb-1">Flag Donation</h3>
              <p className="text-gray-500 dark:text-gray-400 text-sm mb-4">Flagging: <strong>{flagModal.foodName}</strong></p>
              <label className="label">Reason for Flagging</label>
              <textarea value={flagReason} onChange={(e) => setFlagReason(e.target.value)} className="input mb-4" rows={3} placeholder="Explain why this listing is being flagged (spam, fake, inappropriate)..." />
              <div className="flex gap-3">
                <button onClick={() => { setFlagModal(null); setFlagReason(''); }} className="btn-secondary flex-1">Cancel</button>
                <button onClick={handleFlag} disabled={!!flagging} className="btn-danger flex-1 flex items-center justify-center gap-2">
                  {flagging ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <FiFlag size={16} />}
                  Flag Donation
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
