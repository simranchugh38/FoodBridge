import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { FiUpload, FiX, FiPlus, FiBarChart2 } from 'react-icons/fi';
import Sidebar from '../../components/common/Sidebar';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { donationAPI } from '../../utils/api';
import toast from 'react-hot-toast';

const sidebarLinks = [
  { to: '/donor/dashboard', icon: FiBarChart2, label: 'Dashboard' },
  { to: '/donor/donate', icon: FiPlus, label: 'New Donation' },
];

export default function EditDonation() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);
  const [form, setForm] = useState(null);

  useEffect(() => {
    donationAPI.getOne(id).then(res => {
      const d = res.data.data;
      setForm({
        foodName: d.foodName, foodType: d.foodType, quantity: d.quantity,
        servings: d.servings, description: d.description || '',
        expiryTime: new Date(d.expiryTime).toISOString().slice(0, 16),
        pickupAddress: d.pickupAddress || { street: '', city: '', state: '', pincode: '' },
        image: null,
      });
      setImagePreview(d.image || null);
      setLoading(false);
    }).catch(() => { toast.error('Failed to load donation'); navigate('/donor/dashboard'); });
  }, [id]);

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
    setForm(f => ({ ...f, image: file }));
    setImagePreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const formData = new FormData();
      Object.entries(form).forEach(([key, val]) => {
        if (key === 'image' && val instanceof File) formData.append('image', val);
        else if (key === 'pickupAddress') formData.append('pickupAddress', JSON.stringify(val));
        else if (val !== null && val !== '') formData.append(key, val);
      });
      await donationAPI.update(id, formData);
      toast.success('Donation updated successfully!');
      navigate('/donor/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-gray-950">
      <Sidebar links={sidebarLinks} title="Donor Panel" emoji="🍳" />
      <main className="flex-1 flex items-center justify-center"><LoadingSpinner size="lg" text="Loading..." /></main>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-gray-950">
      <Sidebar links={sidebarLinks} title="Donor Panel" emoji="🍳" />
      <main className="flex-1 lg:p-8 p-4 pt-16 lg:pt-8 overflow-x-hidden">
        <div className="max-w-3xl mx-auto">
          <div className="mb-8">
            <h1 className="font-display font-bold text-2xl lg:text-3xl text-gray-900 dark:text-white">Edit Donation</h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">Update the details of your donation listing</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="card">
              <h2 className="font-semibold text-gray-900 dark:text-white mb-4">Food Image</h2>
              <div className="relative border-2 border-dashed rounded-xl border-gray-200 dark:border-gray-700">
                {imagePreview ? (
                  <div className="relative">
                    <img src={imagePreview} alt="Preview" className="w-full h-56 object-cover rounded-xl" />
                    <button type="button" onClick={() => { setImagePreview(null); setForm(f => ({ ...f, image: null })); }} className="absolute top-3 right-3 bg-red-500 text-white p-1.5 rounded-full">
                      <FiX size={16} />
                    </button>
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center h-40 cursor-pointer">
                    <FiUpload size={28} className="text-gray-400 mb-2" />
                    <span className="text-gray-500 dark:text-gray-400 font-medium">Click to upload new image</span>
                    <input type="file" accept="image/*" onChange={handleImage} className="sr-only" />
                  </label>
                )}
              </div>
            </div>

            <div className="card space-y-4">
              <h2 className="font-semibold text-gray-900 dark:text-white">Food Details</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="label">Food Name *</label>
                  <input name="foodName" value={form.foodName} onChange={handleChange} className="input" required />
                </div>
                <div>
                  <label className="label">Food Type</label>
                  <select name="foodType" value={form.foodType} onChange={handleChange} className="input">
                    <option value="veg">🌱 Vegetarian</option>
                    <option value="non-veg">🍗 Non-Vegetarian</option>
                    <option value="vegan">🥦 Vegan</option>
                    <option value="mixed">🍱 Mixed</option>
                  </select>
                </div>
                <div>
                  <label className="label">Quantity *</label>
                  <input name="quantity" value={form.quantity} onChange={handleChange} className="input" required />
                </div>
                <div>
                  <label className="label">Servings *</label>
                  <input name="servings" type="number" min="1" value={form.servings} onChange={handleChange} className="input" required />
                </div>
                <div>
                  <label className="label">Expiry Time *</label>
                  <input name="expiryTime" type="datetime-local" value={form.expiryTime} onChange={handleChange} className="input" required />
                </div>
                <div className="sm:col-span-2">
                  <label className="label">Description</label>
                  <textarea name="description" value={form.description} onChange={handleChange} className="input" rows={3} />
                </div>
              </div>
            </div>

            <div className="card space-y-4">
              <h2 className="font-semibold text-gray-900 dark:text-white">Pickup Address</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="label">Street</label>
                  <input name="address.street" value={form.pickupAddress.street} onChange={handleChange} className="input" />
                </div>
                <div>
                  <label className="label">City *</label>
                  <input name="address.city" value={form.pickupAddress.city} onChange={handleChange} className="input" required />
                </div>
                <div>
                  <label className="label">State</label>
                  <input name="address.state" value={form.pickupAddress.state} onChange={handleChange} className="input" />
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <button type="button" onClick={() => navigate('/donor/dashboard')} className="btn-secondary flex-1 py-3">Cancel</button>
              <button type="submit" disabled={saving} className="btn-primary flex-1 py-3 flex items-center justify-center gap-2">
                {saving ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Saving...</> : '💾 Save Changes'}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
