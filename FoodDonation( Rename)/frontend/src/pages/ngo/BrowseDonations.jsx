import React, { useEffect, useState } from 'react';
import { FiSearch, FiFilter, FiGrid, FiList } from 'react-icons/fi';
import Sidebar from '../../components/common/Sidebar';
import DonationCard from '../../components/common/DonationCard';
import Pagination from '../../components/common/Pagination';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { donationAPI } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const sidebarLinks = [
  { to: '/ngo/dashboard', icon: FiGrid, label: 'Dashboard' },
  { to: '/ngo/browse', icon: FiList, label: 'Browse Donations' },
];

export default function BrowseDonations() {
  const { user } = useAuth();
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [accepting, setAccepting] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [filters, setFilters] = useState({ search: '', foodType: '', city: '' });

  const fetchDonations = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 9, status: 'pending' };
      if (filters.search) params.search = filters.search;
      if (filters.foodType) params.foodType = filters.foodType;
      if (filters.city) params.city = filters.city;
      const res = await donationAPI.getAll(params);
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

  const handleAccept = async (donationId) => {
    if (!user?.isVerified) { toast.error('Your NGO must be verified to accept donations'); return; }
    setAccepting(donationId);
    try {
      await donationAPI.accept(donationId);
      toast.success('Donation accepted! 🎉 Coordinate pickup with the donor.');
      setDonations(prev => prev.filter(d => d._id !== donationId));
      setTotal(t => t - 1);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to accept');
    } finally {
      setAccepting('');
    }
  };

  const handleFilterChange = (key, val) => {
    setFilters(f => ({ ...f, [key]: val }));
    setPage(1);
  };

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-gray-950">
      <Sidebar links={sidebarLinks} title="NGO Panel" emoji="🏢" />
      <main className="flex-1 lg:p-8 p-4 pt-16 lg:pt-8 overflow-x-hidden">
        <div className="mb-8">
          <h1 className="font-display font-bold text-2xl lg:text-3xl text-gray-900 dark:text-white">Browse Donations</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">{total} donation{total !== 1 ? 's' : ''} available for pickup</p>
        </div>

        {/* Filters */}
        <div className="card mb-6">
          <div className="flex flex-wrap gap-3 items-end">
            <div className="flex-1 min-w-48">
              <label className="label">Search Food</label>
              <div className="relative">
                <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                <input
                  value={filters.search}
                  onChange={(e) => handleFilterChange('search', e.target.value)}
                  className="input pl-9"
                  placeholder="Search by food name..."
                />
              </div>
            </div>
            <div className="w-40">
              <label className="label">Food Type</label>
              <select value={filters.foodType} onChange={(e) => handleFilterChange('foodType', e.target.value)} className="input">
                <option value="">All Types</option>
                <option value="veg">🌱 Veg</option>
                <option value="non-veg">🍗 Non-Veg</option>
                <option value="vegan">🥦 Vegan</option>
                <option value="mixed">🍱 Mixed</option>
              </select>
            </div>
            <div className="w-40">
              <label className="label">City</label>
              <input
                value={filters.city}
                onChange={(e) => handleFilterChange('city', e.target.value)}
                className="input"
                placeholder="Filter by city"
              />
            </div>
            {(filters.search || filters.foodType || filters.city) && (
              <button onClick={() => setFilters({ search: '', foodType: '', city: '' })} className="btn-secondary py-3 text-sm">
                Clear Filters
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-16"><LoadingSpinner size="lg" text="Loading available donations..." /></div>
        ) : donations.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="font-display font-bold text-xl text-gray-900 dark:text-white mb-2">No donations found</h3>
            <p className="text-gray-500 dark:text-gray-400">Try adjusting your filters or check back later</p>
          </div>
        ) : (
          <>
            <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
              {donations.map(donation => (
                <DonationCard
                  key={donation._id}
                  donation={donation}
                  actions={(d) => (
                    <>
                      <button
                        onClick={() => handleAccept(d._id)}
                        disabled={accepting === d._id || !user?.isVerified}
                        className="btn-primary flex-1 text-sm py-2 flex items-center justify-center gap-1.5 disabled:opacity-60 disabled:cursor-not-allowed"
                      >
                        {accepting === d._id ? (
                          <><div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Accepting...</>
                        ) : '✅ Accept Donation'}
                      </button>
                    </>
                  )}
                />
              ))}
            </div>
            <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
          </>
        )}
      </main>
    </div>
  );
}
