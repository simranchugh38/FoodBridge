import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { FiArrowLeft, FiMapPin, FiClock, FiUsers, FiPackage, FiPhone, FiMail } from 'react-icons/fi';
import Navbar from '../components/common/Navbar';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { donationAPI } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const statusColors = {
  pending: 'badge-pending', accepted: 'badge-accepted',
  picked_up: 'badge-picked_up', delivered: 'badge-delivered', expired: 'badge-expired',
};

const statusSteps = ['pending', 'accepted', 'picked_up', 'delivered'];
const statusLabels = { pending: 'Listed', accepted: 'Accepted', picked_up: 'Picked Up', delivered: 'Delivered' };

export default function DonationDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [donation, setDonation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    donationAPI.getOne(id)
      .then(res => setDonation(res.data.data))
      .catch(() => { toast.error('Donation not found'); navigate(-1); })
      .finally(() => setLoading(false));
  }, [id]);

  const handleAccept = async () => {
    setUpdating(true);
    try {
      await donationAPI.accept(id);
      toast.success('Donation accepted!');
      setDonation(d => ({ ...d, status: 'accepted', ngoId: user }));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to accept');
    } finally {
      setUpdating(false);
    }
  };

  const handleStatusUpdate = async (status) => {
    setUpdating(true);
    try {
      await donationAPI.updateStatus(id, status);
      toast.success('Status updated!');
      setDonation(d => ({ ...d, status }));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setUpdating(false);
    }
  };

  const currentStep = statusSteps.indexOf(donation?.status);
  const isExpired = donation && new Date(donation.expiryTime) < new Date();

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950">
      <LoadingSpinner size="lg" text="Loading donation details..." />
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 pt-24 pb-12">
        {/* Back button */}
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-gray-500 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors mb-6 font-medium">
          <FiArrowLeft size={18} /> Back
        </button>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Image */}
            <div className="card p-0 overflow-hidden">
              {donation.image ? (
                <img src={donation.image} alt={donation.foodName} className="w-full h-64 object-cover" />
              ) : (
                <div className="w-full h-64 flex items-center justify-center text-7xl bg-gray-100 dark:bg-gray-800 opacity-30">🍱</div>
              )}
            </div>

            {/* Details */}
            <div className="card">
              <div className="flex items-start justify-between gap-4 mb-4">
                <h1 className="font-display font-bold text-2xl text-gray-900 dark:text-white">{donation.foodName}</h1>
                <span className={`badge ${statusColors[donation.status]} flex-shrink-0`}>{donation.status?.replace('_', ' ')}</span>
              </div>

              {donation.description && (
                <p className="text-gray-600 dark:text-gray-400 mb-6 leading-relaxed">{donation.description}</p>
              )}

              <div className="grid grid-cols-2 gap-4">
                {[
                  { icon: <FiPackage className="text-primary-500" />, label: 'Quantity', val: donation.quantity },
                  { icon: <FiUsers className="text-primary-500" />, label: 'Servings', val: `${donation.servings} people` },
                  { icon: <span className="text-sm">{donation.foodType === 'veg' ? '🌱' : '🍗'}</span>, label: 'Food Type', val: donation.foodType },
                  { icon: <FiClock className={isExpired ? 'text-red-500' : 'text-primary-500'} />, label: 'Expires', val: new Date(donation.expiryTime).toLocaleString('en-IN'), expired: isExpired },
                ].map((item, i) => (
                  <div key={i} className="flex items-start gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-xl">
                    <div className="mt-0.5">{item.icon}</div>
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{item.label}</p>
                      <p className={`font-semibold text-sm ${item.expired ? 'text-red-500' : 'text-gray-900 dark:text-white'}`}>{item.val}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Pickup Address */}
              <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
                <div className="flex items-center gap-2 mb-2">
                  <FiMapPin className="text-primary-500" size={16} />
                  <span className="font-semibold text-gray-900 dark:text-white text-sm">Pickup Address</span>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {[donation.pickupAddress?.street, donation.pickupAddress?.city, donation.pickupAddress?.state, donation.pickupAddress?.pincode].filter(Boolean).join(', ')}
                </p>
              </div>
            </div>

            {/* Progress tracker */}
            {!isExpired && (
              <div className="card">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-6">Donation Progress</h3>
                <div className="flex items-center">
                  {statusSteps.map((step, i) => (
                    <React.Fragment key={step}>
                      <div className="flex flex-col items-center">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${i <= currentStep ? 'bg-primary-600 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-400'}`}>
                          {i < currentStep ? '✓' : i + 1}
                        </div>
                        <span className={`text-xs mt-2 font-medium text-center ${i <= currentStep ? 'text-primary-600 dark:text-primary-400' : 'text-gray-400'}`}>{statusLabels[step]}</span>
                      </div>
                      {i < statusSteps.length - 1 && (
                        <div className={`flex-1 h-0.5 mx-2 mb-4 transition-all ${i < currentStep ? 'bg-primary-500' : 'bg-gray-200 dark:bg-gray-700'}`} />
                      )}
                    </React.Fragment>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Donor info */}
            {donation.donorId && (
              <div className="card">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Donor</h3>
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900/40 flex items-center justify-center font-bold text-primary-600 dark:text-primary-400">
                    {donation.donorId.name?.charAt(0)}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-white text-sm">{donation.donorId.name}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Food Donor</p>
                  </div>
                </div>
                {(user?.role === 'ngo' || user?.role === 'admin') && (
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                      <FiPhone size={13} className="text-primary-500" />
                      <span>{donation.donorId.phone}</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                      <FiMail size={13} className="text-primary-500" />
                      <span className="truncate">{donation.donorId.email}</span>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* NGO info */}
            {donation.ngoId && (
              <div className="card">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Accepted By</h3>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/40 flex items-center justify-center text-xl">🏢</div>
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-white text-sm">{donation.ngoId.name}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">NGO Partner</p>
                  </div>
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="card space-y-3">
              <h3 className="font-semibold text-gray-900 dark:text-white">Actions</h3>

              {/* NGO: Accept */}
              {user?.role === 'ngo' && donation.status === 'pending' && !isExpired && (
                <button onClick={handleAccept} disabled={updating} className="btn-primary w-full py-3 flex items-center justify-center gap-2">
                  {updating ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : '✅'}
                  Accept Donation
                </button>
              )}

              {/* NGO: Update status */}
              {user?.role === 'ngo' && donation.status === 'accepted' && donation.ngoId?._id === user._id && (
                <button onClick={() => handleStatusUpdate('picked_up')} disabled={updating} className="btn-primary w-full py-3">
                  Mark as Picked Up 🚴
                </button>
              )}
              {user?.role === 'ngo' && donation.status === 'picked_up' && donation.ngoId?._id === user._id && (
                <button onClick={() => handleStatusUpdate('delivered')} disabled={updating} className="btn-primary w-full py-3 bg-green-600 hover:bg-green-700">
                  Mark as Delivered ✅
                </button>
              )}

              {/* Donor: Edit */}
              {user?.role === 'donor' && donation.donorId?._id === user._id && donation.status === 'pending' && (
                <Link to={`/donor/edit/${donation._id}`} className="btn-secondary w-full text-center block py-3">
                  ✏️ Edit Donation
                </Link>
              )}

              <Link to={user?.role === 'donor' ? '/donor/dashboard' : `/${user?.role}/dashboard`} className="btn-secondary w-full text-center block py-2.5 text-sm">
                Back to Dashboard
              </Link>
            </div>

            {/* Timestamps */}
            <div className="card text-sm space-y-2 text-gray-500 dark:text-gray-400">
              <p>📅 Listed: {new Date(donation.createdAt).toLocaleString('en-IN')}</p>
              {donation.acceptedAt && <p>✅ Accepted: {new Date(donation.acceptedAt).toLocaleString('en-IN')}</p>}
              {donation.pickedUpAt && <p>🚴 Picked Up: {new Date(donation.pickedUpAt).toLocaleString('en-IN')}</p>}
              {donation.deliveredAt && <p>🎉 Delivered: {new Date(donation.deliveredAt).toLocaleString('en-IN')}</p>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
