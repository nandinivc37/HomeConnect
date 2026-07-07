import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import type { Property } from '../types';
import { PropertyCard } from '../components/PropertyCard';
import { PropertyForm } from '../components/PropertyForm';
import { 
  Plus, Home, ShieldAlert, 
  TrendingUp, RefreshCw, AlertCircle, Building, CircleCheck
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const LandlordDashboard: React.FC = () => {
  const { user } = useAuth();
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filter state
  const [filter, setFilter] = useState<'all' | 'active' | 'paused' | 'rented'>('all');

  // Modal forms
  const [showFormModal, setShowFormModal] = useState(false);
  const [editingProperty, setEditingProperty] = useState<Property | undefined>(undefined);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchProperties = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get('/api/properties/my-listings');
      setProperties(response.data);
    } catch (err: any) {
      setError("Failed to retrieve listings. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProperties();
  }, []);

  const handleEditClick = (property: Property) => {
    setEditingProperty(property);
    setShowFormModal(true);
  };

  const handleCreateClick = () => {
    setEditingProperty(undefined);
    setShowFormModal(true);
  };

  const handleDeleteConfirm = async () => {
    if (!deletingId) return;
    try {
      await api.delete(`/api/properties/${deletingId}`);
      setProperties(properties.filter(p => p.id !== deletingId));
      setDeletingId(null);
    } catch (err) {
      alert("Failed to delete listing. Please try again.");
    }
  };

  // Filter listings
  const filteredProperties = properties.filter(p => {
    if (filter === 'all') return true;
    return p.status === filter;
  });

  // Calculate statistics
  const totalListings = properties.length;
  const activeListings = properties.filter(p => p.status === 'active').length;
  const rentedListings = properties.filter(p => p.status === 'rented').length;
  const pausedListings = properties.filter(p => p.status === 'paused').length;
  const totalViews = properties.reduce((acc, curr) => acc + (curr.views || 0), 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Title Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-800 dark:text-white tracking-tight">
            Landlord Dashboard
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Publish listings, update availability, and track property views
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={fetchProperties}
            className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-white bg-white/50 dark:bg-slate-900/50 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            title="Refresh Data"
          >
            <RefreshCw className="w-5 h-5" />
          </button>
          
          <button
            onClick={handleCreateClick}
            className="flex items-center space-x-2 py-2.5 px-5 bg-primary-600 hover:bg-primary-500 text-white rounded-2xl text-sm font-bold shadow-lg shadow-primary-500/10 hover:scale-[1.01] transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Property</span>
          </button>
        </div>
      </div>

      {/* Account Verification Warning Banner */}
      {user && !user.isVerified && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-start space-x-3.5 p-4 rounded-3xl bg-amber-50 dark:bg-amber-950/20 border border-amber-200/50 dark:border-amber-900/30 text-amber-800 dark:text-amber-300"
        >
          <ShieldAlert className="w-6 h-6 shrink-0 mt-0.5 text-amber-600" />
          <div>
            <h4 className="font-bold text-sm">Account Verification Pending</h4>
            <p className="text-xs text-amber-700 dark:text-amber-400/90 mt-1 leading-relaxed">
              Your landlord profile has not yet been approved by our administrators. You can create listings, but they will stay in a <strong>Paused</strong> status and remain hidden from public search results until your profile is verified.
            </p>
          </div>
        </motion.div>
      )}

      {/* Statistics Panels */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {[
          { label: 'Total Listings', val: totalListings, icon: <Building className="w-5 h-5 text-indigo-500" /> },
          { label: 'Active Listings', val: activeListings, icon: <CircleCheck className="w-5 h-5 text-emerald-500" /> },
          { label: 'Rented Listings', val: rentedListings, icon: <Home className="w-5 h-5 text-blue-500" /> },
          { label: 'Paused Listings', val: pausedListings, icon: <AlertCircle className="w-5 h-5 text-amber-500" /> },
          { label: 'Listing Views', val: totalViews, icon: <TrendingUp className="w-5 h-5 text-purple-500" /> },
        ].map((stat, i) => (
          <div key={i} className="glass-card rounded-2xl p-5 border border-slate-200/50 dark:border-slate-800/40 flex items-center space-x-4">
            <div className="p-2.5 bg-slate-50 dark:bg-slate-900 rounded-xl">
              {stat.icon}
            </div>
            <div>
              <span className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">{stat.label}</span>
              <span className="text-xl font-black text-slate-800 dark:text-white">{stat.val}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Filter Row */}
      <div className="flex border-b border-slate-200 dark:border-slate-800">
        {(['all', 'active', 'paused', 'rented'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setFilter(t)}
            className={`py-3 px-4.5 text-sm font-semibold capitalize relative cursor-pointer ${
              filter === t 
                ? 'text-primary-600 dark:text-primary-400 border-b-2 border-primary-600 dark:border-primary-400' 
                : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Error Card */}
      {error && (
        <div className="p-4 rounded-2xl bg-red-50 dark:bg-red-950/20 text-red-600 text-sm border border-red-100 dark:border-red-900/30">
          {error}
        </div>
      )}

      {/* Listings Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div key={n} className="glass-card rounded-3xl h-[380px] animate-pulse bg-slate-100 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/40"></div>
          ))}
        </div>
      ) : filteredProperties.length === 0 ? (
        <div className="text-center py-16 glass-card rounded-3xl border border-slate-200/50 dark:border-slate-800/40 space-y-4">
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            {filter === 'all' 
              ? "You haven't listed any properties yet." 
              : `No properties found matching the status filter: ${filter}`}
          </p>
          {filter === 'all' && (
            <button
              onClick={handleCreateClick}
              className="py-2.5 px-5 bg-primary-600 hover:bg-primary-500 text-white rounded-xl text-sm font-bold shadow-md shadow-primary-500/10 cursor-pointer"
            >
              List Your First Property
            </button>
          )}
        </div>
      ) : (
        <motion.div 
          layout 
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {filteredProperties.map((property) => (
            <motion.div 
              key={property.id} 
              layout
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <PropertyCard 
                property={property} 
                onEdit={handleEditClick}
                onDelete={(id) => setDeletingId(id)}
                showActions={true}
              />
            </motion.div>
          ))}
        </motion.div>
      )}

      {/* Popups & Modals */}
      <AnimatePresence>
        {/* Form Modal */}
        {showFormModal && (
          <PropertyForm 
            property={editingProperty}
            onClose={() => {
              setShowFormModal(false);
              setEditingProperty(undefined);
            }}
            onSuccess={fetchProperties}
          />
        )}

        {/* Delete Confirmation Modal */}
        {deletingId && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-slate-900 rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 text-center space-y-4"
            >
              <div className="mx-auto w-12 h-12 rounded-full bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 flex items-center justify-center">
                <AlertCircle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-800 dark:text-white">Delete Listing?</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                  Are you sure you want to delete this property? This action is permanent and cannot be undone.
                </p>
              </div>
              <div className="flex items-center justify-center space-x-3 pt-2">
                <button
                  onClick={() => setDeletingId(null)}
                  className="flex-1 py-2 px-4 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl text-xs font-semibold text-slate-500 dark:text-slate-400 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDeleteConfirm}
                  className="flex-1 py-2 px-4 bg-red-600 hover:bg-red-500 rounded-xl text-xs font-semibold text-white cursor-pointer"
                >
                  Confirm Delete
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};
export default LandlordDashboard;
