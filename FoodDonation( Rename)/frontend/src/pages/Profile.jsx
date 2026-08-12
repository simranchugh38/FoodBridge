import React, { useEffect, useState } from 'react';
import { FiUser, FiPhone, FiMapPin, FiLock, FiSave } from 'react-icons/fi';
import Navbar from '../components/common/Navbar';
import { userAPI, authAPI } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({ name: '', phone: '', address: { street: '', city: '', state: '', pincode: '' } });
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [saving, setSaving] = useState(false);
  const [changingPass, setChangingPass] = useState(false);
  const [tab, setTab] = useState('profile');

  useEffect(() => {
    if (user) {
      setForm({ name: user.name || '', phone: user.phone || '', address: user.address || { street: '', city: '', state: '', pincode: '' } });
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith('address.')) {
      setForm(f => ({ ...f, address: { ...f.address, [name.split('.')[1]]: value } }));
    } else {
      setForm(f => ({ ...f, [name]: value }));
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await userAPI.updateProfile(form);
      updateUser(res.data.data);
      toast.success('Profile updated successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) { toast.error('Passwords do not match'); return; }
    if (passwordForm.newPassword.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    setChangingPass(true);
    try {
      await authAPI.changePassword({ currentPassword: passwordForm.currentPassword, newPassword: passwordForm.newPassword });
      toast.success('Password changed successfully!');
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Password change failed');
    } finally {
      setChangingPass(false);
    }
  };

  const roleEmoji = { donor: '🍳', ngo: '🏢', volunteer: '🚴', admin: '⚙️' };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar />
      <div className="max-w-2xl mx-auto px-4 pt-24 pb-12">
        {/* Header */}
        <div className="card mb-6 flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-primary-100 dark:bg-primary-900/40 flex items-center justify-center text-2xl font-bold text-primary-600 dark:text-primary-400 flex-shrink-0">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div>
            <h1 className="font-display font-bold text-xl text-gray-900 dark:text-white">{user?.name}</h1>
            <p className="text-gray-500 dark:text-gray-400 text-sm">{user?.email}</p>
            <span className="badge bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-400 mt-1 capitalize">
              {roleEmoji[user?.role]} {user?.role}
            </span>
          </div>
          {user?.isVerified && (
            <div className="ml-auto badge bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">
              ✓ Verified
            </div>
          )}
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b border-gray-200 dark:border-gray-800">
          {['profile', 'password'].map(t => (
            <button key={t} onClick={() => setTab(t)} className={`px-4 py-2.5 text-sm font-semibold capitalize transition-all border-b-2 ${tab === t ? 'border-primary-600 text-primary-600 dark:text-primary-400' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
              {t === 'profile' ? '👤 Edit Profile' : '🔑 Change Password'}
            </button>
          ))}
        </div>

        {tab === 'profile' && (
          <form onSubmit={handleSave} className="card space-y-4 animate-fade-in">
            <h2 className="font-semibold text-gray-900 dark:text-white">Personal Information</h2>
            <div>
              <label className="label">Full Name</label>
              <div className="relative">
                <FiUser className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                <input name="name" value={form.name} onChange={handleChange} className="input pl-9" required />
              </div>
            </div>
            <div>
              <label className="label">Phone Number</label>
              <div className="relative">
                <FiPhone className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                <input name="phone" value={form.phone} onChange={handleChange} className="input pl-9" />
              </div>
            </div>

            <div className="border-t border-gray-100 dark:border-gray-800 pt-4">
              <h2 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2"><FiMapPin className="text-primary-600" /> Address</h2>
              <div className="grid sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="label">Street</label>
                  <input name="address.street" value={form.address?.street || ''} onChange={handleChange} className="input" placeholder="Street / Area" />
                </div>
                <div>
                  <label className="label">City</label>
                  <input name="address.city" value={form.address?.city || ''} onChange={handleChange} className="input" />
                </div>
                <div>
                  <label className="label">State</label>
                  <input name="address.state" value={form.address?.state || ''} onChange={handleChange} className="input" />
                </div>
                <div>
                  <label className="label">Pincode</label>
                  <input name="address.pincode" value={form.address?.pincode || ''} onChange={handleChange} className="input" />
                </div>
              </div>
            </div>

            <button type="submit" disabled={saving} className="btn-primary w-full py-3 flex items-center justify-center gap-2">
              {saving ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <FiSave size={16} />}
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        )}

        {tab === 'password' && (
          <form onSubmit={handlePasswordChange} className="card space-y-4 animate-fade-in">
            <h2 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2"><FiLock className="text-primary-600" /> Change Password</h2>
            {['currentPassword', 'newPassword', 'confirmPassword'].map(field => (
              <div key={field}>
                <label className="label">{field === 'currentPassword' ? 'Current Password' : field === 'newPassword' ? 'New Password' : 'Confirm New Password'}</label>
                <input
                  type="password"
                  value={passwordForm[field]}
                  onChange={(e) => setPasswordForm(f => ({ ...f, [field]: e.target.value }))}
                  className="input"
                  placeholder={field === 'currentPassword' ? 'Enter current password' : 'Min 6 characters'}
                  required
                />
              </div>
            ))}
            <button type="submit" disabled={changingPass} className="btn-primary w-full py-3 flex items-center justify-center gap-2">
              {changingPass ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <FiLock size={16} />}
              {changingPass ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
