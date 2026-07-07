import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import type { ContactRequest } from '../types';
import { 
  MessageSquare, User as UserIcon, Mail, Phone, Calendar, Building, 
  ArrowUpRight, ArrowDownLeft, Inbox, RefreshCw, X
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const Inquiries: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [inquiries, setInquiries] = useState<ContactRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedInquiry, setSelectedInquiry] = useState<ContactRequest | null>(null);

  const fetchInquiries = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/api/contacts/my-inquiries');
      setInquiries(res.data);
      if (res.data.length > 0) {
        setSelectedInquiry(res.data[0]);
      }
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to fetch inquiries.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user) {
      navigate('/login', { state: { from: '/inquiries' } });
      return;
    }
    fetchInquiries();
  }, [user, navigate]);

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pt-24 pb-12 flex justify-center items-center">
        <div className="flex flex-col items-center space-y-4">
          <RefreshCw className="w-10 h-10 text-primary-500 animate-spin" />
          <p className="text-slate-400 font-semibold text-sm">Loading message center...</p>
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
            <MessageSquare className="w-8 h-8 text-primary-500" />
            <span>Inquiries & Messages</span>
          </h1>
          <p className="text-slate-400 mt-1 text-sm font-medium">
            {user?.role === 'landlord'
              ? 'Review inquiries received from prospective tenants.'
              : 'Track property inquiries you have sent to landlords.'}
          </p>
        </div>

        {/* Error message */}
        {error && (
          <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/40 text-red-600 dark:text-red-400 p-4 rounded-2xl text-sm mb-6 flex items-center space-x-2">
            <X className="w-5 h-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {inquiries.length === 0 ? (
          // Empty State
          <div className="flex flex-col items-center justify-center text-center py-20 px-4 bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/40 rounded-3xl shadow-sm">
            <div className="p-4 bg-primary-50 dark:bg-primary-950/20 text-primary-500 rounded-full mb-5">
              <Inbox className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-slate-800 dark:text-white">
              No inquiries found
            </h3>
            <p className="text-slate-400 text-sm mt-2 max-w-sm">
              {user?.role === 'landlord'
                ? 'Your active property listings have not received any inquiries yet.'
                : 'You have not submitted inquiries for any property listings yet.'}
            </p>
            {user?.role === 'tenant' && (
              <Link
                to="/search"
                className="mt-6 inline-flex items-center space-x-2 bg-primary-600 hover:bg-primary-500 text-white font-semibold py-2.5 px-6 rounded-2xl shadow-md transition-all cursor-pointer"
              >
                <Building className="w-4 h-4" />
                <span>Search Properties</span>
              </Link>
            )}
          </div>
        ) : (
          /* Messaging split layout */
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/40 rounded-[32px] overflow-hidden shadow-md min-h-[550px]">
            
            {/* Left sidebar - message list */}
            <div className="lg:col-span-1 border-r border-slate-100 dark:border-slate-800/60 overflow-y-auto max-h-[600px]">
              <div className="p-5 border-b border-slate-100 dark:border-slate-800/60">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  All Inquiries ({inquiries.length})
                </span>
              </div>
              <div className="divide-y divide-slate-100 dark:divide-slate-800/60">
                {inquiries.map((inq) => {
                  const isSelected = selectedInquiry?.id === inq.id;
                  return (
                    <button
                      key={inq.id}
                      onClick={() => setSelectedInquiry(inq)}
                      className={`w-full text-left p-5 transition-all flex items-start space-x-3.5 cursor-pointer hover:bg-slate-50/50 dark:hover:bg-slate-950/20 ${
                        isSelected 
                          ? 'bg-primary-50/50 dark:bg-primary-950/10 border-l-4 border-primary-500' 
                          : 'border-l-4 border-transparent'
                      }`}
                    >
                      <div className={`p-2.5 rounded-xl shrink-0 ${
                        user?.role === 'landlord' 
                          ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400' 
                          : 'bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400'
                      }`}>
                        {user?.role === 'landlord' ? (
                          <ArrowDownLeft className="w-4 h-4" />
                        ) : (
                          <ArrowUpRight className="w-4 h-4" />
                        )}
                      </div>
                      
                      <div className="flex-grow min-w-0">
                        <div className="flex justify-between items-center mb-1">
                          <span className="font-bold text-sm text-slate-800 dark:text-white truncate">
                            {user?.role === 'landlord'
                              ? inq.tenantDetails?.name || 'Prospective Tenant'
                              : inq.propertyDetails?.title || 'HomeConnect Listing'}
                          </span>
                        </div>
                        <p className="text-xs font-medium text-slate-400 mb-2 truncate">
                          {inq.propertyDetails?.title || 'View listing details'}
                        </p>
                        <p className="text-slate-500 dark:text-slate-400 text-xs line-clamp-1 leading-relaxed mb-1.5">
                          {inq.message}
                        </p>
                        <span className="text-[10px] text-slate-400 font-medium">
                          {formatDate(inq.createdAt)}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right details panel */}
            <div className="lg:col-span-2 p-6 md:p-8 flex flex-col justify-between max-h-[600px] overflow-y-auto">
              <AnimatePresence mode="wait">
                {selectedInquiry ? (
                  <motion.div
                    key={selectedInquiry.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-6 flex-grow"
                  >
                    
                    {/* Header info */}
                    <div className="pb-5 border-b border-slate-100 dark:border-slate-800/60 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                      <div>
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">
                          Property Listing
                        </span>
                        <Link 
                          to={`/properties/${selectedInquiry.propertyId}`}
                          className="text-lg font-extrabold text-slate-800 dark:text-white hover:text-primary-500 transition-colors flex items-center space-x-1.5"
                        >
                          <span>{selectedInquiry.propertyDetails?.title || 'Unknown Property'}</span>
                          <ArrowUpRight className="w-4 h-4 shrink-0 text-slate-400" />
                        </Link>
                        {selectedInquiry.propertyDetails?.city && (
                          <span className="text-slate-400 text-xs mt-1 block">
                            City Location: {selectedInquiry.propertyDetails.city}
                          </span>
                        )}
                      </div>
                      
                      <div className="flex items-center space-x-1.5 text-slate-400 text-xs font-semibold bg-slate-50 dark:bg-slate-950 px-3.5 py-1.5 rounded-xl border border-slate-200/40 dark:border-slate-800">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        <span>{formatDate(selectedInquiry.createdAt)}</span>
                      </div>
                    </div>

                    {/* Contact Card */}
                    <div className="space-y-4">
                      <h4 className="font-bold text-slate-800 dark:text-white text-sm">
                        {user?.role === 'landlord' ? 'Tenant Contact Details' : 'Landlord info'}
                      </h4>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="flex items-center space-x-3.5 bg-slate-50 dark:bg-slate-950/40 p-4 rounded-2xl border border-slate-100 dark:border-slate-800/40">
                          <UserIcon className="w-5 h-5 text-slate-400 shrink-0" />
                          <div>
                            <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                              Full Name
                            </span>
                            <span className="text-sm font-semibold text-slate-800 dark:text-white">
                              {user?.role === 'landlord'
                                ? selectedInquiry.tenantDetails?.name || 'Anonymous User'
                                : 'Listing Owner'}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center space-x-3.5 bg-slate-50 dark:bg-slate-950/40 p-4 rounded-2xl border border-slate-100 dark:border-slate-800/40">
                          <Mail className="w-5 h-5 text-slate-400 shrink-0" />
                          <div>
                            <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                              Email Address
                            </span>
                            {user?.role === 'landlord' && selectedInquiry.tenantDetails?.email ? (
                              <a
                                href={`mailto:${selectedInquiry.tenantDetails.email}`}
                                className="text-sm font-semibold text-primary-600 dark:text-primary-400 hover:underline break-all"
                              >
                                {selectedInquiry.tenantDetails.email}
                              </a>
                            ) : (
                              <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                                {user?.role === 'landlord' ? 'Not available' : 'Shown on Listing details'}
                              </span>
                            )}
                          </div>
                        </div>

                        {user?.role === 'landlord' && selectedInquiry.tenantDetails?.phone && (
                          <div className="flex items-center space-x-3.5 bg-slate-50 dark:bg-slate-950/40 p-4 rounded-2xl border border-slate-100 dark:border-slate-800/40">
                            <Phone className="w-5 h-5 text-slate-400 shrink-0" />
                            <div>
                              <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                                Phone Number
                              </span>
                              <a
                                href={`tel:${selectedInquiry.tenantDetails.phone}`}
                                className="text-sm font-semibold text-primary-600 dark:text-primary-400 hover:underline"
                              >
                                {selectedInquiry.tenantDetails.phone}
                              </a>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Message content */}
                    <div className="space-y-3">
                      <h4 className="font-bold text-slate-800 dark:text-white text-sm">
                        Inquiry Message
                      </h4>
                      <div className="bg-slate-50 dark:bg-slate-950/40 rounded-2xl p-5 border border-slate-100 dark:border-slate-800/40">
                        <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed whitespace-pre-line font-medium">
                          "{selectedInquiry.message}"
                        </p>
                      </div>
                    </div>

                  </motion.div>
                ) : (
                  <div className="h-full flex items-center justify-center text-slate-400 text-sm italic font-medium">
                    Select an inquiry from the list to view its details.
                  </div>
                )}
              </AnimatePresence>

              {selectedInquiry && user?.role === 'landlord' && (
                <div className="pt-6 border-t border-slate-100 dark:border-slate-800/60 mt-6 bg-slate-50 dark:bg-slate-950/20 rounded-2xl p-4 text-xs text-slate-400 dark:text-slate-400 leading-relaxed">
                  * Note: Please follow up with the prospective tenant directly via their email or phone number displayed above. HomeConnect does not support live chat or reservations.
                </div>
              )}
            </div>

          </div>
        )}
      </div>
    </div>
  );
};
export default Inquiries;
