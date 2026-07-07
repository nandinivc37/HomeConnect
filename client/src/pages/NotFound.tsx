import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldQuestion, ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';

export const NotFound: React.FC = () => {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="max-w-md w-full text-center space-y-6"
      >
        <div className="mx-auto w-20 h-20 bg-slate-100 dark:bg-slate-900 rounded-3xl flex items-center justify-center text-slate-400 dark:text-slate-500">
          <ShieldQuestion className="w-10 h-10" />
        </div>
        
        <div className="space-y-2">
          <h1 className="text-6xl font-black text-slate-800 dark:text-white">404</h1>
          <h2 className="text-xl font-bold text-slate-700 dark:text-slate-200">Page Not Found</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            The page you are looking for does not exist or has been moved.
          </p>
        </div>

        <div className="pt-2">
          <Link 
            to="/"
            className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-primary-600 hover:bg-primary-500 transition-all hover:scale-[1.01]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Go Back Home</span>
          </Link>
        </div>
      </motion.div>
    </div>
  );
};
export default NotFound;
