import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import type { Property } from '../types';
import { 
  MapPin, Bed, Bath, Car, PawPrint, Eye, Calendar, Heart, Check,
  Mail, Phone, User as UserIcon, Send, ShieldAlert, ArrowLeft, Building2, Map, RefreshCw
} from 'lucide-react';

export const PropertyDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [property, setProperty] = useState<Property | null>(null);
  const [isFavorited, setIsFavorited] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Image gallery state
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  // Inquiry form state
  const [message, setMessage] = useState('');
  const [sendingInquiry, setSendingInquiry] = useState(false);
  const [inquirySuccess, setInquirySuccess] = useState('');
  const [inquiryError, setInquiryError] = useState('');

  useEffect(() => {
    const fetchPropertyDetails = async () => {
      if (!id) return;
      setLoading(true);
      setError('');
      try {
        const res = await api.get(`/api/properties/${id}`);
        setProperty(res.data);
        
        // If user is logged in, check if this property is in their favorites list
        if (user) {
          const favRes = await api.get('/api/favorites');
          const isFav = favRes.data.some((fav: any) => fav.propertyId === id);
          setIsFavorited(isFav);
        }
      } catch (err: any) {
        setError(err.response?.data?.detail || 'Listing not found or failed to load details.');
      } finally {
        setLoading(false);
      }
    };

    fetchPropertyDetails();
  }, [id, user]);

  const handleFavoriteToggle = async () => {
    if (!user) {
      navigate('/login', { state: { from: `/properties/${id}` } });
      return;
    }
    if (!property) return;

    try {
      if (isFavorited) {
        await api.delete(`/api/favorites/${property.id}`);
        setIsFavorited(false);
      } else {
        await api.post(`/api/favorites/${property.id}`);
        setIsFavorited(true);
      }
    } catch (err) {
      console.error('Failed to toggle favorite:', err);
    }
  };

  const handleSendInquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      navigate('/login', { state: { from: `/properties/${id}` } });
      return;
    }
    if (!property || !message.trim()) return;

    setSendingInquiry(true);
    setInquirySuccess('');
    setInquiryError('');

    try {
      await api.post('/api/contacts', {
        propertyId: property.id,
        message: message.trim()
      });
      setInquirySuccess('Inquiry sent successfully! The landlord has been notified.');
      setMessage('');
    } catch (err: any) {
      setInquiryError(err.response?.data?.detail || 'Failed to send inquiry.');
    } finally {
      setSendingInquiry(false);
    }
  };

  // Format currency to INR
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(price);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pt-24 pb-12 flex justify-center items-center">
        <div className="flex flex-col items-center space-y-4">
          <RefreshCw className="w-10 h-10 text-primary-500 animate-spin" />
          <p className="text-slate-400 font-semibold text-sm">Loading listing details...</p>
        </div>
      </div>
    );
  }

  if (error || !property) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pt-24 pb-12 flex items-center justify-center">
        <div className="max-w-md w-full mx-auto px-6 text-center">
          <div className="p-4 bg-red-50 dark:bg-red-950/20 text-red-500 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-6">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Error Loading Property</h2>
          <p className="text-slate-400 text-sm mt-2">{error || 'The property listing could not be found.'}</p>
          <Link
            to="/search"
            className="mt-6 inline-flex items-center space-x-2 bg-primary-600 hover:bg-primary-500 text-white font-semibold py-2.5 px-6 rounded-2xl shadow-md transition-all cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Search</span>
          </Link>
        </div>
      </div>
    );
  }

  // Fallback cover image
  const images = property.images && property.images.length > 0 
    ? property.images 
    : ['https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=1200&auto=format&fit=crop&q=80'];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pt-20 pb-12 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Navigation back */}
        <Link
          to="/search"
          className="inline-flex items-center space-x-2 text-slate-400 hover:text-primary-600 dark:hover:text-primary-400 font-semibold text-sm mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Search Results</span>
        </Link>

        {/* Layout Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Details Area */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Image Gallery */}
            <div className="glass-card bg-white dark:bg-slate-900 rounded-[32px] overflow-hidden border border-slate-200/50 dark:border-slate-800/50 shadow-md">
              <div className="relative aspect-[16/9] w-full bg-slate-100 dark:bg-slate-950 overflow-hidden">
                <img
                  src={images[activeImageIndex]}
                  alt={`${property.title} - Preview`}
                  className="w-full h-full object-cover"
                />
                
                {/* Heart Button overlay */}
                <button
                  onClick={handleFavoriteToggle}
                  className={`absolute top-6 right-6 p-3 rounded-2xl backdrop-blur-md shadow-lg transition-all duration-300 border cursor-pointer ${
                    isFavorited
                      ? 'bg-rose-500 border-rose-600 text-white hover:bg-rose-600'
                      : 'bg-white/90 dark:bg-slate-900/90 border-slate-200/50 dark:border-slate-800/50 text-slate-600 dark:text-slate-300 hover:text-rose-500'
                  }`}
                >
                  <Heart className={`w-5 h-5 ${isFavorited ? 'fill-current' : ''}`} />
                </button>

                <div className="absolute top-6 left-6">
                  <span className="px-3.5 py-1.5 text-xs font-bold text-white bg-slate-950/70 backdrop-blur-md rounded-xl capitalize tracking-wide">
                    {property.propertyType}
                  </span>
                </div>
              </div>

              {/* Thumbnails */}
              {images.length > 1 && (
                <div className="p-4 bg-slate-50 dark:bg-slate-900/60 border-t border-slate-100 dark:border-slate-800/60 flex items-center space-x-3 overflow-x-auto">
                  {images.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveImageIndex(idx)}
                      className={`relative w-20 aspect-[4/3] rounded-xl overflow-hidden shrink-0 border-2 cursor-pointer transition-all ${
                        activeImageIndex === idx ? 'border-primary-500 scale-95 shadow-sm' : 'border-transparent hover:border-slate-300'
                      }`}
                    >
                      <img src={img} alt="thumbnail" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Property Core Description */}
            <div className="glass-card bg-white dark:bg-slate-900 rounded-[32px] p-6 md:p-8 border border-slate-200/50 dark:border-slate-800/50 shadow-md space-y-6">
              
              <div className="space-y-4">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <h1 className="text-2xl md:text-3xl font-extrabold text-slate-800 dark:text-white leading-tight">
                    {property.title}
                  </h1>
                  
                  {/* Views */}
                  <div className="flex items-center space-x-1.5 text-slate-400 text-xs font-medium">
                    <Eye className="w-4 h-4" />
                    <span>{property.views || 0} visits</span>
                  </div>
                </div>

                <div className="flex items-center text-slate-400 text-sm font-medium space-x-2">
                  <MapPin className="w-4 h-4 text-primary-500 shrink-0" />
                  <span>{property.address}, {property.city}, {property.state}, {property.pincode}</span>
                </div>
              </div>

              {/* Pricing Blocks */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-5 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-100 dark:border-slate-800/60">
                <div>
                  <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Monthly Rent</span>
                  <span className="text-xl font-extrabold text-primary-600 dark:text-primary-400 mt-1 block">
                    {formatPrice(property.rent)}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Security Deposit</span>
                  <span className="text-xl font-extrabold text-slate-700 dark:text-slate-300 mt-1 block">
                    {formatPrice(property.deposit)}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Furnished Status</span>
                  <span className="text-sm font-bold text-slate-600 dark:text-slate-400 mt-1.5 block capitalize">
                    {property.furnished.replace('-', ' ')}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Available From</span>
                  <span className="text-sm font-bold text-slate-600 dark:text-slate-400 mt-1.5 block flex items-center space-x-1">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    <span>{property.availableFrom}</span>
                  </span>
                </div>
              </div>

              {/* Core Features Grid */}
              <div className="space-y-3">
                <h3 className="font-bold text-slate-800 dark:text-white text-base">Key Details</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="flex items-center space-x-3 p-3.5 bg-slate-50 dark:bg-slate-950/40 rounded-xl border border-slate-100 dark:border-slate-800/40 text-sm text-slate-600 dark:text-slate-300">
                    <Bed className="w-5 h-5 text-slate-400 shrink-0" />
                    <span>{property.bedrooms} Bedrooms</span>
                  </div>
                  <div className="flex items-center space-x-3 p-3.5 bg-slate-50 dark:bg-slate-950/40 rounded-xl border border-slate-100 dark:border-slate-800/40 text-sm text-slate-600 dark:text-slate-300">
                    <Bath className="w-5 h-5 text-slate-400 shrink-0" />
                    <span>{property.bathrooms} Bathrooms</span>
                  </div>
                  <div className="flex items-center space-x-3 p-3.5 bg-slate-50 dark:bg-slate-950/40 rounded-xl border border-slate-100 dark:border-slate-800/40 text-sm text-slate-600 dark:text-slate-300">
                    <Car className="w-5 h-5 text-slate-400 shrink-0" />
                    <span>{property.parking ? 'Car Parking' : 'No Parking'}</span>
                  </div>
                  <div className="flex items-center space-x-3 p-3.5 bg-slate-50 dark:bg-slate-950/40 rounded-xl border border-slate-100 dark:border-slate-800/40 text-sm text-slate-600 dark:text-slate-300">
                    <PawPrint className="w-5 h-5 text-slate-400 shrink-0" />
                    <span>{property.petFriendly ? 'Pet Friendly' : 'No Pets'}</span>
                  </div>
                </div>
              </div>

              {/* Description */}
              <div className="space-y-2">
                <h3 className="font-bold text-slate-800 dark:text-white text-base">Description</h3>
                <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed whitespace-pre-line">
                  {property.description}
                </p>
              </div>

              {/* Amenities */}
              <div className="space-y-3">
                <h3 className="font-bold text-slate-800 dark:text-white text-base">Amenities Offered</h3>
                <div className="flex flex-wrap gap-2">
                  {property.amenities && property.amenities.length > 0 ? (
                    property.amenities.map((amenity, idx) => (
                      <span
                        key={idx}
                        className="flex items-center space-x-1.5 text-xs py-2 px-4 rounded-xl bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300 font-semibold border border-slate-200/40 dark:border-slate-800"
                      >
                        <Check className="w-3.5 h-3.5 text-primary-500 shrink-0" />
                        <span>{amenity}</span>
                      </span>
                    ))
                  ) : (
                    <span className="text-slate-400 text-xs">No specific amenities cataloged.</span>
                  )}
                </div>
              </div>

            </div>

            {/* Map Placeholder */}
            <div className="glass-card bg-white dark:bg-slate-900 rounded-[32px] p-6 border border-slate-200/50 dark:border-slate-800/50 shadow-md space-y-4">
              <h3 className="font-bold text-slate-800 dark:text-white text-base flex items-center space-x-2">
                <Map className="w-5 h-5 text-primary-500" />
                <span>Property Location</span>
              </h3>
              
              {/* Simulated Map Visual */}
              <div className="relative w-full aspect-[21/9] bg-emerald-50 dark:bg-emerald-950/10 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 flex items-center justify-center">
                <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:16px_16px]"></div>
                
                <div className="relative text-center p-4">
                  <div className="p-3 bg-white dark:bg-slate-900 text-rose-500 rounded-full shadow-lg border border-slate-200/50 dark:border-slate-800/50 inline-block mb-2 animate-bounce">
                    <MapPin className="w-6 h-6 fill-current" />
                  </div>
                  <p className="text-xs font-bold text-slate-600 dark:text-slate-300">
                    {property.address}, {property.city}
                  </p>
                  <p className="text-[10px] text-slate-400 mt-0.5">
                    Coordinates: {property.latitude.toFixed(4)}° N, {property.longitude.toFixed(4)}° E
                  </p>
                </div>
              </div>
            </div>

          </div>

          {/* Right Sidebar - Contact landlord widget */}
          <aside className="lg:col-span-1 space-y-6">
            
            {/* Landlord Contact Box */}
            <div className="sticky top-24 glass-card bg-white dark:bg-slate-900 rounded-[32px] p-6 border border-slate-200/50 dark:border-slate-800/50 shadow-md space-y-6">
              <div className="flex items-center space-x-3 pb-4 border-b border-slate-100 dark:border-slate-800/60">
                <div className="p-3 bg-primary-50 dark:bg-primary-950/20 text-primary-500 rounded-2xl">
                  <Building2 className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-800 dark:text-white text-base">Landlord Contact</h3>
                  <p className="text-slate-400 text-xs font-medium">Direct communication</p>
                </div>
              </div>

              {/* Landlord Details */}
              {property.owner ? (
                <div className="space-y-4">
                  <div className="flex items-center space-x-3.5 text-sm text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-950/40 p-3 rounded-2xl border border-slate-100 dark:border-slate-800/40">
                    <UserIcon className="w-5 h-5 text-slate-400 shrink-0" />
                    <div>
                      <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">Name</span>
                      <span className="font-semibold text-slate-800 dark:text-white">{property.owner.name}</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-3.5 text-sm text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-950/40 p-3 rounded-2xl border border-slate-100 dark:border-slate-800/40">
                    <Mail className="w-5 h-5 text-slate-400 shrink-0" />
                    <div>
                      <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">Email Address</span>
                      <span className="font-semibold text-slate-800 dark:text-white break-all">{property.owner.email}</span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3.5 text-sm text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-950/40 p-3 rounded-2xl border border-slate-100 dark:border-slate-800/40">
                    <Phone className="w-5 h-5 text-slate-400 shrink-0" />
                    <div>
                      <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">Phone number</span>
                      <span className="font-semibold text-slate-800 dark:text-white">{property.owner.phone}</span>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-slate-400 text-xs font-semibold text-center italic py-2">
                  Landlord profile details pending verification.
                </p>
              )}

              {/* Inquiry Form */}
              {user?.role === 'landlord' && user.id === property.ownerId ? (
                <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/30 rounded-2xl p-4 text-xs text-amber-600 dark:text-amber-400 leading-relaxed">
                  You are the publisher of this listing. The contact inquiry submission form is disabled for listing owners.
                </div>
              ) : (
                <div className="space-y-4 pt-2">
                  <h4 className="font-bold text-slate-800 dark:text-white text-sm">Send a Direct Message</h4>
                  
                  <form onSubmit={handleSendInquiry} className="space-y-4">
                    <textarea
                      placeholder="Write your message here... e.g. I am interested in this listing. When can we schedule a walkthrough?"
                      value={message}
                      onChange={e => setMessage(e.target.value)}
                      rows={4}
                      required
                      minLength={5}
                      maxLength={1000}
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl p-3 text-sm text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:border-primary-500 transition-colors resize-none"
                    />

                    {inquirySuccess && (
                      <div className="bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/40 text-emerald-600 dark:text-emerald-400 p-3.5 rounded-xl text-xs font-medium">
                        {inquirySuccess}
                      </div>
                    )}

                    {inquiryError && (
                      <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/40 text-red-600 dark:text-red-400 p-3.5 rounded-xl text-xs font-medium">
                        {inquiryError}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={sendingInquiry || !message.trim()}
                      className="w-full bg-primary-600 hover:bg-primary-500 disabled:opacity-50 text-white font-semibold py-3 px-4 rounded-2xl shadow-md shadow-primary-500/20 hover:shadow-lg transition-all flex items-center justify-center space-x-2 cursor-pointer"
                    >
                      {sendingInquiry ? (
                        <RefreshCw className="w-4 h-4 animate-spin" />
                      ) : (
                        <Send className="w-4 h-4" />
                      )}
                      <span>{sendingInquiry ? 'Sending...' : 'Send Message Inquiry'}</span>
                    </button>

                    {!user && (
                      <p className="text-[10px] text-slate-400 font-semibold text-center mt-1">
                        * You will be prompted to log in to complete submission.
                      </p>
                    )}
                  </form>
                </div>
              )}

            </div>
          </aside>

        </div>

      </div>
    </div>
  );
};
export default PropertyDetails;
