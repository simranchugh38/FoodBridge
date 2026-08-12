import React from 'react';
import { Link } from 'react-router-dom';
import { FiClock, FiMapPin, FiUsers, FiPackage } from 'react-icons/fi';

const foodTypeColors = {
  veg: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  'non-veg': 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  vegan: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
  mixed: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
};

const statusColors = {
  pending: 'badge-pending',
  accepted: 'badge-accepted',
  picked_up: 'badge-picked_up',
  delivered: 'badge-delivered',
  expired: 'badge-expired',
};

const statusLabels = {
  pending: 'Pending',
  accepted: 'Accepted',
  picked_up: 'Picked Up',
  delivered: 'Delivered',
  expired: 'Expired',
};

const DonationCard = ({ donation, actions }) => {
  const timeLeft = () => {
    const diff = new Date(donation.expiryTime) - new Date();
    if (diff <= 0) return 'Expired';
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    if (hours > 24) return `${Math.floor(hours / 24)}d left`;
    if (hours > 0) return `${hours}h ${mins}m left`;
    return `${mins}m left`;
  };

  const isExpired = new Date(donation.expiryTime) < new Date();

  return (
    <div className="card hover:shadow-md transition-all duration-200 animate-fade-in group">
      {/* Image */}
      <div className="relative -mx-6 -mt-6 mb-4 h-40 rounded-t-2xl overflow-hidden bg-gray-100 dark:bg-gray-800">
        {donation.image ? (
          <img
            src={donation.image}
            alt={donation.foodName}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-5xl opacity-30">🍱</div>
        )}
        <div className="absolute top-3 right-3 flex gap-2">
          <span className={`badge ${statusColors[donation.status]}`}>
            {statusLabels[donation.status]}
          </span>
        </div>
        <div className="absolute top-3 left-3">
          <span className={`badge ${foodTypeColors[donation.foodType]}`}>
            {donation.foodType}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="space-y-3">
        <h3 className="font-display font-bold text-gray-900 dark:text-white text-lg leading-tight">
          {donation.foodName}
        </h3>

        <div className="grid grid-cols-2 gap-2 text-sm">
          <div className="flex items-center gap-1.5 text-gray-600 dark:text-gray-400">
            <FiUsers size={14} className="text-primary-500" />
            <span>{donation.servings} servings</span>
          </div>
          <div className="flex items-center gap-1.5 text-gray-600 dark:text-gray-400">
            <FiPackage size={14} className="text-primary-500" />
            <span>{donation.quantity}</span>
          </div>
          <div className={`flex items-center gap-1.5 col-span-2 ${isExpired ? 'text-red-500' : 'text-gray-600 dark:text-gray-400'}`}>
            <FiClock size={14} className={isExpired ? 'text-red-500' : 'text-primary-500'} />
            <span className="font-medium">{timeLeft()}</span>
          </div>
          {donation.pickupAddress?.city && (
            <div className="flex items-center gap-1.5 text-gray-600 dark:text-gray-400 col-span-2">
              <FiMapPin size={14} className="text-primary-500" />
              <span>{donation.pickupAddress.city}, {donation.pickupAddress.state}</span>
            </div>
          )}
        </div>

        {donation.description && (
          <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2">
            {donation.description}
          </p>
        )}

        {/* Donor info */}
        {donation.donorId && (
          <div className="flex items-center gap-2 pt-2 border-t border-gray-100 dark:border-gray-800">
            <div className="w-7 h-7 rounded-full bg-primary-100 dark:bg-primary-900/40 flex items-center justify-center text-xs font-bold text-primary-600">
              {donation.donorId.name?.charAt(0)}
            </div>
            <span className="text-sm text-gray-600 dark:text-gray-400">{donation.donorId.name}</span>
          </div>
        )}
      </div>

      {/* Actions */}
      {actions && (
        <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800 flex gap-2">
          {actions(donation)}
        </div>
      )}

      {/* Default link */}
      {!actions && (
        <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800">
          <Link
            to={`/donations/${donation._id}`}
            className="btn-primary w-full text-center block text-sm py-2"
          >
            View Details
          </Link>
        </div>
      )}
    </div>
  );
};

export default DonationCard;
