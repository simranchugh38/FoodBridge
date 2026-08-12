import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiUpload, FiX, FiMapPin, FiPackage, FiClock, FiUsers } from 'react-icons/fi';
import Sidebar from '../../components/common/Sidebar';
import { donationAPI } from '../../utils/api';
import { FiPlus, FiBarChart2 } from 'react-icons/fi';
import toast from 'react-hot-toast';

const sidebarLinks = [
  { to: '/donor/dashboard', icon: FiBarChart2, label: 'Dashboard' },
  { to: '/donor/donate', icon: FiPlus, label: 'New Donation' },
];

export default function CreateDonation() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);
  const [form, setForm] = useState({
    foodName: '', foodType: 'veg', quantity: '', servings: '',
    expiryTime: '', description: '',
    pickupAddress: { street: '', city: '', state: '', pincode: '' },
    image: null,
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith('address.')) {
      setForm(f => ({ ...f, pickupAddress: { ...f.pickupAddress, [name.split('.')[1]]: value } }));
    } else {
      setForm(f => ({ ...f, [name]: value }));
    }
  };

  const handleImage = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { toast.error('Image must be under 5MB'); return; }
    setForm(f => ({ ...f, image: file }));
    setImagePreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.foodName || !form.quantity || !form.servings || !form.expiryTime) {
      toast.error('Please fill all required fields'); return;
    }
    if (!form.pickupAddress.city) { toast.error('City is required for pickup address'); return; }

    setLoading(true);
    try {
      const formData = new FormData();
      Object.entries(form).forEach(([key, val]) => {
        if (key === 'image' && val) { formData.append('image', val); }
        else if (key === 'pickupAddress') { formData.append('pickupAddress', JSON.stringify(val)); }
        else if (val !== null && val !== '') { formData.append(key, val); }
      });

      await donationAPI.create(formData);
      toast.success('Donation listed successfully! 🎉');
      navigate('/donor/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create donation');
    } finally {
      setLoading(false);
    }
  };

  // Set min datetime to now
  const minDateTime = new Date(Date.now() + 30 * 60 * 1000).toISOString().slice(0, 16);

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-gray-950">
      <Sidebar links={sidebarLinks} title="Donor Panel" emoji="🍳" />
      <main className="flex-1 lg:p-8 p-4 pt-16 lg:pt-8 overflow-x-hidden">
        <div className="max-w-3xl mx-auto">
          <div className="mb-8">
            <h1 className="font-display font-bold text-2xl lg:text-3xl text-gray-900 dark:text-white">List a Donation</h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">Fill in the details about the food you want to donate</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Food Image */}
            <div className="card">
              <h2 className="font-semibold text-gray-900 dark:text-white mb-4">Food Image</h2>
              <div className={`relative border-2 border-dashed rounded-xl transition-all ${imagePreview ? 'border-primary-400' : 'border-gray-200 dark:border-gray-700 hover:border-primary-300'}`}>
                {imagePreview ? (
                  <div className="relative">
                    <img src={imagePreview} alt="Preview" className="w-full h-56 object-cover rounded-xl" />
                    <button type="button" onClick={() => { setImagePreview(null); setForm(f => ({ ...f, image: null })); }} className="absolute top-3 right-3 bg-red-500 text-white p-1.5 rounded-full hover:bg-red-600 transition-colors">
                      <FiX size={16} />
                    </button>
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center h-40 cursor-pointer">
                    <FiUpload size={28} className="text-gray-400 mb-2" />
                    <span className="text-gray-500 dark:text-gray-400 font-medium">Click to upload food photo</span>
                    <span className="text-xs text-gray-400 mt-1">PNG, JPG, WEBP up to 5MB</span>
                    <input type="file" accept="image/*" onChange={handleImage} className="sr-only" />
                  </label>
                )}
              </div>
            </div>

            {/* Food Details */}
            <div className="card space-y-4">
              <h2 className="font-semibold text-gray-900 dark:text-white">Food Details</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="label">Food Name *</label>
                  <input name="foodName" value={form.foodName} onChange={handleChange} className="input" placeholder="e.g. Chicken Biryani, Dal Rice, Fruit Basket" required />
                </div>
                <div>
                  <label className="label">Food Type *</label>
                  <select name="foodType" value={form.foodType} onChange={handleChange} className="input">
                    <option value="veg">🌱 Vegetarian</option>
                    <option value="non-veg">🍗 Non-Vegetarian</option>
                    <option value="vegan">🥦 Vegan</option>
                    <option value="mixed">🍱 Mixed</option>
                  </select>
                </div>
                <div>
                  <label className="label">Quantity *</label>
                  <div className="relative">
                    <FiPackage className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                    <input name="quantity" value={form.quantity} onChange={handleChange} className="input pl-9" placeholder="e.g. 5 kg, 20 boxes" required />
                  </div>
                </div>
                <div>
                  <label className="label">Number of Servings *</label>
                  <div className="relative">
                    <FiUsers className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                    <input name="servings" type="number" min="1" value={form.servings} onChange={handleChange} className="input pl-9" placeholder="How many people can it feed?" required />
                  </div>
                </div>
                <div>
                  <label className="label">Best Before / Expiry Time *</label>
                  <div className="relative">
                    <FiClock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                    <input name="expiryTime" type="datetime-local" min={minDateTime} value={form.expiryTime} onChange={handleChange} className="input pl-9" required />
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <label className="label">Description</label>
                  <textarea name="description" value={form.description} onChange={handleChange} className="input" rows={3} placeholder="Any additional info about the food — freshness, allergens, packaging, etc." />
                </div>
              </div>
            </div>

            {/* Pickup Address */}
            <div className="card space-y-4">
              <h2 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2"><FiMapPin className="text-primary-600" /> Pickup Address</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="label">Street / Area</label>
                  <input name="address.street" value={form.pickupAddress.street} onChange={handleChange} className="input" placeholder="Building name, street, area" />
                </div>
                <div>
                  <label className="label">City *</label>
                  <input name="address.city" value={form.pickupAddress.city} onChange={handleChange} className="input" placeholder="City" required />
                </div>
                <div>
                  <label className="label">State</label>
                  <input name="address.state" value={form.pickupAddress.state} onChange={handleChange} className="input" placeholder="State" />
                </div>
                <div>
                  <label className="label">Pincode</label>
                  <input name="address.pincode" value={form.pickupAddress.pincode} onChange={handleChange} className="input" placeholder="Pincode" />
                </div>
              </div>
            </div>

            {/* Submit */}
            <div className="flex gap-3">
              <button type="button" onClick={() => navigate('/donor/dashboard')} className="btn-secondary flex-1 py-3">Cancel</button>
              <button type="submit" disabled={loading} className="btn-primary flex-1 py-3 flex items-center justify-center gap-2">
                {loading ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Listing...</> : '🍱 List Donation'}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
