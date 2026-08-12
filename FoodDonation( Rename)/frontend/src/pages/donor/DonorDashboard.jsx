import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiPlus, FiPackage, FiCheckCircle, FiTruck, FiClock, FiEdit2, FiTrash2, FiBarChart2 } from 'react-icons/fi';
import Sidebar from '../../components/common/Sidebar';
import StatsCard from '../../components/common/StatsCard';
import DonationCard from '../../components/common/DonationCard';
import Pagination from '../../components/common/Pagination';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { donationAPI } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import { Bar, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement, ArcElement,
  Title, Tooltip, Legend
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend);

const sidebarLinks = [
  { to: '/donor/dashboard', icon: FiBarChart2, label: 'Dashboard' },
  { to: '/donor/donate', icon: FiPlus, label: 'New Donation' },
];

const statusLabels = { pending: 'Pending', accepted: 'Accepted', picked_up: 'Picked Up', delivered: 'Delivered' };
const statusBadge = { pending: 'badge-pending', accepted: 'badge-accepted', picked_up: 'badge-picked_up', delivered: 'badge-delivered', expired: 'badge-expired' };

export default function DonorDashboard() {
  const { user } = useAuth();
  const [donations, setDonations] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filter, setFilter] = useState('');
  const [tab, setTab] = useState('list');

  const fetchData = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 9 };
      if (filter) params.status = filter;
      const [donRes, anaRes] = await Promise.all([
        donationAPI.getAll(params),
        donationAPI.getDonorAnalytics(),
      ]);
      setDonations(donRes.data.data);
      setTotalPages(donRes.data.pages);
      setAnalytics(anaRes.data.data);
    } catch {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [page, filter]);

  const handleDelete = async (id) => {
    if (!confirm('Delete this donation?')) return;
    try {
      await donationAPI.delete(id);
      toast.success('Donation deleted');
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete');
    }
  };

  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  const chartData = analytics?.monthlyData ? {
    labels: analytics.monthlyData.map(d => `${monthNames[d._id.month - 1]} ${d._id.year}`),
    datasets: [{
      label: 'Donations',
      data: analytics.monthlyData.map(d => d.count),
      backgroundColor: '#16a34a',
      borderRadius: 8,
    }],
  } : null;

  const doughnutData = analytics?.summary ? {
    labels: ['Pending', 'Accepted', 'Picked Up', 'Delivered'],
    datasets: [{
      data: [
        analytics.summary.pending || 0,
        analytics.summary.accepted || 0,
        analytics.summary.picked_up || 0,
        analytics.summary.delivered || 0,
      ],
      backgroundColor: ['#fbbf24', '#3b82f6', '#a855f7', '#22c55e'],
      borderWidth: 0,
    }],
  } : null;

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-gray-950">
      <Sidebar links={sidebarLinks} title="Donor Panel" emoji="🍳" />
      <main className="flex-1 lg:p-8 p-4 pt-16 lg:pt-8 overflow-x-hidden">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="font-display font-bold text-2xl lg:text-3xl text-gray-900 dark:text-white">
              Welcome back, {user?.name?.split(' ')[0]}! 👋
            </h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">Track and manage your food donations</p>
          </div>
          <Link to="/donor/donate" className="btn-primary flex items-center gap-2 w-fit">
            <FiPlus size={18} /> New Donation
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatsCard icon="📦" label="Total Donations" value={analytics?.summary?.total || 0} color="green" />
          <StatsCard icon="⏳" label="Pending" value={analytics?.summary?.pending || 0} color="yellow" />
          <StatsCard icon="✅" label="Accepted" value={analytics?.summary?.accepted || 0} color="blue" />
          <StatsCard icon="🚀" label="Delivered" value={analytics?.summary?.delivered || 0} color="purple" subtext={`${analytics?.summary?.totalServings || 0} meals served`} />
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b border-gray-200 dark:border-gray-800">
          {['list', 'charts'].map(t => (
            <button key={t} onClick={() => setTab(t)} className={`px-4 py-2.5 text-sm font-semibold capitalize transition-all border-b-2 ${tab === t ? 'border-primary-600 text-primary-600 dark:text-primary-400' : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700'}`}>
              {t === 'list' ? '📋 My Donations' : '📊 Analytics'}
            </button>
          ))}
        </div>

        {tab === 'charts' && analytics && (
          <div className="grid lg:grid-cols-2 gap-6 mb-8">
            <div className="card">
              <h3 className="font-display font-bold text-lg text-gray-900 dark:text-white mb-4">Monthly Donations</h3>
              {chartData && <Bar data={chartData} options={{ responsive: true, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } } }} />}
            </div>
            <div className="card flex flex-col items-center">
              <h3 className="font-display font-bold text-lg text-gray-900 dark:text-white mb-4 self-start">Status Breakdown</h3>
              {doughnutData && <div className="w-64 h-64"><Doughnut data={doughnutData} options={{ responsive: true, plugins: { legend: { position: 'bottom' } } }} /></div>}
            </div>
          </div>
        )}

        {tab === 'list' && (
          <>
            {/* Filters */}
            <div className="flex flex-wrap gap-2 mb-6">
              {['', 'pending', 'accepted', 'picked_up', 'delivered'].map(s => (
                <button key={s} onClick={() => { setFilter(s); setPage(1); }} className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${filter === s ? 'bg-primary-600 text-white' : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-primary-400'}`}>
                  {s ? statusLabels[s] : 'All'}
                </button>
              ))}
            </div>

            {loading ? (
              <div className="flex justify-center py-16"><LoadingSpinner size="lg" text="Loading donations..." /></div>
            ) : donations.length === 0 ? (
              <div className="text-center py-20">
                <div className="text-6xl mb-4">🍱</div>
                <h3 className="font-display font-bold text-xl text-gray-900 dark:text-white mb-2">No donations yet</h3>
                <p className="text-gray-500 dark:text-gray-400 mb-6">Start making an impact by listing your surplus food</p>
                <Link to="/donor/donate" className="btn-primary inline-flex items-center gap-2"><FiPlus /> Create First Donation</Link>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
                {donations.map(donation => (
                  <DonationCard
                    key={donation._id}
                    donation={donation}
                    actions={(d) => (
                      <>
                        {d.status === 'pending' && (
                          <Link to={`/donor/edit/${d._id}`} className="btn-secondary flex-1 text-sm py-2 flex items-center justify-center gap-1">
                            <FiEdit2 size={14} /> Edit
                          </Link>
                        )}
                        <Link to={`/donations/${d._id}`} className="btn-primary flex-1 text-sm py-2 text-center">View</Link>
                        {d.status === 'pending' && (
                          <button onClick={() => handleDelete(d._id)} className="p-2 rounded-xl text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors border border-gray-200 dark:border-gray-700">
                            <FiTrash2 size={16} />
                          </button>
                        )}
                      </>
                    )}
                  />
                ))}
              </div>
            )}
            <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
          </>
        )}
      </main>
    </div>
  );
}
