import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { 
  Sun, Moon, Menu, X, User, LogOut, Home, Search, Heart, 
  PlusCircle, MessageSquare, LayoutDashboard, Shield
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/');
    setIsOpen(false);
    setShowDropdown(false);
  };

  // Define links based on user role
  const getNavLinks = () => {
    if (!user) {
      return [
        { label: 'Home', path: '/', icon: <Home className="w-4 h-4" /> },
        { label: 'Search', path: '/search', icon: <Search className="w-4 h-4" /> },
      ];
    }

    const base = [
      { label: 'Home', path: '/', icon: <Home className="w-4 h-4" /> },
      { label: 'Browse', path: '/search', icon: <Search className="w-4 h-4" /> },
    ];

    if (user.role === 'admin') {
      return [
        ...base,
        { label: 'Admin Panel', path: '/admin', icon: <Shield className="w-4 h-4" /> },
      ];
    } else if (user.role === 'landlord') {
      return [
        ...base,
        { label: 'My Listings', path: '/dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
        { label: 'Add Property', path: '/dashboard?add=true', icon: <PlusCircle className="w-4 h-4" /> },
        { label: 'Inquiries', path: '/inquiries', icon: <MessageSquare className="w-4 h-4" /> },
      ];
    } else {
      // Tenant
      return [
        ...base,
        { label: 'Favorites', path: '/favorites', icon: <Heart className="w-4 h-4" /> },
        { label: 'Inquiries', path: '/inquiries', icon: <MessageSquare className="w-4 h-4" /> },
      ];
    }
  };

  const navLinks = getNavLinks();

  return (
    <nav className="sticky top-0 z-50 w-full transition-all duration-300 glass border-b border-slate-200/50 dark:border-slate-800/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-primary-600 to-emerald-400 flex items-center justify-center shadow-md shadow-primary-500/25 transition-transform group-hover:scale-105">
              <Home className="text-white w-5 h-5" />
            </div>
            <span className="font-extrabold text-xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-700 dark:from-white dark:to-slate-300">
              HomeConnect
            </span>
          </Link>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center space-x-1">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-sm font-medium text-slate-600 hover:text-primary-600 hover:bg-slate-100/60 dark:text-slate-300 dark:hover:text-primary-400 dark:hover:bg-slate-800/60 transition-all duration-200"
              >
                {link.icon}
                <span>{link.label}</span>
              </Link>
            ))}
          </div>

          {/* Action Buttons */}
          <div className="hidden md:flex items-center space-x-4">
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2.5 rounded-xl text-slate-500 hover:text-primary-600 hover:bg-slate-100/60 dark:text-slate-400 dark:hover:text-primary-400 dark:hover:bg-slate-800/60 transition-all cursor-pointer"
              aria-label="Toggle Theme"
            >
              {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>

            {user ? (
              <div className="relative">
                {/* Profile Trigger */}
                <button
                  onClick={() => setShowDropdown(!showDropdown)}
                  className="flex items-center space-x-2 p-1.5 pr-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-all cursor-pointer"
                >
                  <img
                    src={user.profileImage || `https://api.dicebear.com/7.x/adventurer/svg?seed=${user.email}`}
                    alt={user.name}
                    className="w-7 h-7 rounded-lg object-cover bg-primary-100"
                  />
                  <div className="text-left hidden lg:block">
                    <p className="text-xs font-semibold text-slate-700 dark:text-slate-200 line-clamp-1">{user.name}</p>
                    <span className="text-[10px] text-slate-400 capitalize">{user.role}</span>
                  </div>
                </button>

                {/* Profile Dropdown */}
                {showDropdown && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setShowDropdown(false)}></div>
                    <div className="absolute right-0 mt-2.5 w-52 rounded-2xl border border-slate-200/50 dark:border-slate-800/50 bg-white dark:bg-slate-900 shadow-xl shadow-slate-100/30 dark:shadow-black/40 z-20 py-2 animate-in fade-in slide-in-from-top-3 duration-200">
                      <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-800">
                        <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{user.name}</p>
                        <p className="text-xs text-slate-400 truncate">{user.email}</p>
                      </div>
                      <Link
                        to="/profile"
                        onClick={() => setShowDropdown(false)}
                        className="flex items-center space-x-2 px-4 py-2.5 text-sm text-slate-600 hover:text-primary-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:text-primary-400 dark:hover:bg-slate-800 transition-colors"
                      >
                        <User className="w-4 h-4" />
                        <span>My Profile</span>
                      </Link>
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center space-x-2 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/20 transition-colors cursor-pointer text-left"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Logout</span>
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Link
                  to="/login"
                  className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-700 hover:text-primary-600 transition-all"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  className="px-4.5 py-2 rounded-xl text-sm font-semibold text-white bg-primary-600 hover:bg-primary-500 shadow-md shadow-primary-500/20 transition-all hover:scale-[1.02]"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <div className="flex items-center md:hidden space-x-2">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg text-slate-500 dark:text-slate-400"
            >
              {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 rounded-lg text-slate-600 dark:text-slate-300"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {isOpen && (
        <div className="md:hidden glass border-b border-slate-200/50 dark:border-slate-800/40 animate-in fade-in slide-in-from-top-4 duration-200">
          <div className="px-2 pt-2 pb-4 space-y-1 sm:px-3">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setIsOpen(false)}
                className="flex items-center space-x-2 px-3 py-2.5 rounded-xl text-base font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/50"
              >
                {link.icon}
                <span>{link.label}</span>
              </Link>
            ))}
            
            {user ? (
              <>
                <div className="border-t border-slate-200/60 dark:border-slate-800/60 my-2 pt-2"></div>
                <Link
                  to="/profile"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center space-x-2 px-3 py-2.5 rounded-xl text-base font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/50"
                >
                  <User className="w-5 h-5" />
                  <span>My Profile ({user.name})</span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center space-x-2 px-3 py-2.5 rounded-xl text-base font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/20 text-left"
                >
                  <LogOut className="w-5 h-5" />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <>
                <div className="border-t border-slate-200/60 dark:border-slate-800/60 my-2 pt-2"></div>
                <Link
                  to="/login"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-center w-full px-4 py-2.5 rounded-xl text-base font-semibold text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/50"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-center w-full px-4 py-2.5 rounded-xl text-base font-semibold text-white bg-primary-600 hover:bg-primary-500 shadow-md"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};
