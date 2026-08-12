import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { FiUser, FiMail, FiLock, FiPhone, FiEye, FiEyeOff, FiMapPin } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const roles = [
  { value: 'donor', label: 'Food Donor', emoji: '🍳', desc: 'I have surplus food to donate' },
  { value: 'ngo', label: 'NGO / Charity', emoji: '🏢', desc: 'We collect and distribute food' },
  { value: 'volunteer', label: 'Volunteer', emoji: '🚴', desc: 'I want to help with pickups' },
];

export default function Register() {
  const [searchParams] = useSearchParams();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    name: '', email: '', phone: '', password: '', confirmPassword: '',
    role: searchParams.get('role') || 'donor',
    address: { street: '', city: '', state: '', pincode: '' },
    ngoDetails: { ngoName: '', registrationNumber: '', description: '' },
  });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith('address.')) {
      setForm(f => ({ ...f, address: { ...f.address, [name.split('.')[1]]: value } }));
    } else if (name.startsWith('ngo.')) {
      setForm(f => ({ ...f, ngoDetails: { ...f.ngoDetails, [name.split('.')[1]]: value } }));
    } else {
      setForm(f => ({ ...f, [name]: value }));
    }
  };

  const validateStep1 = () => {
    if (!form.name || !form.email || !form.phone || !form.password) {
      toast.error('Please fill all required fields'); return false;
    }
    if (form.password.length < 6) { toast.error('Password must be at least 6 characters'); return false; }
    if (form.password !== form.confirmPassword) { toast.error('Passwords do not match'); return false; }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        name: form.name, email: form.email, phone: form.phone,
        password: form.password, role: form.role, address: form.address,
      };
      if (form.role === 'ngo') payload.ngoDetails = form.ngoDetails;
      const user = await register(payload);
      toast.success('Account created successfully! Welcome to FoodBridge 🎉');
      navigate(`/${user.role}/dashboard`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-emerald-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950 flex items-center justify-center p-4 py-12">
      <div className="w-full max-w-lg animate-slide-up">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-4">
            <span className="text-4xl">🍽️</span>
          </Link>
          <h1 className="font-display font-bold text-3xl text-gray-900 dark:text-white">Create your account</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Join FoodBridge and start making a difference</p>
        </div>

        {/* Step indicator */}
        <div className="flex items-center gap-2 mb-6 px-2">
          {[1, 2, 3].map((s) => (
            <React.Fragment key={s}>
              <div className={`flex items-center justify-center w-8 h-8 rounded-full text-sm font-bold transition-all ${step >= s ? 'bg-primary-600 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-500'}`}>{s}</div>
              {s < 3 && <div className={`flex-1 h-1 rounded transition-all ${step > s ? 'bg-primary-500' : 'bg-gray-200 dark:bg-gray-700'}`} />}
            </React.Fragment>
          ))}
        </div>
        <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mb-6 px-1">
          <span>Choose Role</span><span>Personal Info</span><span>Address</span>
        </div>

        <div className="card shadow-xl">
          <form onSubmit={handleSubmit}>
            {/* Step 1: Role selection */}
            {step === 1 && (
              <div className="space-y-4 animate-fade-in">
                <h2 className="font-display font-bold text-xl text-gray-900 dark:text-white mb-4">I want to join as...</h2>
                {roles.map((role) => (
                  <label key={role.value} className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all ${form.role === role.value ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20' : 'border-gray-200 dark:border-gray-700 hover:border-primary-300'}`}>
                    <input type="radio" name="role" value={role.value} checked={form.role === role.value} onChange={handleChange} className="sr-only" />
                    <span className="text-3xl">{role.emoji}</span>
                    <div>
                      <p className="font-semibold text-gray-900 dark:text-white">{role.label}</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">{role.desc}</p>
                    </div>
                    {form.role === role.value && <span className="ml-auto text-primary-600 dark:text-primary-400 text-xl">✓</span>}
                  </label>
                ))}
                <button type="button" onClick={() => setStep(2)} className="btn-primary w-full py-3 mt-2">Continue →</button>
              </div>
            )}

            {/* Step 2: Personal info */}
            {step === 2 && (
              <div className="space-y-4 animate-fade-in">
                <h2 className="font-display font-bold text-xl text-gray-900 dark:text-white mb-4">Personal Information</h2>
                <div>
                  <label className="label">Full Name *</label>
                  <div className="relative">
                    <FiUser className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input name="name" value={form.name} onChange={handleChange} className="input pl-10" placeholder="Your full name" required />
                  </div>
                </div>
                <div>
                  <label className="label">Email Address *</label>
                  <div className="relative">
                    <FiMail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input name="email" type="email" value={form.email} onChange={handleChange} className="input pl-10" placeholder="you@example.com" required />
                  </div>
                </div>
                <div>
                  <label className="label">Phone Number *</label>
                  <div className="relative">
                    <FiPhone className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input name="phone" value={form.phone} onChange={handleChange} className="input pl-10" placeholder="10-digit mobile number" required />
                  </div>
                </div>
                <div>
                  <label className="label">Password *</label>
                  <div className="relative">
                    <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input name="password" type={showPass ? 'text' : 'password'} value={form.password} onChange={handleChange} className="input pl-10 pr-10" placeholder="Min 6 characters" required />
                    <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                      {showPass ? <FiEyeOff size={18} /> : <FiEye size={18} />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="label">Confirm Password *</label>
                  <div className="relative">
                    <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input name="confirmPassword" type="password" value={form.confirmPassword} onChange={handleChange} className="input pl-10" placeholder="Repeat password" required />
                  </div>
                </div>
                <div className="flex gap-3 mt-2">
                  <button type="button" onClick={() => setStep(1)} className="btn-secondary flex-1 py-3">← Back</button>
                  <button type="button" onClick={() => validateStep1() && setStep(3)} className="btn-primary flex-1 py-3">Continue →</button>
                </div>
              </div>
            )}

            {/* Step 3: Address + NGO details */}
            {step === 3 && (
              <div className="space-y-4 animate-fade-in">
                <h2 className="font-display font-bold text-xl text-gray-900 dark:text-white mb-4">Address Details</h2>
                <div className="grid grid-cols-2 gap-3">
                  <div className="col-span-2">
                    <label className="label">Street Address</label>
                    <input name="address.street" value={form.address.street} onChange={handleChange} className="input" placeholder="Street / Area" />
                  </div>
                  <div>
                    <label className="label">City *</label>
                    <input name="address.city" value={form.address.city} onChange={handleChange} className="input" placeholder="City" required />
                  </div>
                  <div>
                    <label className="label">State</label>
                    <input name="address.state" value={form.address.state} onChange={handleChange} className="input" placeholder="State" />
                  </div>
                  <div>
                    <label className="label">Pincode</label>
                    <input name="address.pincode" value={form.address.pincode} onChange={handleChange} className="input" placeholder="Pincode" />
                  </div>
                </div>

                {form.role === 'ngo' && (
                  <div className="border-t border-gray-100 dark:border-gray-800 pt-4 space-y-3">
                    <h3 className="font-semibold text-gray-900 dark:text-white">NGO Details</h3>
                    <div>
                      <label className="label">NGO Name *</label>
                      <input name="ngo.ngoName" value={form.ngoDetails.ngoName} onChange={handleChange} className="input" placeholder="Official NGO name" required={form.role === 'ngo'} />
                    </div>
                    <div>
                      <label className="label">Registration Number *</label>
                      <input name="ngo.registrationNumber" value={form.ngoDetails.registrationNumber} onChange={handleChange} className="input" placeholder="Govt. registration number" required={form.role === 'ngo'} />
                    </div>
                    <div>
                      <label className="label">Description</label>
                      <textarea name="ngo.description" value={form.ngoDetails.description} onChange={handleChange} className="input" rows={3} placeholder="Brief description of your NGO's work" />
                    </div>
                    <p className="text-xs text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 px-3 py-2 rounded-lg">
                      ⚠️ NGO accounts require admin verification before full access is granted.
                    </p>
                  </div>
                )}

                <div className="flex gap-3 mt-2">
                  <button type="button" onClick={() => setStep(2)} className="btn-secondary flex-1 py-3">← Back</button>
                  <button type="submit" disabled={loading} className="btn-primary flex-1 py-3 flex items-center justify-center gap-2">
                    {loading ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Creating...</> : 'Create Account 🎉'}
                  </button>
                </div>
              </div>
            )}
          </form>

          <p className="text-center mt-6 text-sm text-gray-600 dark:text-gray-400">
            Already have an account?{' '}
            <Link to="/login" className="text-primary-600 dark:text-primary-400 font-semibold hover:underline">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
