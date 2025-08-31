import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../contexts/AuthContext';
import { 
  ShoppingCartIcon, 
  UserIcon, 
  Bars3Icon, 
  XMarkIcon,
  HomeIcon,
  ShoppingBagIcon,
  ClipboardDocumentListIcon,
  SparklesIcon
} from '@heroicons/react/24/outline';
import { FiShoppingBag, FiUser, FiHome, FiShoppingCart, FiClipboard, FiSettings } from 'react-icons/fi';

const Navbar = () => {
  const { user, logout, isAuthenticated, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsMenuOpen(false);
  };

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const isActive = (path) => location.pathname === path;

  const navItems = [
    { path: '/', label: 'Home', icon: FiHome },
    { path: '/products', label: 'Products', icon: FiShoppingBag },
  ];

  const authNavItems = [
    { path: '/cart', label: 'Cart', icon: FiShoppingCart },
    { path: '/orders', label: 'Orders', icon: FiClipboard },
  ];

  return (
    <motion.nav 
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled 
          ? 'navbar-glass shadow-2xl' 
          : 'bg-transparent'
      }`}
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
    >
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center py-4">
          {/* Logo */}
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Link to="/" className="flex items-center space-x-3 group">
              <div className="relative">
                <motion.div
                  className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg"
                  whileHover={{ rotate: 360 }}
                  transition={{ duration: 0.6 }}
                >
                  <SparklesIcon className="h-6 w-6 text-white" />
                </motion.div>
                <div className="absolute -inset-1 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-xl blur opacity-30 group-hover:opacity-60 transition-opacity"></div>
              </div>
              <div className="flex flex-col">
                <span className="text-xl font-bold gradient-text">RetailTech</span>
                <span className="text-xs text-slate-500 -mt-1">Modern Commerce</span>
              </div>
            </Link>
          </motion.div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-1">
            {navItems.map((item, index) => (
              <motion.div
                key={item.path}
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Link 
                  to={item.path} 
                  className={`flex items-center space-x-2 px-4 py-2 rounded-xl font-medium transition-all duration-300 ${
                    isActive(item.path)
                      ? 'bg-blue-500/20 text-blue-600 shadow-lg'
                      : 'text-slate-600 hover:text-blue-600 hover:bg-white/20'
                  }`}
                >
                  <item.icon className="h-5 w-5" />
                  <span>{item.label}</span>
                </Link>
              </motion.div>
            ))}
            
            {isAuthenticated ? (
              <>
                {authNavItems.map((item, index) => (
                  <motion.div
                    key={item.path}
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: (navItems.length + index) * 0.1 }}
                  >
                    <Link 
                      to={item.path} 
                      className={`flex items-center space-x-2 px-4 py-2 rounded-xl font-medium transition-all duration-300 ${
                        isActive(item.path)
                          ? 'bg-blue-500/20 text-blue-600 shadow-lg'
                          : 'text-slate-600 hover:text-blue-600 hover:bg-white/20'
                      }`}
                    >
                      <item.icon className="h-5 w-5" />
                      <span>{item.label}</span>
                    </Link>
                  </motion.div>
                ))}
                
                {isAdmin && (
                  <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                  >
                    <Link 
                      to="/admin" 
                      className="flex items-center space-x-2 px-4 py-2 rounded-xl font-medium bg-gradient-to-r from-purple-500/20 to-pink-500/20 text-purple-600 hover:from-purple-500/30 hover:to-pink-500/30 transition-all duration-300"
                    >
                      <FiSettings className="h-5 w-5" />
                      <span>Admin</span>
                    </Link>
                  </motion.div>
                )}
                
                <div className="relative group">
                  <motion.button 
                    className="flex items-center space-x-2 px-4 py-2 rounded-xl font-medium text-slate-600 hover:text-blue-600 hover:bg-white/20 transition-all duration-300"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-white text-sm font-semibold">
                      {user?.username?.charAt(0)?.toUpperCase()}
                    </div>
                    <span className="hidden lg:block">{user?.username}</span>
                  </motion.button>
                  
                  <AnimatePresence>
                    <motion.div 
                      className="absolute right-0 mt-2 w-56 glass rounded-2xl py-2 z-10 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300"
                      initial={{ opacity: 0, y: -10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -10, scale: 0.95 }}
                    >
                      <Link 
                        to="/profile" 
                        className="flex items-center space-x-3 px-4 py-3 text-slate-700 hover:bg-white/20 transition-colors rounded-xl mx-2"
                      >
                        <FiUser className="h-4 w-4" />
                        <span>Profile Settings</span>
                      </Link>
                      <hr className="my-2 border-white/20" />
                      <button
                        onClick={handleLogout}
                        className="flex items-center space-x-3 w-full px-4 py-3 text-red-600 hover:bg-red-50/50 transition-colors rounded-xl mx-2"
                      >
                        <span>Logout</span>
                      </button>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </>
            ) : (
              <motion.div 
                className="flex items-center space-x-3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 }}
              >
                <Link to="/login" className="btn-ghost">
                  Login
                </Link>
                <Link to="/register" className="btn-primary">
                  Get Started
                </Link>
              </motion.div>
            )}
          </div>

          {/* Mobile menu button */}
          <motion.button
            onClick={toggleMenu}
            className="md:hidden p-2 rounded-xl glass text-slate-600 hover:text-blue-600"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <AnimatePresence mode="wait">
              {isMenuOpen ? (
                <motion.div
                  key="close"
                  initial={{ rotate: -90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: 90, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <XMarkIcon className="h-6 w-6" />
                </motion.div>
              ) : (
                <motion.div
                  key="menu"
                  initial={{ rotate: 90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: -90, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <Bars3Icon className="h-6 w-6" />
                </motion.div>
              )}
            </AnimatePresence>
          </motion.button>
        </div>

        {/* Mobile Navigation */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div 
              className="md:hidden glass rounded-2xl my-4 p-4"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
            >
              <div className="flex flex-col space-y-2">
                {[...navItems, ...(isAuthenticated ? authNavItems : [])].map((item, index) => (
                  <motion.div
                    key={item.path}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Link 
                      to={item.path}
                      className={`flex items-center space-x-3 p-3 rounded-xl font-medium transition-all duration-300 ${
                        isActive(item.path)
                          ? 'bg-blue-500/20 text-blue-600'
                          : 'text-slate-600 hover:bg-white/20'
                      }`}
                      onClick={() => setIsMenuOpen(false)}
                    >
                      <item.icon className="h-5 w-5" />
                      <span>{item.label}</span>
                    </Link>
                  </motion.div>
                ))}
                
                {isAuthenticated ? (
                  <>
                    {isAdmin && (
                      <Link 
                        to="/admin" 
                        className="flex items-center space-x-3 p-3 rounded-xl font-medium bg-gradient-to-r from-purple-500/20 to-pink-500/20 text-purple-600"
                        onClick={() => setIsMenuOpen(false)}
                      >
                        <FiSettings className="h-5 w-5" />
                        <span>Admin Dashboard</span>
                      </Link>
                    )}
                    <Link 
                      to="/profile" 
                      className="flex items-center space-x-3 p-3 rounded-xl font-medium text-slate-600 hover:bg-white/20 transition-colors"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      <FiUser className="h-5 w-5" />
                      <span>Profile</span>
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="flex items-center space-x-3 p-3 rounded-xl font-medium text-red-600 hover:bg-red-50/50 transition-colors text-left w-full"
                    >
                      <span>Logout</span>
                    </button>
                  </>
                ) : (
                  <div className="flex flex-col space-y-2 pt-2 border-t border-white/20">
                    <Link 
                      to="/login" 
                      className="btn-ghost text-center"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      Login
                    </Link>
                    <Link 
                      to="/register" 
                      className="btn-primary text-center"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      Get Started
                    </Link>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.nav>
  );
};

export default Navbar;
