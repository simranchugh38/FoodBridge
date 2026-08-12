import React, { useEffect, useState } from 'react';
import { FiUsers, FiShield, FiPackage, FiBarChart2, FiCheckCircle, FiXCircle } from 'react-icons/fi';
import Sidebar from '../../components/common/Sidebar';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Pagination from '../../components/common/Pagination';
import { adminAPI } from '../../utils/api';
import toast from 'react-hot-toast';

const sidebarLinks = [
  { to: '/admin/dashboard', icon: FiBarChart2, label: 'Overview' },
  { to: '/admin/users', icon: FiUsers, label: 'Users' },
  { to: '/admin/ngos', icon: FiShield, label: 'NGO Approvals' },
  { to: '/admin/donations', icon: FiPackage, label: 'Donations' },
];

const statusFilter = ['pending', 'approved', 'rejected', 'all'];

export default function AdminNGOs() {
  const [ngos, setNGOs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState('');
  const [activeFilter, setActiveFilter] = useState('pending');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selected, setSelected] = useState(null);
  const [rejectNote, setRejectNote] = useState('');

  const fetchNGOs = async () => {
    setLoading(true);
    try {
      const res = await adminAPI.getNGOs({ status: activeFilter, page, limit: 10 });
      setNGOs(res.data.data);
      setTotalPages(res.data.pages);
    } catch {
      toast.error('Failed to load NGOs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchNGOs(); }, [activeFilter, page]);

  const handleVerify = async (id, status, note = '') => {
    setProcessing(id);
    try {
      await adminAPI.verifyNGO(id, { status, note });
      toast.success(`NGO ${status} successfully`);
      setNGOs(prev => prev.filter(n => n._id !== id));
      setSelected(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Verification failed');
    } finally {
      setProcessing('');
    }
  };

  const statusBadge = {
    pending: 'badge-pending',
    approved: 'badge-delivered',
    rejected: 'badge-expired',
  };

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-gray-950">
      <Sidebar links={sidebarLinks} title="Admin Panel" emoji="⚙️" />
      <main className="flex-1 lg:p-8 p-4 pt-16 lg:pt-8 overflow-x-hidden">
        <div className="mb-8">
          <h1 className="font-display font-bold text-2xl lg:text-3xl text-gray-900 dark:text-white">NGO Verifications</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Review and approve NGO registration requests</p>
        </div>

        {/* Filter tabs */}
        <div className="flex gap-2 mb-6 border-b border-gray-200 dark:border-gray-800">
          {statusFilter.map(f => (
            <button key={f} onClick={() => { setActiveFilter(f); setPage(1); }} className={`px-4 py-2.5 text-sm font-semibold capitalize transition-all border-b-2 ${activeFilter === f ? 'border-primary-600 text-primary-600 dark:text-primary-400' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
              {f}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>
        ) : ngos.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-5xl mb-3">🏢</div>
            <p className="text-gray-500 dark:text-gray-400">No {activeFilter !== 'all' ? activeFilter : ''} NGOs found</p>
          </div>
        ) : (
          <>
            <div className="space-y-4">
              {ngos.map(ngo => (
                <div key={ngo._id} className="card hover:shadow-md transition-all">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-900/40 flex items-center justify-center text-xl">🏢</div>
                        <div>
                          <p className="font-display font-bold text-gray-900 dark:text-white">{ngo.ngoName}</p>
                          <p className="text-sm text-gray-500 dark:text-gray-400">Reg: {ngo.registrationNumber}</p>
                        </div>
                        <span className={`badge ${statusBadge[ngo.verificationStatus]} capitalize ml-auto sm:ml-2`}>{ngo.verificationStatus}</span>
                      </div>
                      <div className="grid sm:grid-cols-2 gap-2 text-sm text-gray-600 dark:text-gray-400 mt-3">
                        <p>👤 Contact: <strong className="text-gray-900 dark:text-white">{ngo.userId?.name}</strong></p>
                        <p>📧 <strong className="text-gray-900 dark:text-white">{ngo.userId?.email}</strong></p>
                        <p>📞 <strong className="text-gray-900 dark:text-white">{ngo.userId?.phone}</strong></p>
                        <p>📍 {ngo.address?.city}, {ngo.address?.state}</p>
                      </div>
                      {ngo.description && (
                        <p className="mt-3 text-sm text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-800 rounded-lg p-3 line-clamp-2">{ngo.description}</p>
                      )}
                      <p className="text-xs text-gray-400 mt-2">Applied: {new Date(ngo.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</p>
                    </div>

                    {ngo.verificationStatus === 'pending' && (
                      <div className="flex sm:flex-col gap-2 flex-shrink-0">
                        <button
                          onClick={() => handleVerify(ngo._id, 'approved')}
                          disabled={processing === ngo._id}
                          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-green-500 hover:bg-green-600 text-white text-sm font-semibold transition-colors disabled:opacity-60"
                        >
                          <FiCheckCircle size={15} /> Approve
                        </button>
                        <button
                          onClick={() => setSelected(ngo)}
                          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-500 hover:bg-red-600 text-white text-sm font-semibold transition-colors"
                        >
                          <FiXCircle size={15} /> Reject
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
            <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
          </>
        )}

        {/* Reject modal */}
        {selected && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
            <div className="card w-full max-w-md animate-slide-up">
              <h3 className="font-display font-bold text-xl text-gray-900 dark:text-white mb-1">Reject NGO Application</h3>
              <p className="text-gray-500 dark:text-gray-400 text-sm mb-4">Rejecting: <strong>{selected.ngoName}</strong></p>
              <label className="label">Reason for Rejection</label>
              <textarea value={rejectNote} onChange={(e) => setRejectNote(e.target.value)} className="input mb-4" rows={3} placeholder="Explain why this application is being rejected..." />
              <div className="flex gap-3">
                <button onClick={() => { setSelected(null); setRejectNote(''); }} className="btn-secondary flex-1">Cancel</button>
                <button
                  onClick={() => handleVerify(selected._id, 'rejected', rejectNote)}
                  disabled={processing === selected._id}
                  className="btn-danger flex-1 flex items-center justify-center gap-2"
                >
                  {processing === selected._id ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <FiXCircle size={16} />}
                  Confirm Reject
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
