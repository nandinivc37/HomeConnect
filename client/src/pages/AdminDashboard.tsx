import React, { useEffect, useState } from 'react';
import api from '../services/api';
import type { User, Property } from '../types';
import { 
  Users, 
  Home, 
  MessageSquare, 
  CheckCircle, 
  AlertTriangle, 
  Search, 
  Trash2, 
  ShieldAlert, 
  ShieldCheck, 
  Ban, 
  UserCheck, 
  RefreshCw, 
  TrendingUp,
  MapPin,
  Mail,
  Phone,
  Clock
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface AdminStats {
  totalUsers: number;
  totalLandlords: number;
  totalTenants: number;
  pendingLandlords: number;
  totalProperties: number;
  activeProperties: number;
  pausedProperties: number;
  rentedProperties: number;
  totalInquiries: number;
}

export const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);
  const [activeTab, setActiveTab] = useState<'stats' | 'users' | 'listings'>('stats');
  
  // Search & Filters
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState<'all' | 'landlord' | 'tenant'>('all');
  const [userStatusFilter, setUserStatusFilter] = useState<'all' | 'pending' | 'suspended'>('all');
  
  const [listingSearch, setListingSearch] = useState('');
  const [listingStatusFilter, setListingStatusFilter] = useState<'all' | 'active' | 'paused' | 'rented'>('all');

  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Fetch initial data
  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [statsRes, usersRes, propertiesRes] = await Promise.all([
        api.get('/api/admin/stats'),
        api.get('/api/admin/users'),
        api.get('/api/admin/properties')
      ]);
      setStats(statsRes.data);
      setUsers(usersRes.data);
      setProperties(propertiesRes.data);
    } catch (err: any) {
      console.error(err);
      setError("Failed to fetch administrative data. Make sure you are logged in as an Admin.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Landlord verification toggling
  const handleToggleVerification = async (userId: string, currentStatus: boolean) => {
    setActionLoading(`verify-${userId}`);
    try {
      const response = await api.put(`/api/admin/users/${userId}/verify`, null, {
        params: { isVerified: !currentStatus }
      });
      // Update local state
      setUsers(prev => prev.map(u => u.id === userId ? response.data : u));
      // Refresh stats
      const statsRes = await api.get('/api/admin/stats');
      setStats(statsRes.data);
    } catch (err) {
      console.error(err);
      alert("Failed to update landlord verification status");
    } finally {
      setActionLoading(null);
    }
  };

  // User suspension toggling
  const handleToggleSuspension = async (userId: string, currentStatus: boolean) => {
    if (confirm(`Are you sure you want to ${currentStatus ? 'unsuspend' : 'suspend'} this user account?`)) {
      setActionLoading(`suspend-${userId}`);
      try {
        const response = await api.put(`/api/admin/users/${userId}/suspend`, null, {
          params: { isSuspended: !currentStatus }
        });
        // Update local state
        setUsers(prev => prev.map(u => u.id === userId ? response.data : u));
        // Refresh stats
        const statsRes = await api.get('/api/admin/stats');
        setStats(statsRes.data);
      } catch (err: any) {
        console.error(err);
        alert(err.response?.data?.detail || "Failed to update suspension status");
      } finally {
        setActionLoading(null);
      }
    }
  };

  // Listing deletion
  const handleDeleteListing = async (propertyId: string) => {
    if (confirm("Are you sure you want to force-delete this property listing? This will also remove any related inquiries and favorites, and cannot be undone.")) {
      setActionLoading(`delete-${propertyId}`);
      try {
        await api.delete(`/api/admin/properties/${propertyId}`);
        setProperties(prev => prev.filter(p => p.id !== propertyId));
        // Refresh stats
        const statsRes = await api.get('/api/admin/stats');
        setStats(statsRes.data);
      } catch (err) {
        console.error(err);
        alert("Failed to delete the listing");
      } finally {
        setActionLoading(null);
      }
    }
  };

  // Filtering users
  const filteredUsers = users.filter(user => {
    const matchesSearch = 
      user.name.toLowerCase().includes(userSearch.toLowerCase()) ||
      user.email.toLowerCase().includes(userSearch.toLowerCase()) ||
      user.phone.toLowerCase().includes(userSearch.toLowerCase());
      
    const matchesRole = userRoleFilter === 'all' || user.role === userRoleFilter;
    
    let matchesStatus = true;
    if (userStatusFilter === 'pending') {
      matchesStatus = user.role === 'landlord' && !user.isVerified;
    } else if (userStatusFilter === 'suspended') {
      matchesStatus = user.isSuspended;
    }
    
    return matchesSearch && matchesRole && matchesStatus;
  });

  // Filtering listings
  const filteredListings = properties.filter(prop => {
    const matchesSearch = 
      prop.title.toLowerCase().includes(listingSearch.toLowerCase()) ||
      prop.city.toLowerCase().includes(listingSearch.toLowerCase()) ||
      prop.address.toLowerCase().includes(listingSearch.toLowerCase()) ||
      (prop.owner?.name || '').toLowerCase().includes(listingSearch.toLowerCase());
      
    const matchesStatus = listingStatusFilter === 'all' || prop.status === listingStatusFilter;
    
    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center space-y-3">
        <RefreshCw className="w-10 h-10 text-primary-500 animate-spin" />
        <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">Loading administrative workspace...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-md mx-auto py-20 px-4 text-center space-y-4">
        <AlertTriangle className="w-14 h-14 text-red-500 mx-auto" />
        <h3 className="text-xl font-bold text-slate-800 dark:text-white">Access Denied</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400">{error}</p>
        <button 
          onClick={fetchData} 
          className="inline-flex items-center space-x-2 px-4 py-2 bg-primary-600 hover:bg-primary-500 text-white rounded-2xl text-sm font-semibold transition-all cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Retry Loading</span>
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-100 dark:border-slate-800/40 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-primary-600 to-emerald-500">
            Admin Management Console
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Oversee platform metrics, approve landlord profiles, and moderate user listings
          </p>
        </div>
        <button 
          onClick={fetchData} 
          className="self-start md:self-auto flex items-center space-x-1.5 px-3 py-1.5 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 transition-all cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh Data</span>
        </button>
      </div>

      {/* Tabs Selector */}
      <div className="flex border-b border-slate-200 dark:border-slate-800">
        <button
          onClick={() => setActiveTab('stats')}
          className={`px-6 py-3.5 font-bold text-sm border-b-2 transition-all flex items-center space-x-2 cursor-pointer ${
            activeTab === 'stats' 
              ? 'border-primary-500 text-primary-600 dark:text-primary-400' 
              : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          <span>Platform Overview</span>
        </button>
        <button
          onClick={() => setActiveTab('users')}
          className={`px-6 py-3.5 font-bold text-sm border-b-2 transition-all flex items-center space-x-2 cursor-pointer ${
            activeTab === 'users' 
              ? 'border-primary-500 text-primary-600 dark:text-primary-400' 
              : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>User Directories ({users.length})</span>
        </button>
        <button
          onClick={() => setActiveTab('listings')}
          className={`px-6 py-3.5 font-bold text-sm border-b-2 transition-all flex items-center space-x-2 cursor-pointer ${
            activeTab === 'listings' 
              ? 'border-primary-500 text-primary-600 dark:text-primary-400' 
              : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
          }`}
        >
          <Home className="w-4 h-4" />
          <span>Manage Listings ({properties.length})</span>
        </button>
      </div>

      {/* Tab Panels */}
      <div className="min-h-[50vh]">
        <AnimatePresence mode="wait">
          {activeTab === 'stats' && stats && (
            <motion.div
              key="stats"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-8"
            >
              {/* Stats Counters Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                
                {/* Users Count */}
                <div className="glass-card rounded-3xl p-6 flex items-center space-x-4 border border-white/20">
                  <div className="p-3.5 bg-primary-50 dark:bg-primary-950/30 text-primary-600 dark:text-primary-400 rounded-2xl">
                    <Users className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Registrations</p>
                    <h3 className="text-3xl font-extrabold text-slate-800 dark:text-white mt-1">{stats.totalUsers}</h3>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {stats.totalTenants} tenants | {stats.totalLandlords} landlords
                    </p>
                  </div>
                </div>

                {/* Pending Landlord approvals */}
                <div className="glass-card rounded-3xl p-6 flex items-center space-x-4 border border-white/20">
                  <div className={`p-3.5 rounded-2xl ${
                    stats.pendingLandlords > 0 
                      ? 'bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400' 
                      : 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400'
                  }`}>
                    {stats.pendingLandlords > 0 ? <AlertTriangle className="w-6 h-6 animate-pulse" /> : <CheckCircle className="w-6 h-6" />}
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Pending Approvals</p>
                    <h3 className="text-3xl font-extrabold text-slate-800 dark:text-white mt-1">{stats.pendingLandlords}</h3>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {stats.pendingLandlords > 0 ? "Landlords waiting to be verified" : "All landlords approved"}
                    </p>
                  </div>
                </div>

                {/* Listings Count */}
                <div className="glass-card rounded-3xl p-6 flex items-center space-x-4 border border-white/20">
                  <div className="p-3.5 bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400 rounded-2xl">
                    <Home className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Listings</p>
                    <h3 className="text-3xl font-extrabold text-slate-800 dark:text-white mt-1">{stats.totalProperties}</h3>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {stats.activeProperties} active | {stats.pausedProperties} paused
                    </p>
                  </div>
                </div>

                {/* Messages Count */}
                <div className="glass-card rounded-3xl p-6 flex items-center space-x-4 border border-white/20">
                  <div className="p-3.5 bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400 rounded-2xl">
                    <MessageSquare className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Tenant Inquiries</p>
                    <h3 className="text-3xl font-extrabold text-slate-800 dark:text-white mt-1">{stats.totalInquiries}</h3>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      Inquiries exchanged on platform
                    </p>
                  </div>
                </div>

              </div>

              {/* Graphical Overview Section */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                
                {/* Users Role Breakdown Card */}
                <div className="glass-card rounded-3xl p-6 space-y-4">
                  <h4 className="text-lg font-bold text-slate-800 dark:text-white">Registration Ratio</h4>
                  <div className="space-y-3.5">
                    <div>
                      <div className="flex justify-between text-xs font-semibold text-slate-500 mb-1">
                        <span>Tenants</span>
                        <span>{stats.totalUsers > 0 ? Math.round((stats.totalTenants / stats.totalUsers) * 100) : 0}% ({stats.totalTenants})</span>
                      </div>
                      <div className="w-full h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-primary-500 rounded-full transition-all duration-500" 
                          style={{ width: `${stats.totalUsers > 0 ? (stats.totalTenants / stats.totalUsers) * 100 : 0}%` }}
                        ></div>
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-xs font-semibold text-slate-500 mb-1">
                        <span>Landlords</span>
                        <span>{stats.totalUsers > 0 ? Math.round((stats.totalLandlords / stats.totalUsers) * 100) : 0}% ({stats.totalLandlords})</span>
                      </div>
                      <div className="w-full h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-emerald-500 rounded-full transition-all duration-500" 
                          style={{ width: `${stats.totalUsers > 0 ? (stats.totalLandlords / stats.totalUsers) * 100 : 0}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Listings Breakdown Card */}
                <div className="glass-card rounded-3xl p-6 space-y-4">
                  <h4 className="text-lg font-bold text-slate-800 dark:text-white">Listing Statuses</h4>
                  <div className="space-y-3.5">
                    <div>
                      <div className="flex justify-between text-xs font-semibold text-slate-500 mb-1">
                        <span>Active Listings</span>
                        <span>{stats.totalProperties > 0 ? Math.round((stats.activeProperties / stats.totalProperties) * 100) : 0}% ({stats.activeProperties})</span>
                      </div>
                      <div className="w-full h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-blue-500 rounded-full transition-all duration-500" 
                          style={{ width: `${stats.totalProperties > 0 ? (stats.activeProperties / stats.totalProperties) * 100 : 0}%` }}
                        ></div>
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-xs font-semibold text-slate-500 mb-1">
                        <span>Paused & Draft Listings</span>
                        <span>{stats.totalProperties > 0 ? Math.round((stats.pausedProperties / stats.totalProperties) * 100) : 0}% ({stats.pausedProperties})</span>
                      </div>
                      <div className="w-full h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-amber-500 rounded-full transition-all duration-500" 
                          style={{ width: `${stats.totalProperties > 0 ? (stats.pausedProperties / stats.totalProperties) * 100 : 0}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                </div>

              </div>

            </motion.div>
          )}

          {activeTab === 'users' && (
            <motion.div
              key="users"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-6"
            >
              {/* Search & Filters */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="relative flex-grow max-w-md">
                  <Search className="absolute inset-y-0 left-0 pl-3.5 my-auto w-5 h-5 text-slate-400 pointer-events-none" />
                  <input
                    type="text"
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    placeholder="Search by name, email, or phone..."
                    className="block w-full pl-11 pr-4 py-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 text-sm outline-none transition-all dark:text-white shadow-sm"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <select
                    value={userRoleFilter}
                    onChange={(e) => setUserRoleFilter(e.target.value as any)}
                    className="px-3.5 py-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 outline-none focus:border-primary-500 shadow-sm cursor-pointer"
                  >
                    <option value="all">All Roles</option>
                    <option value="tenant">Tenants</option>
                    <option value="landlord">Landlords</option>
                  </select>

                  <select
                    value={userStatusFilter}
                    onChange={(e) => setUserStatusFilter(e.target.value as any)}
                    className="px-3.5 py-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 outline-none focus:border-primary-500 shadow-sm cursor-pointer"
                  >
                    <option value="all">All Statuses</option>
                    <option value="pending">Pending Verification</option>
                    <option value="suspended">Suspended Accounts</option>
                  </select>
                </div>
              </div>

              {/* Users List */}
              <div className="glass-card rounded-3xl overflow-hidden border border-slate-100 dark:border-slate-800/40">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-900/60 border-b border-slate-100 dark:border-slate-800/40">
                        <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-400">User Details</th>
                        <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-400">Role</th>
                        <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-400">Verification</th>
                        <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-400">Account Status</th>
                        <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-400 text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40">
                      {filteredUsers.length > 0 ? (
                        filteredUsers.map(u => (
                          <tr key={u.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/20 transition-all">
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center space-x-3">
                                <img
                                  src={u.profileImage || `https://api.dicebear.com/7.x/adventurer/svg?seed=${u.email}`}
                                  alt={u.name}
                                  className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200/60 dark:border-slate-800 object-cover shrink-0"
                                />
                                <div>
                                  <div className="text-sm font-bold text-slate-800 dark:text-white flex items-center space-x-1.5">
                                    <span>{u.name}</span>
                                    {u.role === 'admin' && (
                                      <span className="bg-slate-100 dark:bg-slate-800 text-slate-500 text-[10px] px-1.5 py-0.5 rounded font-mono font-normal">staff</span>
                                    )}
                                  </div>
                                  <div className="text-xs text-slate-400 space-y-0.5">
                                    <p className="flex items-center space-x-1"><Mail className="w-3 h-3 text-slate-400" /> <span>{u.email}</span></p>
                                    <p className="flex items-center space-x-1"><Phone className="w-3 h-3 text-slate-400" /> <span>{u.phone}</span></p>
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm capitalize font-semibold text-slate-600 dark:text-slate-300">
                              {u.role}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              {u.role === 'landlord' ? (
                                <span className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-bold ${
                                  u.isVerified 
                                    ? 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400' 
                                    : 'bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400'
                                }`}>
                                  {u.isVerified ? (
                                    <>
                                      <CheckCircle className="w-3.5 h-3.5" />
                                      <span>Verified</span>
                                    </>
                                  ) : (
                                    <>
                                      <Clock className="w-3.5 h-3.5" />
                                      <span>Pending</span>
                                    </>
                                  )}
                                </span>
                              ) : (
                                <span className="text-xs text-slate-400">Not Applicable</span>
                              )}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-bold ${
                                u.isSuspended 
                                  ? 'bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400' 
                                  : 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400'
                              }`}>
                                {u.isSuspended ? (
                                  <>
                                    <Ban className="w-3.5 h-3.5" />
                                    <span>Suspended</span>
                                  </>
                                ) : (
                                  <>
                                    <CheckCircle className="w-3.5 h-3.5" />
                                    <span>Active</span>
                                  </>
                                )}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                              <div className="flex items-center justify-center gap-2">
                                {/* Landlord Verification Controls */}
                                {u.role === 'landlord' && (
                                  <button
                                    onClick={() => handleToggleVerification(u.id, u.isVerified)}
                                    disabled={actionLoading === `verify-${u.id}`}
                                    title={u.isVerified ? "Revoke Verification" : "Approve & Verify landlord"}
                                    className={`p-2 rounded-xl border transition-all cursor-pointer ${
                                      u.isVerified
                                        ? 'border-amber-200 hover:bg-amber-50 text-amber-600 dark:border-amber-900/30 dark:hover:bg-amber-950/20'
                                        : 'border-emerald-200 hover:bg-emerald-50 text-emerald-600 dark:border-emerald-900/30 dark:hover:bg-emerald-950/20'
                                    }`}
                                  >
                                    {actionLoading === `verify-${u.id}` ? (
                                      <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
                                    ) : u.isVerified ? (
                                      <ShieldAlert className="w-4 h-4" />
                                    ) : (
                                      <ShieldCheck className="w-4 h-4" />
                                    )}
                                  </button>
                                )}

                                {/* User Suspension Controls */}
                                {u.role !== 'admin' && (
                                  <button
                                    onClick={() => handleToggleSuspension(u.id, u.isSuspended)}
                                    disabled={actionLoading === `suspend-${u.id}`}
                                    title={u.isSuspended ? "Unsuspend User Account" : "Suspend User Account"}
                                    className={`p-2 rounded-xl border transition-all cursor-pointer ${
                                      u.isSuspended
                                        ? 'border-emerald-200 hover:bg-emerald-50 text-emerald-600 dark:border-emerald-900/30 dark:hover:bg-emerald-950/20'
                                        : 'border-red-200 hover:bg-red-50 text-red-600 dark:border-red-900/30 dark:hover:bg-red-950/20'
                                    }`}
                                  >
                                    {actionLoading === `suspend-${u.id}` ? (
                                      <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
                                    ) : u.isSuspended ? (
                                      <UserCheck className="w-4 h-4" />
                                    ) : (
                                      <Ban className="w-4 h-4" />
                                    )}
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={5} className="px-6 py-12 text-center text-slate-500 dark:text-slate-400">
                            No registered users found matching the selected filters.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

            </motion.div>
          )}

          {activeTab === 'listings' && (
            <motion.div
              key="listings"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-6"
            >
              {/* Search & Filters */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="relative flex-grow max-w-md">
                  <Search className="absolute inset-y-0 left-0 pl-3.5 my-auto w-5 h-5 text-slate-400 pointer-events-none" />
                  <input
                    type="text"
                    value={listingSearch}
                    onChange={(e) => setListingSearch(e.target.value)}
                    placeholder="Search by title, location, or landlord..."
                    className="block w-full pl-11 pr-4 py-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 text-sm outline-none transition-all dark:text-white shadow-sm"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <select
                    value={listingStatusFilter}
                    onChange={(e) => setListingStatusFilter(e.target.value as any)}
                    className="px-3.5 py-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 outline-none focus:border-primary-500 shadow-sm cursor-pointer"
                  >
                    <option value="all">All Statuses</option>
                    <option value="active">Active Listings</option>
                    <option value="paused">Paused Listings</option>
                    <option value="rented">Rented Properties</option>
                  </select>
                </div>
              </div>

              {/* Listings Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredListings.length > 0 ? (
                  filteredListings.map(p => (
                    <div 
                      key={p.id}
                      className="glass-card rounded-3xl overflow-hidden flex flex-col border border-slate-100 dark:border-slate-800/40 group relative"
                    >
                      {/* Image Header */}
                      <div className="relative h-44 overflow-hidden bg-slate-100 dark:bg-slate-900">
                        <img
                          src={p.images[0] || 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=800&q=80'}
                          alt={p.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-all duration-500"
                        />
                        <div className="absolute top-3 right-3 flex space-x-1.5">
                          <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider ${
                            p.status === 'active' 
                              ? 'bg-emerald-500 text-white' 
                              : p.status === 'paused' 
                              ? 'bg-amber-500 text-white' 
                              : 'bg-blue-500 text-white'
                          }`}>
                            {p.status}
                          </span>
                        </div>
                      </div>

                      {/* Content */}
                      <div className="p-5 flex-grow flex flex-col justify-between space-y-4">
                        <div className="space-y-1.5">
                          <h4 className="font-bold text-slate-800 dark:text-white line-clamp-1 text-base">{p.title}</h4>
                          <p className="flex items-center space-x-1 text-xs text-slate-400">
                            <MapPin className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate">{p.address}, {p.city}</span>
                          </p>
                          <p className="text-sm font-extrabold text-primary-600 dark:text-primary-400">
                            ₹{p.rent.toLocaleString('en-IN')}/month
                          </p>
                        </div>

                        {/* Owner Info & Actions */}
                        <div className="border-t border-slate-100 dark:border-slate-800/40 pt-4 flex items-center justify-between">
                          <div className="min-w-0">
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Landlord</p>
                            <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 truncate">
                              {p.owner?.name || "Unknown Owner"}
                            </p>
                          </div>

                          {/* Delete Action button */}
                          <button
                            onClick={() => handleDeleteListing(p.id)}
                            disabled={actionLoading === `delete-${p.id}`}
                            title="Force Delete Listing"
                            className="p-2 bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-950/20 dark:text-red-400 dark:hover:bg-red-950/30 rounded-xl transition-all cursor-pointer shrink-0"
                          >
                            {actionLoading === `delete-${p.id}` ? (
                              <div className="w-4 h-4 border-2 border-red-600 dark:border-red-400 border-t-transparent rounded-full animate-spin"></div>
                            ) : (
                              <Trash2 className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="col-span-full py-16 text-center text-slate-500 dark:text-slate-400">
                    No properties listed matching the selected status or keywords.
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default AdminDashboard;
