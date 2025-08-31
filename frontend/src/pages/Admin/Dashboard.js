import React from 'react';
import { useQuery } from 'react-query';
import axios from 'axios';
import { Link } from 'react-router-dom';
import {
  ShoppingBagIcon,
  UsersIcon,
  ClipboardDocumentListIcon,
  CurrencyDollarIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon
} from '@heroicons/react/24/outline';

const Dashboard = () => {
  const { data: salesAnalytics } = useQuery(
    'salesAnalytics',
    () => axios.get('/api/sales/analytics').then(res => res.data),
    { staleTime: 5 * 60 * 1000 }
  );

  const { data: productsData } = useQuery(
    'dashboardProducts',
    () => axios.get('/api/products?limit=5').then(res => res.data),
    { staleTime: 5 * 60 * 1000 }
  );

  const { data: ordersData } = useQuery(
    'dashboardOrders',
    () => axios.get('/api/orders?limit=5').then(res => res.data),
    { staleTime: 2 * 60 * 1000 }
  );

  const stats = [
    {
      name: 'Total Revenue',
      value: salesAnalytics?.summary?.total_revenue ? `₹${parseFloat(salesAnalytics.summary.total_revenue).toFixed(2)}` : '₹0.00',
      icon: CurrencyDollarIcon,
      change: '+12%',
      changeType: 'increase'
    },
    {
      name: 'Total Orders',
      value: ordersData?.pagination?.totalCount || '0',
      icon: ClipboardDocumentListIcon,
      change: '+8%',
      changeType: 'increase'
    },
    {
      name: 'Total Products',
      value: productsData?.pagination?.totalCount || '0',
      icon: ShoppingBagIcon,
      change: '+3%',
      changeType: 'increase'
    },
    {
      name: 'Total Transactions',
      value: salesAnalytics?.summary?.total_transactions || '0',
      icon: UsersIcon,
      change: '+15%',
      changeType: 'increase'
    }
  ];

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
        <div className="text-sm text-gray-600">
          Welcome back! Here's what's happening with your store.
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <div key={stat.name} className="card">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <stat.icon className="h-8 w-8 text-primary-600" />
              </div>
              <div className="ml-4 flex-1">
                <p className="text-sm font-medium text-gray-600">{stat.name}</p>
                <div className="flex items-baseline">
                  <p className="text-2xl font-semibold text-gray-900">{stat.value}</p>
                  <p className={`ml-2 flex items-baseline text-sm font-semibold ${
                    stat.changeType === 'increase' ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {stat.changeType === 'increase' ? (
                      <ArrowTrendingUpIcon className="h-4 w-4 flex-shrink-0 self-center" />
                    ) : (
                      <ArrowTrendingDownIcon className="h-4 w-4 flex-shrink-0 self-center" />
                    )}
                    <span className="sr-only">{stat.changeType === 'increase' ? 'Increased' : 'Decreased'} by</span>
                    {stat.change}
                  </p>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Orders */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Recent Orders</h2>
            <Link to="/admin/orders" className="text-primary-600 hover:text-primary-700 text-sm font-medium">
              View all
            </Link>
          </div>
          <div className="space-y-3">
            {ordersData?.orders?.slice(0, 5).map((order) => (
              <div key={order.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900">Order #{order.id}</p>
                  <p className="text-sm text-gray-600">{order.first_name} {order.last_name}</p>
                </div>
                <div className="text-right">
                  <p className="font-medium text-gray-900">₹{parseFloat(order.total_amount).toFixed(2)}</p>
                  <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${
                    order.status === 'delivered' ? 'bg-green-100 text-green-800' :
                    order.status === 'shipped' ? 'bg-blue-100 text-blue-800' :
                    order.status === 'processing' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {order.status}
                  </span>
                </div>
              </div>
            )) || (
              <p className="text-gray-500 text-center py-4">No orders yet</p>
            )}
          </div>
        </div>

        {/* Sales by Payment Method */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Sales by Payment Method</h2>
            <Link to="/admin/sales" className="text-primary-600 hover:text-primary-700 text-sm font-medium">
              View all
            </Link>
          </div>
          <div className="space-y-3">
            {salesAnalytics?.salesByPaymentMethod?.map((method) => (
              <div key={method.payment_method} className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="w-3 h-3 bg-primary-600 rounded-full mr-3"></div>
                  <span className="text-gray-900 capitalize">{method.payment_method?.replace('_', ' ')}</span>
                </div>
                <div className="text-right">
                  <p className="font-medium text-gray-900">₹{parseFloat(method.revenue).toFixed(2)}</p>
                  <p className="text-sm text-gray-600">{method.transactions} transactions</p>
                </div>
              </div>
            )) || (
              <p className="text-gray-500 text-center py-4">No sales data yet</p>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link to="/admin/products" className="btn-primary text-center">
            Manage Products
          </Link>
          <Link to="/admin/orders" className="btn-secondary text-center">
            View Orders
          </Link>
          <Link to="/admin/customers" className="btn-secondary text-center">
            Manage Customers
          </Link>
          <Link to="/admin/sales" className="btn-secondary text-center">
            Sales Analytics
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
