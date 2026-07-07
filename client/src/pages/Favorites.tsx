import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import type { Favorite } from '../types';
import { PropertyCard } from '../components/PropertyCard';
import { Heart, Search, RefreshCw, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const Favorites: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchFavorites = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/api/favorites');
      setFavorites(res.data);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to fetch favorites.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user) {
      navigate('/login', { state: { from: '/favorites' } });
      return;
    }
    fetchFavorites();
  }, [user, navigate]);

  const handleFavoriteToggle = async (propertyId: string) => {
    try {
      await api.delete(`/api/favorites/${propertyId}`);
      // Remove instantly from local UI list
      setFavorites(prev => prev.filter(fav => fav.propertyId !== propertyId));
    } catch (err) {
      console.error('Failed to remove favorite:', err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pt-24 pb-12 flex justify-center items-center">
        <div className="flex flex-col items-center space-y-4">
          <RefreshCw className="w-10 h-10 text-primary-500 animate-spin" />
          <p className="text-slate-400 font-semibold text-sm">Loading saved listings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pt-20 pb-12 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-slate-800 dark:text-white tracking-tight flex items-center space-x-2.5">
            <Heart className="w-8 h-8 text-rose-500 fill-current animate-pulse" />
            <span>Saved Listings</span>
          </h1>
          <p className="text-slate-400 mt-1 text-sm font-medium">
            Manage the properties you've saved to your favorites.
          </p>
        </div>

        {/* Error message */}
        {error && (
          <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/40 text-red-600 dark:text-red-400 p-4 rounded-2xl text-sm mb-6 flex items-center space-x-2">
            <X className="w-5 h-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* List of Favorites */}
        {favorites.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center text-center py-20 px-4 bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/40 rounded-3xl shadow-sm"
          >
            <div className="p-4 bg-rose-50 dark:bg-rose-950/20 text-rose-500 rounded-full mb-5">
              <Heart className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-slate-800 dark:text-white">
              No saved properties yet
            </h3>
            <p className="text-slate-400 text-sm mt-2 max-w-sm">
              Start browsing listings and click the heart button to save them here for quick access later.
            </p>
            <Link
              to="/search"
              className="mt-6 inline-flex items-center space-x-2 bg-primary-600 hover:bg-primary-500 text-white font-semibold py-2.5 px-6 rounded-2xl shadow-md transition-all cursor-pointer"
            >
              <Search className="w-4 h-4" />
              <span>Browse Listings</span>
            </Link>
          </motion.div>
        ) : (
          <motion.div 
            layout
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            <AnimatePresence mode="popLayout">
              {favorites.map((fav) => {
                // Safely handle missing/deleted property details
                if (!fav.propertyDetails) return null;
                
                return (
                  <motion.div
                    layout
                    key={fav.id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.3 }}
                  >
                    <PropertyCard
                      property={fav.propertyDetails}
                      isFavorited={true}
                      onFavoriteToggle={handleFavoriteToggle}
                      showFavoriteButton={true}
                    />
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </motion.div>
        )}
      </div>
    </div>
  );
};
export default Favorites;
