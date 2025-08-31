import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useQuery } from 'react-query';
import axios from 'axios';
import { 
  ShoppingBagIcon, 
  TruckIcon, 
  ShieldCheckIcon, 
  CurrencyDollarIcon,
  StarIcon,
  ArrowRightIcon
} from '@heroicons/react/24/outline';
import { FiShoppingBag, FiTruck, FiShield, FiDollarSign, FiStar, FiArrowRight, FiZap, FiHeart, FiUsers } from 'react-icons/fi';

const Home = () => {
  const { data: featuredProducts } = useQuery(
    'featuredProducts',
    () => axios.get('/api/products?limit=6').then(res => res.data),
    { staleTime: 5 * 60 * 1000 }
  );

  const features = [
    {
      icon: FiShoppingBag,
      title: 'Vast Collection',
      description: 'Discover thousands of premium products across multiple categories',
      color: 'from-blue-500 to-cyan-500'
    },
    {
      icon: FiTruck,
      title: 'Lightning Fast',
      description: 'Express delivery to your doorstep within 24 hours',
      color: 'from-green-500 to-emerald-500'
    },
    {
      icon: FiShield,
      title: 'Bank-Grade Security',
      description: 'Your data and transactions are protected with military-grade encryption',
      color: 'from-purple-500 to-violet-500'
    },
    {
      icon: FiDollarSign,
      title: 'Unbeatable Prices',
      description: 'Best prices guaranteed with exclusive deals and member discounts',
      color: 'from-orange-500 to-red-500'
    }
  ];

  const stats = [
    { number: '50K+', label: 'Happy Customers', icon: FiUsers },
    { number: '10K+', label: 'Products', icon: FiShoppingBag },
    { number: '99.9%', label: 'Uptime', icon: FiZap },
    { number: '4.9', label: 'Rating', icon: FiStar }
  ];

  return (
    <div className="space-y-32 pt-20">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 py-20">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              className="space-y-8"
            >
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="inline-flex items-center space-x-2 bg-gradient-to-r from-blue-500/10 to-indigo-500/10 rounded-full px-4 py-2 border border-blue-200/50"
              >
                <FiZap className="h-4 w-4 text-blue-600" />
                <span className="text-sm font-medium text-blue-600">Next-Gen E-Commerce</span>
              </motion.div>
              
              <h1 className="text-6xl lg:text-7xl font-black leading-tight">
                <span className="text-slate-900">Shop the</span>
                <br />
                <span className="gradient-text">Future</span>
                <br />
                <span className="text-slate-900">Today</span>
              </h1>
              
              <p className="text-xl text-slate-600 leading-relaxed max-w-lg">
                Experience revolutionary shopping with AI-powered recommendations, 
                instant delivery, and seamless transactions. Welcome to RetailTech.
              </p>
              
              <motion.div 
                className="flex flex-col sm:flex-row gap-4"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
              >
                <Link to="/products" className="btn-primary text-lg group">
                  Start Shopping
                  <FiArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link to="/register" className="btn-secondary text-lg">
                  Join Community
                </Link>
              </motion.div>

              {/* Stats */}
              <motion.div 
                className="grid grid-cols-2 sm:grid-cols-4 gap-6 pt-8"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 }}
              >
                {stats.map((stat, index) => (
                  <div key={index} className="text-center">
                    <div className="flex items-center justify-center mb-2">
                      <stat.icon className="h-5 w-5 text-blue-600 mr-2" />
                      <span className="text-2xl font-bold text-slate-900">{stat.number}</span>
                    </div>
                    <p className="text-sm text-slate-600">{stat.label}</p>
                  </div>
                ))}
              </motion.div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="relative"
            >
              <div className="relative z-10">
                <motion.div 
                  className="w-full h-96 bg-gradient-to-br from-blue-500 via-indigo-600 to-purple-700 rounded-3xl shadow-2xl flex items-center justify-center"
                  animate={{ 
                    rotateY: [0, 5, 0],
                    rotateX: [0, 2, 0]
                  }}
                  transition={{ 
                    duration: 6,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                >
                  <div className="text-center text-white p-8">
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                      className="w-24 h-24 mx-auto mb-6 bg-white/20 rounded-full flex items-center justify-center"
                    >
                      <FiShoppingBag className="h-12 w-12" />
                    </motion.div>
                    <h3 className="text-2xl font-bold mb-2">Premium Experience</h3>
                    <p className="text-white/80">Curated just for you</p>
                  </div>
                </motion.div>
              </div>
              
              {/* Floating elements */}
              <motion.div
                className="absolute -top-6 -right-6 w-20 h-20 bg-yellow-400 rounded-full flex items-center justify-center shadow-lg"
                animate={{ y: [-10, 10, -10] }}
                transition={{ duration: 4, repeat: Infinity }}
              >
                <FiStar className="h-8 w-8 text-yellow-800" />
              </motion.div>
              
              <motion.div
                className="absolute -bottom-6 -left-6 w-16 h-16 bg-pink-500 rounded-full flex items-center justify-center shadow-lg"
                animate={{ y: [10, -10, 10] }}
                transition={{ duration: 3, repeat: Infinity }}
              >
                <FiHeart className="h-6 w-6 text-white" />
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="relative">
        <div className="max-w-7xl mx-auto px-4">
          <motion.div 
            className="text-center mb-16"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-5xl font-bold text-slate-900 mb-6">
              Why Choose <span className="gradient-text">PrinceRetail?</span>
            </h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto leading-relaxed">
              We're revolutionizing e-commerce with cutting-edge technology, 
              unmatched quality, and customer-first approach.
            </p>
          </motion.div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                className="feature-card group"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -8 }}
              >
                <div className={`w-16 h-16 bg-gradient-to-br ${feature.color} rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}>
                  <feature.icon className="h-8 w-8 text-white" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">{feature.title}</h3>
                <p className="text-slate-600 leading-relaxed">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      {featuredProducts?.products && (
        <section className="relative">
          <div className="max-w-7xl mx-auto px-4">
            <motion.div 
              className="flex flex-col lg:flex-row lg:justify-between lg:items-center mb-12"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <div>
                <h2 className="text-4xl font-bold text-slate-900 mb-4">
                  Featured <span className="gradient-text">Products</span>
                </h2>
                <p className="text-slate-600 text-lg">Handpicked items just for you</p>
              </div>
              <Link 
                to="/products" 
                className="btn-secondary group mt-6 lg:mt-0 self-start lg:self-auto"
              >
                View All Products
                <ArrowRightIcon className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </motion.div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {featuredProducts.products.map((product, index) => (
                <motion.div
                  key={product.id}
                  className="product-card group"
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                >
                  <div className="relative overflow-hidden">
                    <img
                      src={product.image_url || 'https://via.placeholder.com/400x300?text=Product+Image'}
                      alt={product.name}
                      className="w-full h-56 object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  </div>
                  
                  <div className="p-6">
                    <h3 className="text-xl font-bold text-slate-900 mb-2 group-hover:text-blue-600 transition-colors">
                      {product.name}
                    </h3>
                    <p className="text-slate-600 mb-4 line-clamp-2 leading-relaxed">
                      {product.description}
                    </p>
                    
                    <div className="flex justify-between items-center">
                      <span className="text-3xl font-bold gradient-text">
                        ₹{parseFloat(product.price).toFixed(2)}
                      </span>
                      <Link
                        to={`/products/${product.id}`}
                        className="btn-primary"
                      >
                        View Details
                      </Link>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA Section */}
      <section className="relative">
        <div className="max-w-7xl mx-auto px-4">
          <motion.div 
            className="hero-gradient rounded-3xl p-12 lg:p-20 text-center text-white relative overflow-hidden"
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
          >
            <div className="relative z-10">
              <motion.h2 
                className="text-4xl lg:text-5xl font-bold mb-6"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 }}
              >
                Ready to Transform Your Shopping?
              </motion.h2>
              <motion.p 
                className="text-xl lg:text-2xl mb-10 opacity-90 max-w-3xl mx-auto leading-relaxed"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.4 }}
              >
                Join millions of satisfied customers and discover a new world of shopping excellence. 
                Your perfect product is just one click away.
              </motion.p>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.6 }}
              >
                <Link 
                  to="/products" 
                  className="bg-white text-slate-900 hover:bg-gray-100 font-bold py-4 px-10 rounded-2xl shadow-2xl hover:shadow-3xl transform hover:scale-105 transition-all duration-300 inline-flex items-center text-lg"
                >
                  Start Shopping Now
                  <FiArrowRight className="ml-3 h-6 w-6" />
                </Link>
              </motion.div>
            </div>
            
            {/* Background decorations */}
            <div className="absolute inset-0 overflow-hidden">
              <div className="absolute -top-24 -right-24 w-48 h-48 bg-white/10 rounded-full blur-3xl" />
              <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-white/10 rounded-full blur-3xl" />
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default Home;
