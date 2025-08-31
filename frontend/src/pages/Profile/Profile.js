import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { useForm } from 'react-hook-form';
import axios from 'axios';
import toast from 'react-hot-toast';
import { UserIcon, PencilIcon } from '@heroicons/react/24/outline';

const Profile = () => {
  const [isEditing, setIsEditing] = useState(false);
  const queryClient = useQueryClient();

  const { data: customerData, isLoading } = useQuery(
    'customerProfile',
    async () => {
      try {
        // First get user profile
        const userResponse = await axios.get('/api/auth/profile');
        const user = userResponse.data.user;
        
        // Then try to get customer profile
        try {
          const customerResponse = await axios.get(`/api/customers/${user.id}`);
          return { user, customer: customerResponse.data.customer };
        } catch (error) {
          // Customer profile doesn't exist yet
          return { user, customer: null };
        }
      } catch (error) {
        throw error;
      }
    }
  );

  const { register, handleSubmit, formState: { errors }, reset } = useForm();

  const createCustomerMutation = useMutation(
    (data) => axios.post('/api/customers', data),
    {
      onSuccess: () => {
        toast.success('Profile created successfully!');
        queryClient.invalidateQueries('customerProfile');
        setIsEditing(false);
      },
      onError: (error) => {
        toast.error(error.response?.data?.error || 'Failed to create profile');
      }
    }
  );

  const updateCustomerMutation = useMutation(
    ({ id, data }) => axios.put(`/api/customers/${id}`, data),
    {
      onSuccess: () => {
        toast.success('Profile updated successfully!');
        queryClient.invalidateQueries('customerProfile');
        setIsEditing(false);
      },
      onError: (error) => {
        toast.error(error.response?.data?.error || 'Failed to update profile');
      }
    }
  );

  const onSubmit = (data) => {
    if (customerData?.customer) {
      updateCustomerMutation.mutate({ id: customerData.customer.id, data });
    } else {
      createCustomerMutation.mutate(data);
    }
  };

  const handleEdit = () => {
    if (customerData?.customer) {
      reset({
        first_name: customerData.customer.first_name,
        last_name: customerData.customer.last_name,
        phone: customerData.customer.phone,
        address: customerData.customer.address,
        city: customerData.customer.city,
        state: customerData.customer.state,
        zip_code: customerData.customer.zip_code,
        country: customerData.customer.country
      });
    }
    setIsEditing(true);
  };

  if (isLoading) {
    return (
      <div className="animate-pulse space-y-6">
        <div className="h-8 bg-gray-300 rounded w-1/3"></div>
        <div className="card">
          <div className="h-6 bg-gray-300 rounded mb-4"></div>
          <div className="space-y-3">
            <div className="h-4 bg-gray-300 rounded"></div>
            <div className="h-4 bg-gray-300 rounded w-3/4"></div>
          </div>
        </div>
      </div>
    );
  }

  const { user, customer } = customerData || {};

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">My Profile</h1>
        {customer && !isEditing && (
          <button
            onClick={handleEdit}
            className="btn-secondary flex items-center space-x-2"
          >
            <PencilIcon className="h-4 w-4" />
            <span>Edit Profile</span>
          </button>
        )}
      </div>

      {/* User Account Info */}
      <div className="card">
        <div className="flex items-center space-x-4 mb-4">
          <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center">
            <UserIcon className="h-8 w-8 text-primary-600" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-900">{user?.username}</h2>
            <p className="text-gray-600">{user?.email}</p>
            <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${
              user?.role === 'admin' 
                ? 'bg-purple-100 text-purple-800' 
                : 'bg-blue-100 text-blue-800'
            }`}>
              {user?.role}
            </span>
          </div>
        </div>
        <div className="text-sm text-gray-600">
          <p>Member since: {new Date(user?.created_at).toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
          })}</p>
        </div>
      </div>

      {/* Customer Profile */}
      <div className="card">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Customer Information</h2>
        
        {!customer && !isEditing ? (
          <div className="text-center py-8">
            <p className="text-gray-600 mb-4">Complete your profile to start shopping</p>
            <button
              onClick={() => setIsEditing(true)}
              className="btn-primary"
            >
              Create Customer Profile
            </button>
          </div>
        ) : isEditing ? (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  First Name *
                </label>
                <input
                  type="text"
                  className={`input-field ${errors.first_name ? 'border-red-500' : ''}`}
                  {...register('first_name', { required: 'First name is required' })}
                />
                {errors.first_name && (
                  <p className="mt-1 text-sm text-red-600">{errors.first_name.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Last Name *
                </label>
                <input
                  type="text"
                  className={`input-field ${errors.last_name ? 'border-red-500' : ''}`}
                  {...register('last_name', { required: 'Last name is required' })}
                />
                {errors.last_name && (
                  <p className="mt-1 text-sm text-red-600">{errors.last_name.message}</p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Phone Number
              </label>
              <input
                type="tel"
                className="input-field"
                {...register('phone')}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Address
              </label>
              <textarea
                rows={3}
                className="input-field"
                {...register('address')}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  City
                </label>
                <input
                  type="text"
                  className="input-field"
                  {...register('city')}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  State
                </label>
                <input
                  type="text"
                  className="input-field"
                  {...register('state')}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  ZIP Code
                </label>
                <input
                  type="text"
                  className="input-field"
                  {...register('zip_code')}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Country
              </label>
              <input
                type="text"
                className="input-field"
                defaultValue="India"
                {...register('country')}
              />
            </div>

            <div className="flex space-x-4">
              <button
                type="submit"
                disabled={createCustomerMutation.isLoading || updateCustomerMutation.isLoading}
                className="btn-primary disabled:opacity-50"
              >
                {createCustomerMutation.isLoading || updateCustomerMutation.isLoading
                  ? 'Saving...'
                  : customer ? 'Update Profile' : 'Create Profile'
                }
              </button>
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="btn-secondary"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">First Name</label>
                <p className="text-gray-900">{customer.first_name}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Last Name</label>
                <p className="text-gray-900">{customer.last_name}</p>
              </div>
            </div>

            {customer.phone && (
              <div>
                <label className="block text-sm font-medium text-gray-700">Phone</label>
                <p className="text-gray-900">{customer.phone}</p>
              </div>
            )}

            {customer.address && (
              <div>
                <label className="block text-sm font-medium text-gray-700">Address</label>
                <p className="text-gray-900 whitespace-pre-line">{customer.address}</p>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {customer.city && (
                <div>
                  <label className="block text-sm font-medium text-gray-700">City</label>
                  <p className="text-gray-900">{customer.city}</p>
                </div>
              )}
              {customer.state && (
                <div>
                  <label className="block text-sm font-medium text-gray-700">State</label>
                  <p className="text-gray-900">{customer.state}</p>
                </div>
              )}
              {customer.zip_code && (
                <div>
                  <label className="block text-sm font-medium text-gray-700">ZIP Code</label>
                  <p className="text-gray-900">{customer.zip_code}</p>
                </div>
              )}
            </div>

            {customer.country && (
              <div>
                <label className="block text-sm font-medium text-gray-700">Country</label>
                <p className="text-gray-900">{customer.country}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;
