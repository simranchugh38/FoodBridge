import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiGrid, FiList, FiBarChart2, FiCheckCircle } from 'react-icons/fi';
import Sidebar from '../../components/common/Sidebar';
import StatsCard from '../../components/common/StatsCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { donationAPI } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const sidebarLinks = [
  { to: '/ngo/dashboard', icon: FiGrid, label: 'Dashboard' },
  { to: '/ngo/browse', icon: FiList, label: 'Browse Donations' },
];

export default function NGODashboard() {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState(null);
  const [myDonations, setMyDonations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [anaRes, donRes] = await Promise.all([
          donationAPI.getNGOAnalytics(),
          donationAPI.getAll({ status: 'accepted', limit: 5 }),
        ]);
        setAnalytics(anaRes.data.data);
        setMyDonations(donRes.data.data);
      } catch {
        toast.error('Failed to load dashboard');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const monthNames = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const chartData = analytics?.monthlyData ? {
    labels: analytics.monthlyData.map(d => `${monthNames[d._id.month - 1]}`),
    datasets: [
      { label: 'Donations', data: analytics.monthlyData.map(d => d.count), backgroundColor: '#3b82f6', borderRadius: 8 },
      { label: 'Meals Served', data: analytics.monthlyData.map(d => d.servings || 0), backgroundColor: '#22c55e', borderRadius: 8 },
    ],
  } : null;

  const handleUpdateStatus = async (id, status) => {
    try {
      await donationAPI.updateStatus(id, status);
      toast.success(`Status updated to ${status.replace('_', ' ')}`);
      setMyDonations(prev => prev.map(d => d._id === id ? { ...d, status } : d));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    }
  };

  const statusColor = { accepted: 'badge-accepted', picked_up: 'badge-picked_up', delivered: 'badge-delivered' };

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-gray-950">
      <Sidebar links={sidebarLinks} title="NGO Panel" emoji="🏢" />
      <main className="flex-1 lg:p-8 p-4 pt-16 lg:pt-8 overflow-x-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="font-display font-bold text-2xl lg:text-3xl text-gray-900 dark:text-white">
              NGO Dashboard 🏢
            </h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">Welcome, {user?.name}</p>
          </div>
          <Link to="/ngo/browse" className="btn-primary w-fit flex items-center gap-2">
            <FiList size={18} /> Browse Available Food
          </Link>
        </div>

        {/* Verification warning */}
        {!user?.isVerified && (
          <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl p-4 mb-6 flex items-start gap-3">
            <span className="text-2xl">⏳</span>
            <div>
              <p className="font-semibold text-amber-800 dark:text-amber-400">Account Pending Verification</p>
              <p className="text-sm text-amber-700 dark:text-amber-500 mt-0.5">Your NGO account is awaiting admin approval. You can browse donations but cannot accept until verified.</p>
            </div>
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-16"><LoadingSpinner size="lg" text="Loading dashboard..." /></div>
        ) : (
          <>
            {/* Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
              <StatsCard icon="📦" label="Total Collected" value={analytics?.summary?.accepted || 0} color="blue" />
              <StatsCard icon="🍽️" label="Meals Served" value={analytics?.ngoProfile?.totalMealsServed || 0} color="green" />
              <StatsCard icon="🔄" label="Active Pickups" value={analytics?.summary?.active || 0} color="purple" />
            </div>

            {/* Chart */}
            {chartData && (
              <div className="card mb-8">
                <h3 className="font-display font-bold text-lg text-gray-900 dark:text-white mb-4">Monthly Impact</h3>
                <Bar data={chartData} options={{ responsive: true, plugins: { legend: { position: 'top' } }, scales: { y: { beginAtZero: true } } }} />
              </div>
            )}

            {/* Active Donations */}
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-display font-bold text-lg text-gray-900 dark:text-white">Active Donations</h3>
                <Link to="/ngo/browse" className="text-sm text-primary-600 dark:text-primary-400 font-medium hover:underline">View all</Link>
              </div>
              {myDonations.length === 0 ? (
                <div className="text-center py-10">
                  <div className="text-5xl mb-3">🍱</div>
                  <p className="text-gray-500 dark:text-gray-400">No active donations. Browse available food donations.</p>
                  <Link to="/ngo/browse" className="btn-primary mt-4 inline-block">Browse Donations</Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {myDonations.map(d => (
                    <div key={d._id} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-xl gap-4">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-lg bg-primary-100 dark:bg-primary-900/40 flex items-center justify-center text-xl flex-shrink-0">🍱</div>
                        <div className="min-w-0">
                          <p className="font-semibold text-gray-900 dark:text-white truncate">{d.foodName}</p>
                          <p className="text-sm text-gray-500 dark:text-gray-400">{d.servings} servings • {d.pickupAddress?.city}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <span className={`badge ${statusColor[d.status] || 'badge-pending'}`}>{d.status?.replace('_', ' ')}</span>
                        {d.status === 'accepted' && (
                          <button onClick={() => handleUpdateStatus(d._id, 'picked_up')} className="text-xs btn-primary py-1.5 px-3">Mark Picked Up</button>
                        )}
                        {d.status === 'picked_up' && (
                          <button onClick={() => handleUpdateStatus(d._id, 'delivered')} className="text-xs btn-primary py-1.5 px-3 bg-green-600 hover:bg-green-700">Mark Delivered</button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
