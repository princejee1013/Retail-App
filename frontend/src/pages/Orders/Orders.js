import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from 'react-query';
import axios from 'axios';
import { EyeIcon, ClockIcon } from '@heroicons/react/24/outline';

const Orders = () => {
  const { data: ordersData, isLoading, error } = useQuery(
    'userOrders',
    () => axios.get('/api/orders').then(res => res.data),
    { staleTime: 2 * 60 * 1000 }
  );

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      confirmed: 'bg-blue-100 text-blue-800',
      processing: 'bg-purple-100 text-purple-800',
      shipped: 'bg-indigo-100 text-indigo-800',
      delivered: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="card animate-pulse">
            <div className="h-4 bg-gray-300 rounded mb-2"></div>
            <div className="h-3 bg-gray-300 rounded w-3/4 mb-2"></div>
            <div className="h-3 bg-gray-300 rounded w-1/2"></div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600">Error loading orders. Please try again later.</p>
      </div>
    );
  }

  if (!ordersData?.orders || ordersData.orders.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="max-w-md mx-auto">
          <ClockIcon className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-4">No orders yet</h2>
          <p className="text-gray-600 mb-8">You haven't placed any orders yet. Start shopping to see your orders here.</p>
          <Link to="/products" className="btn-primary">
            Start Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-900">My Orders</h1>

      <div className="space-y-4">
        {ordersData.orders.map((order) => (
          <div key={order.id} className="card hover:shadow-lg transition-shadow">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-4 mb-2">
                  <h3 className="text-lg font-semibold text-gray-900">
                    Order #{order.id}
                  </h3>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(order.status)}`}>
                    {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                  </span>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm text-gray-600">
                  <div>
                    <span className="font-medium">Order Date:</span>
                    <br />
                    {new Date(order.order_date).toLocaleDateString('en-IN', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric'
                    })}
                  </div>
                  <div>
                    <span className="font-medium">Total Amount:</span>
                    <br />
                    <span className="text-lg font-semibold text-primary-600">
                      ₹{parseFloat(order.total_amount).toFixed(2)}
                    </span>
                  </div>
                  <div>
                    <span className="font-medium">Payment:</span>
                    <br />
                    <span className={`px-2 py-1 rounded text-xs ${
                      order.payment_status === 'completed' 
                        ? 'bg-green-100 text-green-800'
                        : order.payment_status === 'pending'
                        ? 'bg-yellow-100 text-yellow-800'
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {order.payment_status}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <Link
                  to={`/orders/${order.id}`}
                  className="btn-secondary flex items-center space-x-2"
                >
                  <EyeIcon className="h-4 w-4" />
                  <span>View Details</span>
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Pagination */}
      {ordersData.pagination && ordersData.pagination.totalPages > 1 && (
        <div className="flex justify-center items-center space-x-4">
          <button
            disabled={!ordersData.pagination.hasPrev}
            className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Previous
          </button>
          <span className="text-gray-600">
            Page {ordersData.pagination.currentPage} of {ordersData.pagination.totalPages}
          </span>
          <button
            disabled={!ordersData.pagination.hasNext}
            className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default Orders;
