import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiUsers, FiPackage, FiGrid, FiList, FiShield, FiBarChart2 } from 'react-icons/fi';
import Sidebar from '../../components/common/Sidebar';
import StatsCard from '../../components/common/StatsCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { adminAPI } from '../../utils/api';
import toast from 'react-hot-toast';
import { Bar, Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend } from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend);

const sidebarLinks = [
  { to: '/admin/dashboard', icon: FiBarChart2, label: 'Overview' },
  { to: '/admin/users', icon: FiUsers, label: 'Users' },
  { to: '/admin/ngos', icon: FiShield, label: 'NGO Approvals' },
  { to: '/admin/donations', icon: FiPackage, label: 'Donations' },
];

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.getAnalytics()
      .then(res => setData(res.data.data))
      .catch(() => toast.error('Failed to load analytics'))
      .finally(() => setLoading(false));
  }, []);

  const monthNames = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

  const barData = data?.monthlyDonations ? {
    labels: data.monthlyDonations.map(d => `${monthNames[d._id.month - 1]} ${d._id.year}`),
    datasets: [
      { label: 'Donations', data: data.monthlyDonations.map(d => d.count), backgroundColor: '#16a34a', borderRadius: 6 },
      { label: 'Meals Served', data: data.monthlyDonations.map(d => d.servings || 0), backgroundColor: '#3b82f6', borderRadius: 6 },
    ],
  } : null;

  const userDoughnut = data?.userBreakdown ? {
    labels: Object.keys(data.userBreakdown).map(k => k.charAt(0).toUpperCase() + k.slice(1)),
    datasets: [{
      data: Object.values(data.userBreakdown),
      backgroundColor: ['#22c55e', '#3b82f6', '#f59e0b', '#a855f7'],
      borderWidth: 0,
    }],
  } : null;

  const donationDoughnut = data?.donationBreakdown ? {
    labels: ['Pending', 'Accepted', 'Picked Up', 'Delivered'],
    datasets: [{
      data: [
        data.donationBreakdown.pending || 0,
        data.donationBreakdown.accepted || 0,
        data.donationBreakdown.picked_up || 0,
        data.donationBreakdown.delivered || 0,
      ],
      backgroundColor: ['#fbbf24', '#3b82f6', '#a855f7', '#22c55e'],
      borderWidth: 0,
    }],
  } : null;

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-gray-950">
      <Sidebar links={sidebarLinks} title="Admin Panel" emoji="⚙️" />
      <main className="flex-1 lg:p-8 p-4 pt-16 lg:pt-8 overflow-x-hidden">
        <div className="mb-8">
          <h1 className="font-display font-bold text-2xl lg:text-3xl text-gray-900 dark:text-white">Admin Overview</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Platform health and performance at a glance</p>
        </div>

        {loading ? (
          <div className="flex justify-center py-16"><LoadingSpinner size="lg" text="Loading analytics..." /></div>
        ) : (
          <>
            {/* Stats Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <StatsCard icon="👥" label="Total Users" value={data?.totalUsers || 0} color="blue" />
              <StatsCard icon="🏢" label="Active NGOs" value={data?.totalNGOs || 0} color="green" subtext={`${data?.pendingNGOs || 0} pending approval`} />
              <StatsCard icon="📦" label="Total Donations" value={data?.totalDonations || 0} color="orange" />
              <StatsCard icon="🍽️" label="Meals Served" value={data?.totalMeals || 0} color="purple" />
            </div>

            {/* Quick Action Cards */}
            <div className="grid sm:grid-cols-3 gap-4 mb-8">
              {[
                { label: 'Pending NGO Approvals', value: data?.pendingNGOs || 0, link: '/admin/ngos', color: 'amber', icon: '🏢', cta: 'Review NGOs' },
                { label: 'Flagged Donations', value: data?.donationBreakdown?.flagged || 0, link: '/admin/donations?flagged=true', color: 'red', icon: '🚩', cta: 'Review Flags' },
                { label: 'New Users (This Month)', value: data?.userBreakdown?.donor || 0, link: '/admin/users', color: 'green', icon: '🆕', cta: 'View Users' },
              ].map(item => (
                <div key={item.label} className="card">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-2xl">{item.icon}</span>
                    <span className="text-3xl font-display font-bold text-gray-900 dark:text-white">{item.value}</span>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">{item.label}</p>
                  <Link to={item.link} className="btn-primary w-full text-center text-sm py-2">{item.cta}</Link>
                </div>
              ))}
            </div>

            {/* Charts */}
            <div className="grid lg:grid-cols-3 gap-6 mb-8">
              {barData && (
                <div className="card lg:col-span-2">
                  <h3 className="font-display font-bold text-lg text-gray-900 dark:text-white mb-4">Monthly Activity</h3>
                  <Bar data={barData} options={{ responsive: true, plugins: { legend: { position: 'top' } }, scales: { y: { beginAtZero: true } } }} />
                </div>
              )}
              {userDoughnut && (
                <div className="card flex flex-col items-center">
                  <h3 className="font-display font-bold text-lg text-gray-900 dark:text-white mb-4 self-start">User Types</h3>
                  <div className="w-52 h-52"><Doughnut data={userDoughnut} options={{ plugins: { legend: { position: 'bottom' } } }} /></div>
                </div>
              )}
            </div>

            {donationDoughnut && (
              <div className="card max-w-sm">
                <h3 className="font-display font-bold text-lg text-gray-900 dark:text-white mb-4">Donation Status Distribution</h3>
                <div className="w-52 h-52 mx-auto"><Doughnut data={donationDoughnut} options={{ plugins: { legend: { position: 'bottom' } } }} /></div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
