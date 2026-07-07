import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Home as HomeIcon, ShieldCheck, Heart, Users, MapPin, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

export const Home: React.FC = () => {
  const navigate = useNavigate();
  return (
    <div className="space-y-16 pb-20">
      
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-20 pb-16 lg:pt-32 lg:pb-28 bg-gradient-to-br from-primary-50 via-slate-50 to-slate-100 dark:from-slate-950 dark:via-slate-950 dark:to-slate-900 transition-colors duration-300">
        <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Content */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4 }}
                className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-primary-100/60 dark:bg-primary-950/30 text-primary-700 dark:text-primary-400 text-xs font-semibold uppercase tracking-wider"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Direct landlord-tenant communication</span>
              </motion.div>
              
              <motion.h1 
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.1]"
              >
                Find Your Next Space,{' '}
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary-600 to-emerald-400">
                  Connect Directly
                </span>
              </motion.h1>
              
              <motion.p 
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="text-lg text-slate-500 dark:text-slate-400 max-w-2xl mx-auto lg:mx-0 leading-relaxed"
              >
                A modern platform connecting landlords and tenants directly. No middlemen, no broker fees, no booking payments. Just rental listings and direct connection.
              </motion.p>

              {/* Mock Search Input */}
              <motion.div 
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
                className="max-w-xl mx-auto lg:mx-0 pt-2"
              >
                <div className="flex p-1.5 rounded-2xl bg-white dark:bg-slate-900 shadow-xl shadow-slate-100/40 dark:shadow-black/50 border border-slate-200/50 dark:border-slate-800/40">
                  <div className="flex items-center flex-1 px-3">
                    <Search className="text-slate-400 w-5 h-5 shrink-0" />
                    <input 
                      type="text" 
                      placeholder="Search by city, area, or keyword..."
                      className="w-full bg-transparent border-0 outline-none text-slate-700 dark:text-white px-3 text-sm"
                      onClick={() => navigate('/search')}
                      readOnly
                    />
                  </div>
                  <Link 
                    to="/search" 
                    className="px-5 py-3 rounded-xl bg-primary-600 hover:bg-primary-500 text-white font-bold text-sm transition-all flex items-center space-x-1"
                  >
                    <span>Search</span>
                  </Link>
                </div>
              </motion.div>
            </div>

            {/* Right Graphics */}
            <div className="lg:col-span-5 hidden lg:block">
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="relative mx-auto w-full max-w-[400px]"
              >
                {/* Background glow elements */}
                <div className="absolute inset-0 bg-gradient-to-tr from-primary-500 to-emerald-400 rounded-3xl rotate-6 blur-2xl opacity-10"></div>
                
                {/* Main Card */}
                <div className="relative glass-card rounded-3xl p-6 border border-white/50 dark:border-slate-800/50 shadow-2xl space-y-4">
                  <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-800 relative">
                    <img 
                      src="https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=500&auto=format&fit=crop&q=60" 
                      alt="Premium Villa" 
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-bold text-white bg-slate-900/70 backdrop-blur-md">
                      Apartment
                    </span>
                  </div>
                  <div className="space-y-2">
                    <h3 className="font-bold text-lg text-slate-800 dark:text-white">Premium Skyline Suite</h3>
                    <p className="text-slate-400 text-xs flex items-center space-x-1">
                      <MapPin className="w-3.5 h-3.5" />
                      <span>Whitefield, Bangalore</span>
                    </p>
                    <div className="flex justify-between items-center pt-2">
                      <span className="text-primary-600 dark:text-primary-400 font-extrabold text-lg">₹45,000<span className="text-xs text-slate-400 font-medium">/mo</span></span>
                      <span className="text-[11px] px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 font-bold border border-emerald-100 dark:border-emerald-900/30">Verified</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>

          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {[
            { icon: <HomeIcon className="w-6 h-6 text-primary-600" />, count: '500+', label: 'Total Listings' },
            { icon: <Users className="w-6 h-6 text-emerald-500" />, count: '2,000+', label: 'Active Users' },
            { icon: <ShieldCheck className="w-6 h-6 text-blue-500" />, count: '100%', label: 'Verified Landlords' },
            { icon: <Heart className="w-6 h-6 text-red-500" />, count: '10k+', label: 'Saved Favorites' },
          ].map((stat, i) => (
            <div key={i} className="glass-card rounded-3xl p-6 border border-slate-200/50 dark:border-slate-800/40 flex flex-col items-center text-center space-y-2">
              <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-2xl">
                {stat.icon}
              </div>
              <span className="text-2xl font-black text-slate-800 dark:text-white">{stat.count}</span>
              <span className="text-xs text-slate-400 font-medium">{stat.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Role CTA Cards */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Landlord CTA */}
        <div className="glass-card rounded-3xl p-8 border border-slate-200/50 dark:border-slate-800/40 relative overflow-hidden flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <h3 className="text-2xl font-extrabold text-slate-800 dark:text-white">Are you a Property Owner?</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              List your apartments, houses, or studio spaces easily. Manage incoming contact requests from verified tenants directly on your dashboard.
            </p>
          </div>
          <div>
            <Link 
              to="/register?role=landlord"
              className="inline-flex items-center space-x-2 text-sm font-bold text-primary-600 dark:text-primary-400 group hover:underline"
            >
              <span>Create Owner Profile</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>

        {/* Tenant CTA */}
        <div className="glass-card rounded-3xl p-8 border border-slate-200/50 dark:border-slate-800/40 relative overflow-hidden flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <h3 className="text-2xl font-extrabold text-slate-800 dark:text-white">Looking for a Rental Home?</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Browse listings with advanced filtering options (city, price, furnishing, and pet preferences). Save favorites and reach out directly to owners.
            </p>
          </div>
          <div>
            <Link 
              to="/search"
              className="inline-flex items-center space-x-2 text-sm font-bold text-primary-600 dark:text-primary-400 group hover:underline"
            >
              <span>Browse Properties</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>
      </section>

    </div>
  );
};
export default Home;
