import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import type { Property } from '../types';
import api from '../services/api';
import { X, AlertCircle, CheckCircle } from 'lucide-react';
import { motion } from 'framer-motion';

interface PropertyFormProps {
  property?: Property; // If provided, edit mode
  onClose: () => void;
  onSuccess: () => void;
}

const AMENITIES_OPTIONS = [
  'Wifi', 'Air Conditioning', 'Geyser / Water Heater', 'Gym', 'Swimming Pool',
  'Security Guard', 'Power Backup', 'Gas Pipeline', 'Elevator / Lift', 'Modular Kitchen',
  'Parking Space', 'Balcony', 'Washing Machine', 'Refrigerator', 'Water Supply 24/7'
];

export const PropertyForm: React.FC<PropertyFormProps> = ({ 
  property, 
  onClose, 
  onSuccess 
}) => {
  const isEditMode = !!property;
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Initialize form state
  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm({
    defaultValues: {
      title: property?.title || '',
      description: property?.description || '',
      rent: property?.rent || 0,
      deposit: property?.deposit || 0,
      address: property?.address || '',
      city: property?.city || '',
      state: property?.state || '',
      country: property?.country || 'India',
      pincode: property?.pincode || '',
      bedrooms: property?.bedrooms || 1,
      bathrooms: property?.bathrooms || 1,
      balcony: property?.balcony || 0,
      parking: property?.parking ?? false,
      furnished: property?.furnished || 'unfurnished',
      petFriendly: property?.petFriendly ?? false,
      availableFrom: property?.availableFrom || new Date().toISOString().split('T')[0],
      propertyType: property?.propertyType || 'apartment',
      status: property?.status || 'active',
      // Amenities list
      amenities: property?.amenities || [] as string[],
      // Image inputs
      img1: property?.images?.[0] || '',
      img2: property?.images?.[1] || '',
      img3: property?.images?.[2] || ''
    }
  });

  const selectedAmenities = watch('amenities');

  const toggleAmenity = (amenity: string) => {
    const current = [...selectedAmenities];
    const index = current.indexOf(amenity);
    if (index > -1) {
      current.splice(index, 1);
    } else {
      current.push(amenity);
    }
    setValue('amenities', current);
  };

  const onSubmit = async (data: any) => {
    setLoading(true);
    setError(null);

    // Collate image list
    const images: string[] = [];
    if (data.img1.trim()) images.push(data.img1.trim());
    if (data.img2.trim()) images.push(data.img2.trim());
    if (data.img3.trim()) images.push(data.img3.trim());

    const payload = {
      title: data.title,
      description: data.description,
      rent: Number(data.rent),
      deposit: Number(data.deposit),
      address: data.address,
      city: data.city,
      state: data.state,
      country: data.country,
      pincode: data.pincode,
      latitude: property?.latitude || 0.0,
      longitude: property?.longitude || 0.0,
      images,
      bedrooms: Number(data.bedrooms),
      bathrooms: Number(data.bathrooms),
      balcony: Number(data.balcony),
      parking: data.parking,
      furnished: data.furnished,
      petFriendly: data.petFriendly,
      availableFrom: data.availableFrom,
      propertyType: data.propertyType,
      amenities: data.amenities,
      status: data.status
    };

    try {
      if (isEditMode && property) {
        await api.put(`/api/properties/${property.id}`, payload);
      } else {
        await api.post('/api/properties', payload);
      }

      setSuccess(true);
      setTimeout(() => {
        onSuccess();
        onClose();
      }, 1500);
    } catch (err: any) {
      const msg = err.response?.data?.detail || "An error occurred while saving the listing. Please verify inputs.";
      setError(Array.isArray(msg) ? msg[0]?.msg : msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="relative bg-white dark:bg-slate-900 rounded-3xl w-full max-w-4xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden"
      >
        {/* Header */}
        <div className="flex justify-between items-center px-6 py-4.5 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h2 className="text-xl font-bold text-slate-800 dark:text-white">
              {isEditMode ? 'Edit Property Listing' : 'List New Property'}
            </h2>
            <p className="text-xs text-slate-400">Fill in the fields to present your rental property</p>
          </div>
          <button 
            onClick={onClose} 
            className="p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit(onSubmit)} className="p-6 overflow-y-auto max-h-[75vh] space-y-6">
          {success && (
            <div className="flex items-center space-x-2.5 p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 text-sm border border-emerald-100 dark:border-emerald-900/30">
              <CheckCircle className="w-5 h-5" />
              <span>Listing saved successfully! Reloading...</span>
            </div>
          )}

          {error && (
            <div className="flex items-center space-x-2.5 p-3.5 rounded-2xl bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 text-sm border border-red-100 dark:border-red-900/30">
              <AlertCircle className="w-5 h-5" />
              <span>{error}</span>
            </div>
          )}

          {/* Section 1: Basic Information */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-primary-600 dark:text-primary-400 uppercase tracking-widest">
              Basic Details
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                  Property Title
                </label>
                <input
                  type="text"
                  {...register("title", { required: "Title is required", minLength: { value: 3, message: "Title must be at least 3 characters" } })}
                  className="block w-full px-4 py-2.5 rounded-2xl bg-white/50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 text-sm outline-none dark:text-white"
                  placeholder="e.g. Spacious 2BHK with Balcony near IT Hub"
                />
                {errors.title && <p className="text-xs text-red-500 mt-1">{errors.title.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                  Property Type
                </label>
                <select
                  {...register("propertyType")}
                  className="block w-full px-4 py-2.5 rounded-2xl bg-white/50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 text-sm outline-none dark:text-white"
                >
                  <option value="apartment">Apartment</option>
                  <option value="house">Independent House</option>
                  <option value="villa">Villa</option>
                  <option value="studio">Studio</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                Description
              </label>
              <textarea
                rows={3}
                {...register("description", { required: "Description is required", minLength: { value: 10, message: "Description must be at least 10 characters" } })}
                className="block w-full px-4 py-2.5 rounded-2xl bg-white/50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 text-sm outline-none dark:text-white"
                placeholder="Describe furnishing details, utilities, locality, rent terms, etc..."
              />
              {errors.description && <p className="text-xs text-red-500 mt-1">{errors.description.message}</p>}
            </div>
          </div>

          {/* Section 2: Pricing & Availability */}
          <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800/60">
            <h3 className="text-xs font-bold text-primary-600 dark:text-primary-400 uppercase tracking-widest">
              Pricing & Schedule
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                  Monthly Rent (INR)
                </label>
                <input
                  type="number"
                  {...register("rent", { required: "Rent is required", min: { value: 1, message: "Rent must be greater than 0" } })}
                  className="block w-full px-4 py-2.5 rounded-2xl bg-white/50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 text-sm outline-none dark:text-white"
                  placeholder="25000"
                />
                {errors.rent && <p className="text-xs text-red-500 mt-1">{errors.rent.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                  Security Deposit (INR)
                </label>
                <input
                  type="number"
                  {...register("deposit", { required: "Deposit is required", min: { value: 0, message: "Deposit cannot be negative" } })}
                  className="block w-full px-4 py-2.5 rounded-2xl bg-white/50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 text-sm outline-none dark:text-white"
                  placeholder="100000"
                />
                {errors.deposit && <p className="text-xs text-red-500 mt-1">{errors.deposit.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                  Available From
                </label>
                <input
                  type="date"
                  {...register("availableFrom", { required: "Availability date is required" })}
                  className="block w-full px-4 py-2.5 rounded-2xl bg-white/50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 text-sm outline-none dark:text-white"
                />
                {errors.availableFrom && <p className="text-xs text-red-500 mt-1">{errors.availableFrom.message}</p>}
              </div>

              {isEditMode && (
                <div>
                  <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                    Listing Status
                  </label>
                  <select
                    {...register("status")}
                    className="block w-full px-4 py-2.5 rounded-2xl bg-white/50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 text-sm outline-none dark:text-white"
                  >
                    <option value="active">Active</option>
                    <option value="paused">Paused</option>
                    <option value="rented">Rented</option>
                  </select>
                </div>
              )}
            </div>
          </div>

          {/* Section 3: Specs & Location */}
          <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800/60">
            <h3 className="text-xs font-bold text-primary-600 dark:text-primary-400 uppercase tracking-widest">
              Specifications & Location
            </h3>
            
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                  Bedrooms
                </label>
                <input
                  type="number"
                  {...register("bedrooms", { required: true, min: 0 })}
                  className="block w-full px-4 py-2.5 rounded-2xl bg-white/50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 text-sm outline-none dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                  Bathrooms
                </label>
                <input
                  type="number"
                  {...register("bathrooms", { required: true, min: 0 })}
                  className="block w-full px-4 py-2.5 rounded-2xl bg-white/50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 text-sm outline-none dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                  Balconies
                </label>
                <input
                  type="number"
                  {...register("balcony", { required: true, min: 0 })}
                  className="block w-full px-4 py-2.5 rounded-2xl bg-white/50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 text-sm outline-none dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                  Furnishing
                </label>
                <select
                  {...register("furnished")}
                  className="block w-full px-4 py-2.5 rounded-2xl bg-white/50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 text-sm outline-none dark:text-white"
                >
                  <option value="unfurnished">Unfurnished</option>
                  <option value="semi-furnished">Semi-Furnished</option>
                  <option value="fully-furnished">Fully-Furnished</option>
                </select>
              </div>

              <div className="col-span-2 md:col-span-1 flex flex-row gap-4 md:flex-col md:gap-0 justify-around pt-4.5 md:pt-0">
                <label className="flex items-center space-x-2 text-sm text-slate-600 dark:text-slate-400 cursor-pointer">
                  <input type="checkbox" {...register("parking")} className="w-4 h-4 rounded text-primary-600" />
                  <span>Parking</span>
                </label>
                <label className="flex items-center space-x-2 text-sm text-slate-600 dark:text-slate-400 cursor-pointer md:mt-2">
                  <input type="checkbox" {...register("petFriendly")} className="w-4 h-4 rounded text-primary-600" />
                  <span>Pet Friendly</span>
                </label>
              </div>
            </div>

            {/* Address */}
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4 pt-2">
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                  Address
                </label>
                <input
                  type="text"
                  {...register("address", { required: "Address is required" })}
                  className="block w-full px-4 py-2.5 rounded-2xl bg-white/50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 text-sm outline-none dark:text-white"
                  placeholder="e.g. 12th Main, Indiranagar"
                />
                {errors.address && <p className="text-xs text-red-500 mt-1">{errors.address.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                  City
                </label>
                <input
                  type="text"
                  {...register("city", { required: "City is required" })}
                  className="block w-full px-4 py-2.5 rounded-2xl bg-white/50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 text-sm outline-none dark:text-white"
                  placeholder="Bangalore"
                />
                {errors.city && <p className="text-xs text-red-500 mt-1">{errors.city.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                  State
                </label>
                <input
                  type="text"
                  {...register("state", { required: "State is required" })}
                  className="block w-full px-4 py-2.5 rounded-2xl bg-white/50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 text-sm outline-none dark:text-white"
                  placeholder="Maharashtra"
                />
                {errors.state && <p className="text-xs text-red-500 mt-1">{errors.state.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                  Pincode
                </label>
                <input
                  type="text"
                  {...register("pincode", { required: "Pincode is required", minLength: { value: 6, message: "Pincode must be 6 digits" }, maxLength: { value: 6, message: "Pincode must be 6 digits" } })}
                  className="block w-full px-4 py-2.5 rounded-2xl bg-white/50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 text-sm outline-none dark:text-white"
                  placeholder="560038"
                />
                {errors.pincode && <p className="text-xs text-red-500 mt-1">{errors.pincode.message}</p>}
              </div>
            </div>
          </div>

          {/* Section 4: Amenities */}
          <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800/60">
            <h3 className="text-xs font-bold text-primary-600 dark:text-primary-400 uppercase tracking-widest">
              Amenities
            </h3>
            
            <div className="flex flex-wrap gap-2.5">
              {AMENITIES_OPTIONS.map((amenity) => {
                const isSelected = selectedAmenities.includes(amenity);
                return (
                  <button
                    key={amenity}
                    type="button"
                    onClick={() => toggleAmenity(amenity)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-primary-50 border-primary-500 text-primary-600 dark:bg-primary-950/20 dark:text-primary-400'
                        : 'bg-white/30 border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    {amenity}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section 5: Image URLs */}
          <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800/60">
            <div className="flex justify-between items-center">
              <h3 className="text-xs font-bold text-primary-600 dark:text-primary-400 uppercase tracking-widest">
                Property Images
              </h3>
              <span className="text-[10px] text-slate-400 italic">Enter image web link URLs</span>
            </div>
            
            <div className="space-y-3">
              <div>
                <label className="block text-[10px] font-semibold text-slate-400 uppercase mb-1">Cover Image URL</label>
                <input
                  type="url"
                  {...register("img1")}
                  className="block w-full px-4 py-2.5 rounded-2xl bg-white/50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 text-sm outline-none dark:text-white"
                  placeholder="https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=600"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-semibold text-slate-400 uppercase mb-1">Secondary Image URL</label>
                  <input
                    type="url"
                    {...register("img2")}
                    className="block w-full px-4 py-2.5 rounded-2xl bg-white/50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 text-sm outline-none dark:text-white"
                    placeholder="https://images.unsplash.com/photo-..."
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-slate-400 uppercase mb-1">Additional Image URL</label>
                  <input
                    type="url"
                    {...register("img3")}
                    className="block w-full px-4 py-2.5 rounded-2xl bg-white/50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 text-sm outline-none dark:text-white"
                    placeholder="https://images.unsplash.com/photo-..."
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Action Row */}
          <div className="flex items-center justify-end space-x-3 pt-6 border-t border-slate-100 dark:border-slate-800/60">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-2xl text-sm font-semibold text-slate-500 hover:text-slate-700 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2.5 rounded-2xl text-sm font-bold text-white bg-primary-600 hover:bg-primary-500 disabled:opacity-50 transition-all hover:scale-[1.01] cursor-pointer shadow-lg shadow-primary-500/10"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <span>{isEditMode ? 'Update Listing' : 'Publish Listing'}</span>
              )}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};
export default PropertyForm;
