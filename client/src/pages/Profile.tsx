import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { Phone, Mail, CheckCircle, AlertCircle, Award, KeyRound, Building, MapPin, IndianRupee } from 'lucide-react';
import { motion } from 'framer-motion';

export const Profile: React.FC = () => {
  const { user, updateUser } = useAuth();
  
  // Profile Form
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Password Form
  const [pwSuccess, setPwSuccess] = useState(false);
  const [pwError, setPwError] = useState<string | null>(null);
  const [pwLoading, setPwLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: {
      name: user?.name || '',
      phone: user?.phone || '',
      profileImage: user?.profileImage || '',
      bio: user?.bio || '',
      companyName: user?.companyName || '',
      preferredCity: user?.preferredCity || '',
      budget: user?.budget || undefined
    }
  });

  const { register: registerPassword, handleSubmit: handlePasswordSubmit, watch, reset: resetPasswordForm, formState: { errors: passwordErrors } } = useForm({
    defaultValues: {
      oldPassword: '',
      newPassword: '',
      confirmPassword: ''
    }
  });

  const newPasswordVal = watch('newPassword');

  const onProfileSubmit = async (data: any) => {
    setSuccess(false);
    setError(null);
    setLoading(true);

    try {
      // Cast budget to number if present
      const payload = {
        ...data,
        budget: data.budget ? parseFloat(data.budget) : null
      };
      
      const response = await api.put('/api/users/me', payload);
      updateUser(response.data);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: any) {
      const msg = err.response?.data?.detail || "Failed to update profile. Please try again.";
      setError(Array.isArray(msg) ? msg[0]?.msg : msg);
    } finally {
      setLoading(false);
    }
  };

  const onPasswordSubmit = async (data: any) => {
    setPwSuccess(false);
    setPwError(null);
    setPwLoading(true);

    if (data.newPassword !== data.confirmPassword) {
      setPwError("New passwords do not match");
      setPwLoading(false);
      return;
    }

    try {
      await api.put('/api/users/me/password', {
        oldPassword: data.oldPassword,
        newPassword: data.newPassword
      });
      setPwSuccess(true);
      resetPasswordForm();
      setTimeout(() => setPwSuccess(false), 5000);
    } catch (err: any) {
      const msg = err.response?.data?.detail || "Failed to change password. Make sure current password is correct.";
      setPwError(Array.isArray(msg) ? msg[0]?.msg : msg);
    } finally {
      setPwLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <p className="text-slate-500">Please log in to view this page.</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* Left Column: Summary Card */}
        <div className="col-span-1 space-y-6">
          <div className="glass-card rounded-3xl p-6 text-center space-y-4">
            <div className="relative inline-block">
              <img
                src={user.profileImage || `https://api.dicebear.com/7.x/adventurer/svg?seed=${user.email}`}
                alt={user.name}
                className="w-24 h-24 rounded-2xl mx-auto object-cover bg-primary-100 border-2 border-primary-500"
              />
              {user.isVerified && (
                <span className="absolute -bottom-2 -right-2 bg-emerald-500 text-white p-1.5 rounded-lg shadow-md" title="Verified Account">
                  <Award className="w-4 h-4" />
                </span>
              )}
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-800 dark:text-white truncate px-2">{user.name}</h2>
              <span className="inline-block mt-1.5 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 capitalize">
                {user.role}
              </span>
            </div>
            
            <div className="border-t border-slate-100 dark:border-slate-800 pt-4 text-left space-y-3">
              <div className="flex items-center space-x-2.5 text-sm text-slate-500 dark:text-slate-400">
                <Mail className="w-4 h-4 shrink-0 text-slate-400" />
                <span className="truncate">{user.email}</span>
              </div>
              <div className="flex items-center space-x-2.5 text-sm text-slate-500 dark:text-slate-400">
                <Phone className="w-4 h-4 shrink-0 text-slate-400" />
                <span>{user.phone}</span>
              </div>
              {user.companyName && (
                <div className="flex items-center space-x-2.5 text-sm text-slate-500 dark:text-slate-400">
                  <Building className="w-4 h-4 shrink-0 text-slate-400" />
                  <span className="truncate">{user.companyName}</span>
                </div>
              )}
              {user.preferredCity && (
                <div className="flex items-center space-x-2.5 text-sm text-slate-500 dark:text-slate-400">
                  <MapPin className="w-4 h-4 shrink-0 text-slate-400" />
                  <span>City: {user.preferredCity}</span>
                </div>
              )}
              {user.budget && (
                <div className="flex items-center space-x-2.5 text-sm text-slate-500 dark:text-slate-400">
                  <IndianRupee className="w-4 h-4 shrink-0 text-slate-400" />
                  <span>Budget: ₹{user.budget.toLocaleString('en-IN')}/mo</span>
                </div>
              )}
            </div>

            {user.bio && (
              <div className="border-t border-slate-100 dark:border-slate-800 pt-4 text-left">
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">About</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-4 italic">"{user.bio}"</p>
              </div>
            )}
 
            {user.role === 'landlord' && (
              <div className={`p-3.5 rounded-2xl text-xs text-left border ${
                user.isVerified 
                  ? 'bg-emerald-50 border-emerald-100 dark:bg-emerald-950/20 dark:border-emerald-900/30 text-emerald-700 dark:text-emerald-400' 
                  : 'bg-amber-50 border-amber-100 dark:bg-amber-950/20 dark:border-amber-900/30 text-amber-700 dark:text-amber-400'
              }`}>
                {user.isVerified ? (
                  <p className="font-semibold">✓ Your landlord account is verified. You can publish live listings.</p>
                ) : (
                  <p className="font-semibold">⌛ Your landlord account is pending admin approval. You can draft listings, but they will stay paused until approved.</p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Edit Profile & Password Form */}
        <div className="col-span-1 md:col-span-2 space-y-8">
          
          {/* Card 1: Edit Profile details */}
          <div className="glass-card rounded-3xl p-8 space-y-6">
            <div>
              <h2 className="text-2xl font-extrabold text-slate-800 dark:text-white">Edit Profile</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Update your general details and preferences</p>
            </div>

            <form onSubmit={handleSubmit(onProfileSubmit)} className="space-y-4">
              {success && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex items-center space-x-2.5 p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 text-sm border border-emerald-100 dark:border-emerald-900/30"
                >
                  <CheckCircle className="w-5 h-5 shrink-0" />
                  <span>Profile updated successfully!</span>
                </motion.div>
              )}

              {error && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex items-center space-x-2.5 p-3.5 rounded-2xl bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 text-sm border border-red-100 dark:border-red-900/30"
                >
                  <AlertCircle className="w-5 h-5 shrink-0" />
                  <span>{error}</span>
                </motion.div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                    Full Name
                  </label>
                  <input
                    type="text"
                    {...register("name", { required: "Name is required" })}
                    className="block w-full px-4 py-3 rounded-2xl bg-white/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 text-sm outline-none transition-all dark:text-white"
                    placeholder="Full Name"
                  />
                  {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name.message}</p>}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    {...register("phone", { required: "Phone is required" })}
                    className="block w-full px-4 py-3 rounded-2xl bg-white/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 text-sm outline-none transition-all dark:text-white"
                    placeholder="Phone Number"
                  />
                  {errors.phone && <p className="text-xs text-red-500 mt-1">{errors.phone.message}</p>}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                  Profile Picture URL
                </label>
                <input
                  type="url"
                  {...register("profileImage")}
                  className="block w-full px-4 py-3 rounded-2xl bg-white/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 text-sm outline-none transition-all dark:text-white"
                  placeholder="https://images.unsplash.com/photo-..."
                />
              </div>

              {/* Conditional Role-Based Fields */}
              {user.role === 'landlord' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                    Company / Agency Name
                  </label>
                  <input
                    type="text"
                    {...register("companyName")}
                    className="block w-full px-4 py-3 rounded-2xl bg-white/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 text-sm outline-none transition-all dark:text-white"
                    placeholder="e.g. Dream Homes Co."
                  />
                </div>
              )}

              {user.role === 'tenant' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                      Preferred Search City
                    </label>
                    <input
                      type="text"
                      {...register("preferredCity")}
                      className="block w-full px-4 py-3 rounded-2xl bg-white/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 text-sm outline-none transition-all dark:text-white"
                      placeholder="e.g. Pune, Mumbai"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                      Monthly Budget Limit (INR)
                    </label>
                    <input
                      type="number"
                      {...register("budget")}
                      className="block w-full px-4 py-3 rounded-2xl bg-white/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 text-sm outline-none transition-all dark:text-white"
                      placeholder="e.g. 25000"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                  Bio / About Me
                </label>
                <textarea
                  rows={3}
                  {...register("bio")}
                  className="block w-full px-4 py-3 rounded-2xl bg-white/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 text-sm outline-none transition-all dark:text-white resize-none"
                  placeholder="Share a brief overview about yourself..."
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex items-center justify-center space-x-2 py-3 px-4 border border-transparent rounded-2xl text-sm font-bold text-white bg-primary-600 hover:bg-primary-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 transition-all hover:scale-[1.01] cursor-pointer shadow-lg shadow-primary-500/10"
                >
                  {loading ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <span>Save Profile Changes</span>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Card 2: Security / Password Change */}
          <div className="glass-card rounded-3xl p-8 space-y-6">
            <div className="flex items-center space-x-2.5">
              <KeyRound className="w-6 h-6 text-primary-500 shrink-0" />
              <div>
                <h2 className="text-xl font-bold text-slate-800 dark:text-white">Security & Password</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Keep your account safe by changing your password periodically</p>
              </div>
            </div>

            <form onSubmit={handlePasswordSubmit(onPasswordSubmit)} className="space-y-4">
              {pwSuccess && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex items-center space-x-2.5 p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 text-sm border border-emerald-100 dark:border-emerald-900/30"
                >
                  <CheckCircle className="w-5 h-5 shrink-0" />
                  <span>Password changed successfully!</span>
                </motion.div>
              )}

              {pwError && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex items-center space-x-2.5 p-3.5 rounded-2xl bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 text-sm border border-red-100 dark:border-red-900/30"
                >
                  <AlertCircle className="w-5 h-5 shrink-0" />
                  <span>{pwError}</span>
                </motion.div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                  Current Password
                </label>
                <input
                  type="password"
                  {...registerPassword("oldPassword", { required: "Current password is required" })}
                  className="block w-full px-4 py-3 rounded-2xl bg-white/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 text-sm outline-none transition-all dark:text-white"
                  placeholder="••••••••"
                />
                {passwordErrors.oldPassword && <p className="text-xs text-red-500 mt-1">{passwordErrors.oldPassword.message}</p>}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                    New Password
                  </label>
                  <input
                    type="password"
                    {...registerPassword("newPassword", { 
                      required: "New password is required",
                      minLength: { value: 6, message: "Password must be at least 6 characters" }
                    })}
                    className="block w-full px-4 py-3 rounded-2xl bg-white/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 text-sm outline-none transition-all dark:text-white"
                    placeholder="••••••••"
                  />
                  {passwordErrors.newPassword && <p className="text-xs text-red-500 mt-1">{passwordErrors.newPassword.message}</p>}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    {...registerPassword("confirmPassword", { 
                      required: "Please confirm your new password",
                      validate: (val) => val === newPasswordVal || "New passwords do not match"
                    })}
                    className="block w-full px-4 py-3 rounded-2xl bg-white/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 text-sm outline-none transition-all dark:text-white"
                    placeholder="••••••••"
                  />
                  {passwordErrors.confirmPassword && <p className="text-xs text-red-500 mt-1">{passwordErrors.confirmPassword.message}</p>}
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={pwLoading}
                  className="w-full flex items-center justify-center space-x-2 py-3 px-4 border border-transparent rounded-2xl text-sm font-bold text-white bg-slate-800 hover:bg-slate-700 dark:bg-slate-200 dark:hover:bg-slate-300 dark:text-slate-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-500 disabled:opacity-50 transition-all hover:scale-[1.01] cursor-pointer shadow-lg"
                >
                  {pwLoading ? (
                    <div className="w-5 h-5 border-2 border-slate-900 dark:border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <span>Change Password</span>
                  )}
                </button>
              </div>
            </form>
          </div>

        </div>

      </div>
    </div>
  );
};

export default Profile;
