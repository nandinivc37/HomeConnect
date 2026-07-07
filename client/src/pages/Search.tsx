import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import type { Property } from '../types';
import { PropertyCard } from '../components/PropertyCard';
import { 
  Search as SearchIcon, MapPin, SlidersHorizontal, Filter, RefreshCw, X,
  Building, Sparkles, ChevronDown
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const Search: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  // Filter states (initialized from URL search parameters if present)
  const [cityInput, setCityInput] = useState(searchParams.get('city') || '');
  const [propertyType, setPropertyType] = useState(searchParams.get('propertyType') || '');
  const [furnished, setFurnished] = useState(searchParams.get('furnished') || '');
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [bedrooms, setBedrooms] = useState(searchParams.get('bedrooms') || '');
  const [bathrooms, setBathrooms] = useState(searchParams.get('bathrooms') || '');

  const [properties, setProperties] = useState<Property[]>([]);
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  // Fetch user favorites
  const fetchFavorites = useCallback(async () => {
    if (!user) return;
    try {
      const res = await api.get('/api/favorites');
      const ids = new Set<string>(res.data.map((fav: any) => fav.propertyId));
      setFavoriteIds(ids);
    } catch (err) {
      console.error('Error fetching favorites:', err);
    }
  }, [user]);

  // Fetch properties matching filters
  const fetchProperties = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params: Record<string, any> = { status: 'active' };
      const currentCity = searchParams.get('city');
      const currentType = searchParams.get('propertyType');
      const currentFurnished = searchParams.get('furnished');
      const currentMinPrice = searchParams.get('minPrice');
      const currentMaxPrice = searchParams.get('maxPrice');
      const currentBedrooms = searchParams.get('bedrooms');
      const currentBathrooms = searchParams.get('bathrooms');

      if (currentCity) params.city = currentCity;
      if (currentType) params.propertyType = currentType;
      if (currentFurnished) params.furnished = currentFurnished;
      if (currentMinPrice) params.minPrice = parseFloat(currentMinPrice);
      if (currentMaxPrice) params.maxPrice = parseFloat(currentMaxPrice);
      if (currentBedrooms) params.bedrooms = parseInt(currentBedrooms);
      if (currentBathrooms) params.bathrooms = parseInt(currentBathrooms);

      const res = await api.get('/api/properties', { params });
      setProperties(res.data);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to fetch properties');
    } finally {
      setLoading(false);
    }
  }, [searchParams]);

  // Sync state with URL params
  useEffect(() => {
    fetchProperties();
    fetchFavorites();
  }, [fetchProperties, fetchFavorites]);

  // Apply filters to URL search params
  const handleApplyFilters = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    
    const newParams: Record<string, string> = {};
    if (cityInput.trim()) newParams.city = cityInput.trim();
    if (propertyType) newParams.propertyType = propertyType;
    if (furnished) newParams.furnished = furnished;
    if (minPrice) newParams.minPrice = minPrice;
    if (maxPrice) newParams.maxPrice = maxPrice;
    if (bedrooms) newParams.bedrooms = bedrooms;
    if (bathrooms) newParams.bathrooms = bathrooms;

    setSearchParams(newParams);
    setShowMobileFilters(false);
  };

  // Reset all filters
  const handleResetFilters = () => {
    setCityInput('');
    setPropertyType('');
    setFurnished('');
    setMinPrice('');
    setMaxPrice('');
    setBedrooms('');
    setBathrooms('');
    setSearchParams({});
    setShowMobileFilters(false);
  };

  // Handle favorite button toggle
  const handleFavoriteToggle = async (propertyId: string) => {
    if (!user) {
      navigate('/login', { state: { from: '/search' } });
      return;
    }

    try {
      if (favoriteIds.has(propertyId)) {
        await api.delete(`/api/favorites/${propertyId}`);
        setFavoriteIds(prev => {
          const next = new Set(prev);
          next.delete(propertyId);
          return next;
        });
      } else {
        await api.post(`/api/favorites/${propertyId}`);
        setFavoriteIds(prev => {
          const next = new Set(prev);
          next.add(propertyId);
          return next;
        });
      }
    } catch (err) {
      console.error('Failed to toggle favorite:', err);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pt-20 pb-12 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-800 dark:text-white tracking-tight">
              Discover Rental Properties
            </h1>
            <p className="text-slate-400 mt-1 text-sm font-medium">
              Find verified listings matching your preferences in top cities.
            </p>
          </div>
          
          {/* Mobile Filter Trigger */}
          <button
            onClick={() => setShowMobileFilters(true)}
            className="md:hidden flex items-center space-x-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 px-4 py-2.5 rounded-2xl shadow-sm text-slate-600 dark:text-slate-200 text-sm font-semibold transition-all hover:bg-slate-50 cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4 text-primary-500" />
            <span>Filters</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          
          {/* Filters Sidebar - Desktop */}
          <aside className="hidden lg:block lg:col-span-1">
            <div className="sticky top-24 glass-card bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/50 dark:border-slate-800/60 shadow-lg shadow-slate-100/50 dark:shadow-none">
              <div className="flex justify-between items-center pb-4 border-b border-slate-100 dark:border-slate-800/60 mb-6">
                <span className="font-bold text-slate-800 dark:text-white flex items-center space-x-2">
                  <Filter className="w-4.5 h-4.5 text-primary-500" />
                  <span>Search Filters</span>
                </span>
                <button
                  onClick={handleResetFilters}
                  className="text-xs text-slate-400 hover:text-primary-600 dark:hover:text-primary-400 font-semibold flex items-center space-x-1 transition-colors cursor-pointer"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>Reset All</span>
                </button>
              </div>

              <form onSubmit={handleApplyFilters} className="space-y-5">
                {/* City Search */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider">
                    City Location
                  </label>
                  <div className="relative">
                    <MapPin className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      placeholder="e.g. Pune, Mumbai"
                      value={cityInput}
                      onChange={e => setCityInput(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl py-3 pl-10 pr-4 text-sm text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:border-primary-500 transition-colors"
                    />
                  </div>
                </div>

                {/* Property Type */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider">
                    Property Type
                  </label>
                  <div className="relative">
                    <Building className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
                    <select
                      value={propertyType}
                      onChange={e => setPropertyType(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl py-3 pl-10 pr-4 text-sm text-slate-800 dark:text-white appearance-none focus:outline-none focus:border-primary-500 transition-colors cursor-pointer"
                    >
                      <option value="">Any Type</option>
                      <option value="apartment">Apartment</option>
                      <option value="house">House</option>
                      <option value="villa">Villa</option>
                      <option value="studio">Studio</option>
                    </select>
                    <ChevronDown className="absolute right-3 top-3.5 w-4 h-4 text-slate-400 pointer-events-none" />
                  </div>
                </div>

                {/* Furnished Status */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider">
                    Furnishing Status
                  </label>
                  <div className="relative">
                    <Sparkles className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
                    <select
                      value={furnished}
                      onChange={e => setFurnished(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl py-3 pl-10 pr-4 text-sm text-slate-800 dark:text-white appearance-none focus:outline-none focus:border-primary-500 transition-colors cursor-pointer"
                    >
                      <option value="">Any Furnishing</option>
                      <option value="unfurnished">Unfurnished</option>
                      <option value="semi-furnished">Semi-Furnished</option>
                      <option value="fully-furnished">Fully-Furnished</option>
                    </select>
                    <ChevronDown className="absolute right-3 top-3.5 w-4 h-4 text-slate-400 pointer-events-none" />
                  </div>
                </div>

                {/* Price Range */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider">
                    Monthly Rent (INR)
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="number"
                      placeholder="Min"
                      value={minPrice}
                      onChange={e => setMinPrice(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 text-xs text-slate-800 dark:text-white focus:outline-none focus:border-primary-500 transition-colors"
                    />
                    <input
                      type="number"
                      placeholder="Max"
                      value={maxPrice}
                      onChange={e => setMaxPrice(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 text-xs text-slate-800 dark:text-white focus:outline-none focus:border-primary-500 transition-colors"
                    />
                  </div>
                </div>

                {/* Rooms Specs */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider">
                      Bedrooms
                    </label>
                    <select
                      value={bedrooms}
                      onChange={e => setBedrooms(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2 text-xs text-slate-800 dark:text-white focus:outline-none focus:border-primary-500 cursor-pointer"
                    >
                      <option value="">Any</option>
                      <option value="1">1 BHK</option>
                      <option value="2">2 BHK</option>
                      <option value="3">3 BHK</option>
                      <option value="4">4+ BHK</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider">
                      Bathrooms
                    </label>
                    <select
                      value={bathrooms}
                      onChange={e => setBathrooms(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2 text-xs text-slate-800 dark:text-white focus:outline-none focus:border-primary-500 cursor-pointer"
                    >
                      <option value="">Any</option>
                      <option value="1">1</option>
                      <option value="2">2</option>
                      <option value="3">3+</option>
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full bg-primary-600 hover:bg-primary-500 text-white font-semibold py-3 px-4 rounded-2xl shadow-md shadow-primary-500/20 hover:shadow-lg transition-all flex items-center justify-center space-x-2 cursor-pointer mt-4"
                >
                  <SearchIcon className="w-4 h-4" />
                  <span>Apply Search</span>
                </button>
              </form>
            </div>
          </aside>

          {/* Results Section */}
          <main className="lg:col-span-3">
            
            {/* Active Filters display */}
            {searchParams.toString() && (
              <div className="flex flex-wrap items-center gap-2 mb-6">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider mr-2">
                  Active Filters:
                </span>
                {Array.from(searchParams.entries()).map(([key, val]) => (
                  <span
                    key={key}
                    className="flex items-center space-x-1 text-xs py-1 px-3.5 rounded-full bg-primary-50 text-primary-700 dark:bg-primary-950/20 dark:text-primary-300 font-semibold border border-primary-100 dark:border-primary-900/30"
                  >
                    <span className="capitalize">{key}: {val}</span>
                  </span>
                ))}
                <button
                  onClick={handleResetFilters}
                  className="text-xs text-red-500 hover:text-red-600 font-semibold ml-2 underline underline-offset-4 cursor-pointer"
                >
                  Clear all
                </button>
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/40 text-red-600 dark:text-red-400 p-4 rounded-2xl text-sm mb-6 flex items-center space-x-2">
                <X className="w-5 h-5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Properties List */}
            {loading ? (
              // Skeleton Loader Grid
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className="animate-pulse glass-card bg-white dark:bg-slate-900 rounded-3xl overflow-hidden border border-slate-200/50 dark:border-slate-800/40 h-[430px] flex flex-col space-y-4">
                    <div className="aspect-[4/3] w-full bg-slate-200 dark:bg-slate-800"></div>
                    <div className="p-5 flex-grow flex flex-col justify-between space-y-4">
                      <div className="space-y-3">
                        <div className="h-5 w-3/4 bg-slate-200 dark:bg-slate-800 rounded-md"></div>
                        <div className="h-3.5 w-1/2 bg-slate-200 dark:bg-slate-800 rounded-md"></div>
                        <div className="h-3 w-5/6 bg-slate-200 dark:bg-slate-800 rounded-md"></div>
                      </div>
                      <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-100 dark:border-slate-800/60">
                        <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded-md"></div>
                        <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded-md"></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : properties.length === 0 ? (
              // Empty State
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col items-center justify-center text-center py-16 px-4 bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/40 rounded-3xl shadow-sm"
              >
                <div className="p-4 bg-primary-50 dark:bg-primary-950/20 text-primary-500 rounded-full mb-5">
                  <SearchIcon className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold text-slate-800 dark:text-white">
                  No listings found
                </h3>
                <p className="text-slate-400 text-sm mt-2 max-w-sm">
                  We couldn't find any properties matching your current filters. Try expanding your search query or reset your filters.
                </p>
                <button
                  onClick={handleResetFilters}
                  className="mt-6 px-6 py-2.5 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-sm transition-all cursor-pointer"
                >
                  Reset Search Filters
                </button>
              </motion.div>
            ) : (
              // Active Listings Grid
              <motion.div 
                layout
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
              >
                <AnimatePresence mode="popLayout">
                  {properties.map((property) => (
                    <motion.div
                      layout
                      key={property.id}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.3 }}
                    >
                      <PropertyCard
                        property={property}
                        isFavorited={favoriteIds.has(property.id)}
                        onFavoriteToggle={handleFavoriteToggle}
                        showFavoriteButton={true}
                      />
                    </motion.div>
                  ))}
                </AnimatePresence>
              </motion.div>
            )}
          </main>
        </div>
      </div>

      {/* Mobile Filters Drawer Overlay */}
      <AnimatePresence>
        {showMobileFilters && (
          <div className="fixed inset-0 z-50 md:hidden flex justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.4 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowMobileFilters(false)}
              className="fixed inset-0 bg-black"
            />
            
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="relative w-80 max-w-md h-full bg-white dark:bg-slate-900 shadow-2xl p-6 overflow-y-auto flex flex-col justify-between border-l border-slate-200 dark:border-slate-800"
            >
              <div>
                <div className="flex justify-between items-center pb-4 border-b border-slate-100 dark:border-slate-800 mb-6">
                  <span className="font-bold text-slate-800 dark:text-white flex items-center space-x-2">
                    <Filter className="w-4.5 h-4.5 text-primary-500" />
                    <span>Search Filters</span>
                  </span>
                  <button
                    onClick={() => setShowMobileFilters(false)}
                    className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <form onSubmit={handleApplyFilters} className="space-y-5">
                  {/* Mobile City */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider">
                      City Location
                    </label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-3.5 w-4 h-4 text-slate-400" />
                      <input
                        type="text"
                        placeholder="e.g. Pune, Mumbai"
                        value={cityInput}
                        onChange={e => setCityInput(e.target.value)}
                        className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl py-3 pl-10 pr-4 text-sm text-slate-800 dark:text-white focus:outline-none focus:border-primary-500"
                      />
                    </div>
                  </div>

                  {/* Mobile Type */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider">
                      Property Type
                    </label>
                    <select
                      value={propertyType}
                      onChange={e => setPropertyType(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl py-3 px-3 text-sm text-slate-800 dark:text-white focus:outline-none focus:border-primary-500"
                    >
                      <option value="">Any Type</option>
                      <option value="apartment">Apartment</option>
                      <option value="house">House</option>
                      <option value="villa">Villa</option>
                      <option value="studio">Studio</option>
                    </select>
                  </div>

                  {/* Mobile Furnishing */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider">
                      Furnishing Status
                    </label>
                    <select
                      value={furnished}
                      onChange={e => setFurnished(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl py-3 px-3 text-sm text-slate-800 dark:text-white focus:outline-none focus:border-primary-500"
                    >
                      <option value="">Any Furnishing</option>
                      <option value="unfurnished">Unfurnished</option>
                      <option value="semi-furnished">Semi-Furnished</option>
                      <option value="fully-furnished">Fully-Furnished</option>
                    </select>
                  </div>

                  {/* Mobile Rent */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider">
                      Rent Range (INR)
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="number"
                        placeholder="Min"
                        value={minPrice}
                        onChange={e => setMinPrice(e.target.value)}
                        className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 text-xs text-slate-800 dark:text-white focus:outline-none focus:border-primary-500"
                      />
                      <input
                        type="number"
                        placeholder="Max"
                        value={maxPrice}
                        onChange={e => setMaxPrice(e.target.value)}
                        className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 text-xs text-slate-800 dark:text-white focus:outline-none focus:border-primary-500"
                      />
                    </div>
                  </div>

                  {/* Rooms */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider">
                        Bedrooms
                      </label>
                      <select
                        value={bedrooms}
                        onChange={e => setBedrooms(e.target.value)}
                        className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2 text-xs text-slate-800 dark:text-white focus:outline-none focus:border-primary-500"
                      >
                        <option value="">Any</option>
                        <option value="1">1 BHK</option>
                        <option value="2">2 BHK</option>
                        <option value="3">3 BHK</option>
                        <option value="4">4+ BHK</option>
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider">
                        Bathrooms
                      </label>
                      <select
                        value={bathrooms}
                        onChange={e => setBathrooms(e.target.value)}
                        className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2 text-xs text-slate-800 dark:text-white focus:outline-none focus:border-primary-500"
                      >
                        <option value="">Any</option>
                        <option value="1">1</option>
                        <option value="2">2</option>
                        <option value="3">3+</option>
                      </select>
                    </div>
                  </div>
                </form>
              </div>

              <div className="pt-6 border-t border-slate-100 dark:border-slate-800 mt-6 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="w-full py-3 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold hover:bg-slate-200 transition-all cursor-pointer"
                >
                  Reset
                </button>
                <button
                  type="button"
                  onClick={() => handleApplyFilters()}
                  className="w-full py-3 rounded-2xl bg-primary-600 text-white text-xs font-semibold hover:bg-primary-500 transition-all cursor-pointer"
                >
                  Apply Filters
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
export default Search;
