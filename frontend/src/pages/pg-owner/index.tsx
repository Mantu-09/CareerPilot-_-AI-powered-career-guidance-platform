import React, { useState, useEffect, useCallback } from 'react';
import { Routes, Route, Link, useLocation, Navigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { API_BASE_URL } from '../../config/apiBaseUrl';
import PGOwnerOnboarding from './PGOwnerOnboarding';
import PropertyEditPage from './PropertyEditPage';
import AddPropertyPage from './AddPropertyPage';
import { getSEOMetadata, useSEO } from '../../seo';

// Icons
const DashboardIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
  </svg>
);

const PropertyIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
  </svg>
);

const InquiryIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
  </svg>
);

const BookingIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
  </svg>
);

const ReviewIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
  </svg>
);

const SettingsIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
  </svg>
);

const MenuIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
  </svg>
);

// CloseIcon removed - not used

// Dashboard Page
const OwnerDashboard: React.FC = () => {
  const { user, token } = useAuth();
  const location = useLocation();
  useSEO(getSEOMetadata(location.pathname));
  const [loading, setLoading] = useState(true);
  const [dashboard, setDashboard] = useState<any>(null);
  const [properties, setProperties] = useState<any[]>([]);

  const fetchOwnerData = useCallback(async () => {
    if (!user?.id || !token) return;
    setLoading(true);
    try {
      let isPgOwnerVerified = user.pgOwnerVerified === true;

      // Keep verification status fresh so recently approved owners can be resolved.
      if (!isPgOwnerVerified) {
        try {
          const profileRes = await fetch(`${API_BASE_URL}/api/v1/auth/profile`, {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          if (profileRes.ok) {
            const profileData = await profileRes.json();
            isPgOwnerVerified = profileData?.data?.user?.pgOwnerVerified === true;
          }
        } catch {
          // Best-effort refresh only.
        }
      }

      // Pass user info so backend can auto-create if approved but missing
      const ownerName = [user.firstName, user.lastName].filter(Boolean).join(' ') || user.email || '';
      const params = isPgOwnerVerified
        ? `?name=${encodeURIComponent(ownerName)}&email=${encodeURIComponent(user.email || '')}&phone=${encodeURIComponent(user.phone || '')}`
        : '';
      const ownerRes = await fetch(`${API_BASE_URL}/api/v1/accommodation/owners/user/${user.id}${params}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (ownerRes.ok) {
        const ownerData = await ownerRes.json();
        const id = ownerData?.data?.id;
        if (id) {
          // Fetch dashboard stats
          const dashRes = await fetch(`${API_BASE_URL}/api/v1/accommodation/owners/${id}/dashboard`, {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          if (dashRes.ok) {
            const dashData = await dashRes.json();
            setDashboard(dashData?.data);
          }
          // Fetch properties
          const propRes = await fetch(`${API_BASE_URL}/api/v1/accommodation/owners/${id}/properties`, {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          if (propRes.ok) {
            const propData = await propRes.json();
            setProperties(propData?.data?.properties || []);
          }
        }
      }
    } catch (err) {
      console.error('Failed to fetch dashboard data:', err);
    } finally {
      setLoading(false);
    }
  }, [token, user?.email, user?.firstName, user?.id, user?.lastName, user?.pgOwnerVerified, user?.phone]);

  useEffect(() => { fetchOwnerData(); }, [fetchOwnerData]);

  const stats = dashboard?.stats || {};

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Dashboard</h1>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-8 h-8 border-4 border-indigo-500 border-t dark:border-gray-700-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <>
          {/* Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {[
              { label: 'Total Properties', value: stats.total_properties || 0, sub: `${stats.active_properties || 0} active`, color: 'bg-blue-500', icon: '🏠' },
              { label: 'Total Inquiries', value: stats.total_inquiries || 0, sub: `${stats.total_views || 0} views`, color: 'bg-green-500', icon: '💬' },
              { label: 'Total Bookings', value: stats.total_bookings || 0, sub: `${stats.available_beds || 0} beds free`, color: 'bg-purple-500', icon: '📋' },
              { label: 'Avg Rating', value: dashboard?.owner?.rating || '—', sub: dashboard?.owner?.total_reviews ? `${dashboard.owner.total_reviews} reviews` : 'No reviews yet', color: 'bg-yellow-500', icon: '⭐' },
            ].map((stat, idx) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700"
              >
                <div className={`w-10 h-10 ${stat.color} rounded-lg flex items-center justify-center mb-4`}>
                  <span className="text-white text-xl">{stat.icon}</span>
                </div>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">{stat.value}</p>
                <p className="text-gray-500 dark:text-gray-400">{stat.label}</p>
                <p className="text-sm text-gray-400 mt-1">{stat.sub}</p>
              </motion.div>
            ))}
          </div>

          {/* Properties + Quick Actions */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700 p-6">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">My Properties</h2>
              {properties.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-gray-400 mb-4">No properties listed yet</p>
                  <Link to="/pg-owner/properties/new" className="text-indigo-600 dark:text-indigo-400 font-medium hover:underline">
                    + Add your first property
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {properties.slice(0, 3).map((prop: any) => (
                    <Link key={prop.id} to={`/pg-owner/properties/${prop.id}/edit`} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-900 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 transition-colors">
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">{prop.property_name}</p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">{prop.city} • {prop.available_beds || 0} beds available</p>
                      </div>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                        prop.status === 'active' ? 'bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400'
                      }`}>{prop.status}</span>
                    </Link>
                  ))}
                  {properties.length > 3 && (
                    <Link to="/pg-owner/properties" className="block text-center text-indigo-600 dark:text-indigo-400 font-medium mt-2 hover:underline">
                      View All Properties →
                    </Link>
                  )}
                </div>
              )}
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700 p-6">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Quick Actions</h2>
              <div className="space-y-3">
                <Link
                  to="/pg-owner/properties/new"
                  className="flex items-center gap-3 p-4 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg hover:bg-indigo-100 dark:hover:bg-indigo-900/40 dark:bg-indigo-900/40 dark:hover:bg-indigo-900/30 transition-colors"
                >
                  <span className="text-2xl">➕</span>
                  <div>
                    <p className="font-medium text-indigo-700 dark:text-indigo-300">Add New Property</p>
                    <p className="text-sm text-indigo-600 dark:text-indigo-400">List your PG or Hostel</p>
                  </div>
                </Link>
                <Link
                  to="/pg-owner/inquiries"
                  className="flex items-center gap-3 p-4 bg-green-50 dark:bg-green-900/20 rounded-lg hover:bg-green-100 dark:hover:bg-green-900/40 dark:bg-green-900/40 dark:hover:bg-green-900/30 transition-colors"
                >
                  <span className="text-2xl">💬</span>
                  <div>
                    <p className="font-medium text-green-700 dark:text-green-300">View Inquiries</p>
                    <p className="text-sm text-green-600 dark:text-green-400">Check student messages</p>
                  </div>
                </Link>
                <Link
                  to="/pg-owner/settings"
                  className="flex items-center gap-3 p-4 bg-gray-50 dark:bg-gray-900 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 transition-colors"
                >
                  <span className="text-2xl">⚙️</span>
                  <div>
                    <p className="font-medium text-gray-700 dark:text-gray-300">Profile Settings</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Update your information</p>
                  </div>
                </Link>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

const OwnerProperties: React.FC = () => {
  const { user, token } = useAuth();
  const [loading, setLoading] = useState(true);
  const [properties, setProperties] = useState<any[]>([]);
  const [deleteConfirm, setDeleteConfirm] = useState<{ id: string; name: string } | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const fetchProperties = useCallback(async () => {
    if (!user?.id || !token) return;
    setLoading(true);
    try {
      let isPgOwnerVerified = user.pgOwnerVerified === true;

      if (!isPgOwnerVerified) {
        try {
          const profileRes = await fetch(`${API_BASE_URL}/api/v1/auth/profile`, {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          if (profileRes.ok) {
            const profileData = await profileRes.json();
            isPgOwnerVerified = profileData?.data?.user?.pgOwnerVerified === true;
          }
        } catch {
          // Best-effort refresh only.
        }
      }

      const ownerName = [user.firstName, user.lastName].filter(Boolean).join(' ') || user.email || '';
      const params = isPgOwnerVerified
        ? `?name=${encodeURIComponent(ownerName)}&email=${encodeURIComponent(user.email || '')}&phone=${encodeURIComponent(user.phone || '')}`
        : '';
      const ownerRes = await fetch(`${API_BASE_URL}/api/v1/accommodation/owners/user/${user.id}${params}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (ownerRes.ok) {
        const ownerData = await ownerRes.json();
        const ownerId = ownerData?.data?.id;
        if (ownerId) {
          const propRes = await fetch(`${API_BASE_URL}/api/v1/accommodation/owners/${ownerId}/properties`, {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          if (propRes.ok) {
            const propData = await propRes.json();
            setProperties(propData?.data?.properties || []);
          }
        }
      }
    } catch (err) {
      console.error('Failed to fetch properties:', err);
    } finally {
      setLoading(false);
    }
  }, [token, user?.email, user?.firstName, user?.id, user?.lastName, user?.pgOwnerVerified, user?.phone]);

  useEffect(() => { fetchProperties(); }, [fetchProperties]);

  const handleDeleteProperty = async () => {
    if (!deleteConfirm || !token) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/accommodation/properties/${deleteConfirm.id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const text = await res.text();
      let data: any;
      try { data = JSON.parse(text); } catch { data = null; }

      if (res.ok && data?.success) {
        setProperties(prev => prev.filter(p => p.id !== deleteConfirm.id));
        setDeleteConfirm(null);
      } else {
        setDeleteError(data?.message || 'Failed to delete property. Please try again.');
      }
    } catch (err) {
      console.error('Error deleting property:', err);
      setDeleteError('Server error. Please try again later.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">My Properties</h1>
        <Link to="/pg-owner/properties/new" className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 flex items-center gap-2">
          <span>+</span> Add Property
        </Link>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-8 h-8 border-4 border-indigo-500 border-t dark:border-gray-700-transparent rounded-full animate-spin" />
        </div>
      ) : properties.length === 0 ? (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700 p-12 text-center">
          <div className="w-16 h-16 bg-indigo-100 dark:bg-indigo-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-3xl">🏠</span>
          </div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">No Properties Yet</h3>
          <p className="text-gray-500 dark:text-gray-400 mb-6">You haven't listed any properties. Your properties will appear here once added by admin.</p>
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-900">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-500 dark:text-gray-400">Property</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-500 dark:text-gray-400">Location</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-500 dark:text-gray-400">Status</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-500 dark:text-gray-400">Rent Range</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-500 dark:text-gray-400">Beds</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-500 dark:text-gray-400">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                {properties.map((property: any) => (
                  <tr key={property.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700">
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">{property.property_name}</p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">{property.property_type}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-600 dark:text-gray-300">{property.city}, {property.state}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                        property.status === 'active' ? 'bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300' :
                        property.status === 'draft' ? 'bg-yellow-100 dark:bg-yellow-900/40 text-yellow-700 dark:text-yellow-300' :
                        'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400'
                      }`}>
                        {property.status}
                      </span>
                      {property.is_verified && <span className="ml-1 text-green-500" title="Verified">✓</span>}
                    </td>
                    <td className="px-6 py-4 text-gray-600 dark:text-gray-300">
                      ₹{property.min_rent?.toLocaleString() || 0} - ₹{property.max_rent?.toLocaleString() || 0}
                    </td>
                    <td className="px-6 py-4 text-gray-600 dark:text-gray-300">
                      {property.available_beds || 0} / {property.total_beds || 0}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Link to={`/pg-owner/properties/${property.id}/edit`} className="text-indigo-600 dark:text-indigo-400 hover:underline text-sm">
                          Edit
                        </Link>
                        <Link to={`/accommodation/${property.id}`} target="_blank" className="text-gray-600 dark:text-gray-300 hover:underline text-sm">
                          View
                        </Link>
                        <button
                          onClick={() => setDeleteConfirm({ id: property.id, name: property.property_name })}
                          className="text-red-500 hover:text-red-700 dark:hover:text-red-300 dark:text-red-300 hover:underline text-sm transition-colors"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deleteConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
            onClick={() => !deleting && setDeleteConfirm(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-md w-full p-6 border dark:border-gray-700 border-gray-200 dark:border-gray-700"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center flex-shrink-0">
                  <svg className="w-6 h-6 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Delete Property</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">This action cannot be undone</p>
                </div>
              </div>

              <p className="text-gray-700 dark:text-gray-300 mb-2">
                Are you sure you want to delete <strong className="text-gray-900 dark:text-white">"{deleteConfirm.name}"</strong>?
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
                This will remove the property from public listings (Find PG). It will no longer be visible to students or tenants searching for accommodation.
              </p>

              {deleteError && (
                <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border dark:border-gray-700 border-red-200 dark:border-red-800 rounded-lg text-sm text-red-700 dark:text-red-400">
                  {deleteError}
                </div>
              )}

              <div className="flex gap-3 justify-end">
                <button
                  onClick={() => { setDeleteConfirm(null); setDeleteError(null); }}
                  disabled={deleting}
                  className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 rounded-lg transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDeleteProperty}
                  disabled={deleting}
                  className="px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors flex items-center gap-2 disabled:opacity-50"
                >
                  {deleting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t dark:border-gray-700-transparent rounded-full animate-spin" />
                      Deleting...
                    </>
                  ) : (
                    <>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                      Delete Property
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// Inquiries Page
const OwnerInquiries: React.FC = () => {
  const { user, token } = useAuth();
  const [inquiries, setInquiries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [respondingId, setRespondingId] = useState<string | null>(null);
  const [responseText, setResponseText] = useState('');
  const [activeResponseId, setActiveResponseId] = useState<string | null>(null);
  const [deletingInquiryId, setDeletingInquiryId] = useState<string | null>(null);

  useEffect(() => {
    const fetchInquiries = async () => {
      if (!user?.id || !token) return;
      setLoading(true);
      setError(null);
      try {
        // Step 1: resolve owner record
        const ownerName = [user.firstName, user.lastName].filter(Boolean).join(' ') || user.email || '';
        const params = `?name=${encodeURIComponent(ownerName)}&email=${encodeURIComponent(user.email || '')}&phone=${encodeURIComponent(user.phone || '')}`;
        const ownerRes = await fetch(`${API_BASE_URL}/api/v1/accommodation/owners/user/${user.id}${params}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!ownerRes.ok) { setLoading(false); return; }
        const ownerData = await ownerRes.json();
        const ownerId = ownerData?.data?.id;
        if (!ownerId) { setLoading(false); return; }

        // Step 2: fetch inquiries for this owner
        const res = await fetch(`${API_BASE_URL}/api/v1/accommodation/inquiries/owner/${ownerId}?limit=50`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!res.ok) { setLoading(false); return; }
        const data = await res.json();
        setInquiries(data?.data?.inquiries || []);
      } catch (err) {
        console.error('Error fetching inquiries:', err);
        setError('Failed to load inquiries. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    fetchInquiries();
  }, [user?.id, user?.firstName, user?.lastName, user?.email, user?.phone, token]);

  const handleMarkResponded = async (inquiryId: string) => {
    if (!activeResponseId) {
      setActiveResponseId(inquiryId);
      setResponseText('');
      return;
    }
    setRespondingId(inquiryId);
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/accommodation/inquiries/${inquiryId}/respond`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ owner_response: responseText, status: 'responded' })
      });
      if (res.ok) {
        setInquiries(prev => prev.map(i => i.id === inquiryId ? { ...i, status: 'responded', owner_response: responseText } : i));
        setActiveResponseId(null);
        setResponseText('');
      }
    } catch (err) {
      console.error('Error responding to inquiry:', err);
    } finally {
      setRespondingId(null);
    }
  };

  const handleDeleteInquiry = async (inquiryId: string) => {
    if (!window.confirm('Delete this inquiry? This cannot be undone.')) return;
    setDeletingInquiryId(inquiryId);
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/accommodation/inquiries/${inquiryId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setInquiries(prev => prev.filter(i => i.id !== inquiryId));
      }
    } catch (err) {
      console.error('Error deleting inquiry:', err);
    } finally {
      setDeletingInquiryId(null);
    }
  };

  const statusColors: Record<string, string> = {
    pending: 'bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300 dark:bg-amber-900/30 dark:text-amber-400',
    responded: 'bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300 dark:bg-green-900/30 dark:text-green-400',
    scheduled: 'bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 dark:bg-blue-900/30 dark:text-blue-400',
    completed: 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 dark:bg-gray-700 dark:text-gray-400',
    cancelled: 'bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400 dark:bg-red-900/30 dark:text-red-400',
  };

  const typeLabels: Record<string, string> = {
    visit_request: '🏠 Visit Request',
    booking: '📋 Booking',
    information: '💬 Information',
    callback: '📞 Callback',
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Inquiries</h1>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-8 h-8 border-4 border-indigo-500 border-t dark:border-gray-700-transparent rounded-full animate-spin" />
        </div>
      ) : error ? (
        <div className="bg-red-50 dark:bg-red-900/20 border dark:border-gray-700 border-red-200 dark:border-red-800 rounded-xl p-6 text-center text-red-600 dark:text-red-400">
          {error}
        </div>
      ) : inquiries.length === 0 ? (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700 p-12 text-center">
          <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-3xl">💬</span>
          </div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">No Inquiries Yet</h3>
          <p className="text-gray-500 dark:text-gray-400">When students send queries about your properties, they'll appear here.</p>
        </div>
      ) : (
        <>
          {/* Summary bar */}
          <div className="flex items-center gap-4 mb-5 text-sm">
            <span className="font-medium text-gray-700 dark:text-gray-300">{inquiries.length} total</span>
            <span className="text-amber-600 dark:text-amber-400 font-medium">
              {inquiries.filter(i => i.status === 'pending').length} pending
            </span>
            <span className="text-green-600 dark:text-green-400 font-medium">
              {inquiries.filter(i => i.status === 'responded').length} responded
            </span>
          </div>

          <div className="space-y-4">
            {inquiries.map((inquiry: any) => {
              const name = inquiry.guest_name || 'Unknown Student';
              const phone = inquiry.guest_phone || '';
              const email = inquiry.guest_email || '';
              const property = inquiry.property?.property_name || 'Property';
              const city = inquiry.property?.city || '';
              const initial = name.charAt(0).toUpperCase();

              return (
                <div key={inquiry.id} className="bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 border-gray-100 dark:border-gray-700 p-5">
                  {/* Header row */}
                  <div className="flex items-start justify-between gap-4 mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-indigo-100 dark:bg-indigo-900/40 rounded-full flex items-center justify-center text-indigo-600 dark:text-indigo-300 font-bold text-sm flex-shrink-0">
                        {initial}
                      </div>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-semibold text-gray-900 dark:text-white text-sm">{name}</p>
                          <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${statusColors[inquiry.status] || 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400'}`}>
                            {inquiry.status?.charAt(0).toUpperCase() + inquiry.status?.slice(1)}
                          </span>
                          <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400">
                            {typeLabels[inquiry.inquiry_type] || inquiry.inquiry_type}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                          📍 {property}{city ? `, ${city}` : ''} · {inquiry.created_at ? new Date(inquiry.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : ''}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Contact details */}
                  <div className="flex flex-wrap gap-3 mb-3 text-xs">
                    {phone && (
                      <span className="flex items-center gap-1 text-gray-600 dark:text-gray-300 bg-gray-50 dark:bg-gray-700 px-2 py-1 rounded-lg">
                        📞 {phone}
                      </span>
                    )}
                    {email && (
                      <span className="flex items-center gap-1 text-gray-600 dark:text-gray-300 bg-gray-50 dark:bg-gray-700 px-2 py-1 rounded-lg">
                        ✉️ {email}
                      </span>
                    )}
                    {inquiry.preferred_visit_date && (
                      <span className="flex items-center gap-1 text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20 px-2 py-1 rounded-lg">
                        📅 Visit: {new Date(inquiry.preferred_visit_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                        {inquiry.preferred_time_slot && ` · ${inquiry.preferred_time_slot}`}
                      </span>
                    )}
                  </div>

                  {/* Message */}
                  <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3 mb-3">
                    <p className="text-sm text-gray-700 dark:text-gray-200 leading-relaxed">"{inquiry.message}"</p>
                  </div>

                  {/* Owner response (if already responded) */}
                  {inquiry.owner_response && (
                    <div className="bg-indigo-50 dark:bg-indigo-900/20 border-l dark:border-gray-700-4 border-indigo-400 rounded-r-lg p-3 mb-3">
                      <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 mb-1">Your Response</p>
                      <p className="text-sm text-gray-700 dark:text-gray-300">{inquiry.owner_response}</p>
                    </div>
                  )}

                  {/* Inline response box */}
                  {activeResponseId === inquiry.id && (
                    <div className="mb-3">
                      <textarea
                        rows={2}
                        value={responseText}
                        onChange={e => setResponseText(e.target.value)}
                        placeholder="Type your response to this inquiry..."
                        className="w-full px-3 py-2 text-sm border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 resize-none dark:bg-gray-900 dark:text-white"
                      />
                    </div>
                  )}

                  {/* Action buttons */}
                  <div className="flex flex-wrap items-center gap-2 mt-2">
                    {phone && (
                      <a
                        href={`tel:${phone}`}
                        className="px-3 py-1.5 bg-green-600 text-white rounded-lg hover:bg-green-700 text-xs font-medium flex items-center gap-1"
                      >
                        📞 Call
                      </a>
                    )}
                    {phone && (
                      <a
                        href={`https://wa.me/91${phone.replace(/\D/g, '')}`}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3 py-1.5 bg-[#25D366] text-white rounded-lg hover:bg-[#1fb855] text-xs font-medium flex items-center gap-1"
                      >
                        💬 WhatsApp
                      </a>
                    )}
                    {email && (
                      <a
                        href={`mailto:${email}`}
                        className="px-3 py-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-xs font-medium flex items-center gap-1"
                      >
                        ✉️ Email
                      </a>
                    )}
                    {inquiry.status !== 'responded' && inquiry.status !== 'completed' && (
                      activeResponseId === inquiry.id ? (
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleMarkResponded(inquiry.id)}
                            disabled={!responseText.trim() || respondingId === inquiry.id}
                            className="px-3 py-1.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-xs font-medium disabled:opacity-50 flex items-center gap-1"
                          >
                            {respondingId === inquiry.id ? '...' : '✅ Send Response'}
                          </button>
                          <button
                            onClick={() => { setActiveResponseId(null); setResponseText(''); }}
                            className="px-3 py-1.5 text-gray-500 dark:text-gray-400 text-xs hover:text-gray-700 dark:text-gray-300"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setActiveResponseId(inquiry.id)}
                          className="px-3 py-1.5 border dark:border-gray-700 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700 text-xs font-medium"
                        >
                          ✍️ Respond
                        </button>
                      )
                    )}
                    {/* Delete button — always visible to owner */}
                    <button
                      onClick={() => handleDeleteInquiry(inquiry.id)}
                      disabled={deletingInquiryId === inquiry.id}
                      title="Delete inquiry"
                      className="ml-auto px-3 py-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 dark:bg-red-900/30 dark:hover:bg-red-900/20 border dark:border-gray-700 border-red-200 dark:border-red-800 rounded-lg text-xs font-medium disabled:opacity-50 flex items-center gap-1"
                    >
                      {deletingInquiryId === inquiry.id ? (
                        <svg className="w-3.5 h-3.5 animate-spin" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                        </svg>
                      ) : (
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      )}
                      Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};

// Bookings Page
const OwnerBookings: React.FC = () => {
  const { user, token } = useAuth();
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    const fetchBookings = async () => {
      if (!user?.id || !token) return;
      setLoading(true);
      setError(null);
      try {
        // Step 1: resolve owner record
        const ownerName = [user.firstName, user.lastName].filter(Boolean).join(' ') || user.email || '';
        const params = `?name=${encodeURIComponent(ownerName)}&email=${encodeURIComponent(user.email || '')}&phone=${encodeURIComponent(user.phone || '')}`;
        const ownerRes = await fetch(`${API_BASE_URL}/api/v1/accommodation/owners/user/${user.id}${params}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!ownerRes.ok) { setLoading(false); return; }
        const ownerData = await ownerRes.json();
        const ownerId = ownerData?.data?.id;
        if (!ownerId) { setLoading(false); return; }

        // Step 2: fetch bookings for this owner
        const res = await fetch(`${API_BASE_URL}/api/v1/accommodation/bookings/owner/${ownerId}?limit=50`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!res.ok) { setLoading(false); return; }
        const data = await res.json();
        setBookings(data?.data?.bookings || []);
      } catch (err) {
        console.error('Error fetching bookings:', err);
        setError('Failed to load bookings. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    fetchBookings();
  }, [user?.id, user?.firstName, user?.lastName, user?.email, user?.phone, token]);

  const handleUpdateStatus = async (bookingId: string, status: string) => {
    setUpdatingId(bookingId);
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/accommodation/bookings/${bookingId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ booking_status: status })
      });
      if (res.ok) {
        setBookings(prev => prev.map(b => b.id === bookingId ? { ...b, booking_status: status } : b));
      }
    } catch (err) {
      console.error('Error updating booking:', err);
    } finally {
      setUpdatingId(null);
    }
  };

  const statusColors: Record<string, string> = {
    pending:   'bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300 dark:bg-amber-900/30 dark:text-amber-400',
    confirmed: 'bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 dark:bg-blue-900/30 dark:text-blue-400',
    active:    'bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300 dark:bg-green-900/30 dark:text-green-400',
    completed: 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 dark:bg-gray-700 dark:text-gray-400',
    cancelled: 'bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400 dark:bg-red-900/30 dark:text-red-400',
    rejected:  'bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400 dark:bg-red-900/30 dark:text-red-400',
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Bookings</h1>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-8 h-8 border-4 border-indigo-500 border-t dark:border-gray-700-transparent rounded-full animate-spin" />
        </div>
      ) : error ? (
        <div className="bg-red-50 dark:bg-red-900/20 border dark:border-gray-700 border-red-200 dark:border-red-800 rounded-xl p-6 text-center text-red-600 dark:text-red-400">
          {error}
        </div>
      ) : bookings.length === 0 ? (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700 p-12 text-center">
          <div className="w-16 h-16 bg-purple-100 dark:bg-purple-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-3xl">📋</span>
          </div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">No Bookings Yet</h3>
          <p className="text-gray-500 dark:text-gray-400">When students book rooms at your properties, they'll appear here.</p>
        </div>
      ) : (
        <>
          {/* Summary bar */}
          <div className="flex flex-wrap items-center gap-4 mb-5 text-sm">
            <span className="font-medium text-gray-700 dark:text-gray-300">{bookings.length} total</span>
            {['pending','confirmed','active','completed','cancelled'].map(s => {
              const count = bookings.filter(b => b.booking_status === s).length;
              if (count === 0) return null;
              return (
                <span key={s} className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusColors[s]}`}>
                  {count} {s}
                </span>
              );
            })}
          </div>

          <div className="space-y-4">
            {bookings.map((booking: any) => {
              const propertyName = booking.property?.property_name || 'Property';
              const city = booking.property?.city || '';

              return (
                <div key={booking.id} className="bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 border-gray-100 dark:border-gray-700 p-5">
                  {/* Header */}
                  <div className="flex items-start justify-between gap-4 mb-3">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <p className="font-semibold text-gray-900 dark:text-white text-sm">
                          Booking #{booking.booking_number}
                        </p>
                        <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${statusColors[booking.booking_status] || 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400'}`}>
                          {booking.booking_status?.charAt(0).toUpperCase() + booking.booking_status?.slice(1)}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        📍 {propertyName}{city ? `, ${city}` : ''} · Booked {booking.created_at ? new Date(booking.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : ''}
                      </p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="font-bold text-indigo-600 dark:text-indigo-400 text-lg">₹{Number(booking.monthly_rent).toLocaleString()}</p>
                      <p className="text-xs text-gray-400">/ month</p>
                    </div>
                  </div>

                  {/* Booking details grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-4">
                    <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-2.5">
                      <p className="text-xs text-gray-500 dark:text-gray-400">Check-in</p>
                      <p className="text-sm font-medium text-gray-800 dark:text-white">
                        {booking.check_in_date ? new Date(booking.check_in_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}
                      </p>
                    </div>
                    {booking.occupancy_type && (
                      <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-2.5">
                        <p className="text-xs text-gray-500 dark:text-gray-400">Room Type</p>
                        <p className="text-sm font-medium text-gray-800 dark:text-white capitalize">
                          {booking.occupancy_type.replace(/_/g, ' ')}
                        </p>
                      </div>
                    )}
                    <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-2.5">
                      <p className="text-xs text-gray-500 dark:text-gray-400">Security Deposit</p>
                      <p className="text-sm font-medium text-gray-800 dark:text-white">
                        ₹{Number(booking.security_deposit || 0).toLocaleString()}
                      </p>
                    </div>
                    <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-2.5">
                      <p className="text-xs text-gray-500 dark:text-gray-400">Payment</p>
                      <p className={`text-sm font-medium ${booking.payment_status === 'paid' ? 'text-green-600 dark:text-green-400' : 'text-amber-600 dark:text-amber-400'}`}>
                        {booking.payment_status?.charAt(0).toUpperCase() + booking.payment_status?.slice(1)}
                      </p>
                    </div>
                    {booking.student_notes && (
                      <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-2.5 col-span-2">
                        <p className="text-xs text-gray-500 dark:text-gray-400">Student Note</p>
                        <p className="text-sm text-gray-700 dark:text-gray-200">{booking.student_notes}</p>
                      </div>
                    )}
                  </div>

                  {/* Owner actions for pending bookings */}
                  {booking.booking_status === 'pending' && (
                    <div className="flex items-center gap-2 pt-3 border-t dark:border-gray-700 border-gray-100 dark:border-gray-700">
                      <span className="text-xs text-gray-500 dark:text-gray-400 mr-auto">Awaiting your approval</span>
                      <button
                        onClick={() => handleUpdateStatus(booking.id, 'confirmed')}
                        disabled={updatingId === booking.id}
                        className="px-4 py-1.5 bg-green-600 text-white rounded-lg hover:bg-green-700 text-xs font-medium disabled:opacity-50"
                      >
                        {updatingId === booking.id ? '...' : '✅ Confirm'}
                      </button>
                      <button
                        onClick={() => handleUpdateStatus(booking.id, 'rejected')}
                        disabled={updatingId === booking.id}
                        className="px-4 py-1.5 bg-red-500 text-white rounded-lg hover:bg-red-600 text-xs font-medium disabled:opacity-50"
                      >
                        ❌ Reject
                      </button>
                    </div>
                  )}

                  {/* Mark as completed for active bookings */}
                  {booking.booking_status === 'active' && (
                    <div className="flex items-center justify-end pt-3 border-t dark:border-gray-700 border-gray-100 dark:border-gray-700">
                      <button
                        onClick={() => handleUpdateStatus(booking.id, 'completed')}
                        disabled={updatingId === booking.id}
                        className="px-4 py-1.5 bg-gray-600 text-white rounded-lg hover:bg-gray-700 text-xs font-medium disabled:opacity-50"
                      >
                        {updatingId === booking.id ? '...' : '🏁 Mark Completed'}
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};

// Reviews Page
const OwnerReviews: React.FC = () => {
  const { user, token } = useAuth();
  const [loading, setLoading] = useState(true);
  const [reviews, setReviews] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchReviews = async () => {
      if (!user?.id || !token) return;
      setLoading(true);
      setError(null);
      try {
        // Step 1: Get owner record
        const ownerName = [user.firstName, user.lastName].filter(Boolean).join(' ') || user.email || '';
        const params = `?name=${encodeURIComponent(ownerName)}&email=${encodeURIComponent(user.email || '')}&phone=${encodeURIComponent(user.phone || '')}`;
        const ownerRes = await fetch(`${API_BASE_URL}/api/v1/accommodation/owners/user/${user.id}${params}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!ownerRes.ok) { setLoading(false); return; }
        const ownerData = await ownerRes.json();
        const ownerId = ownerData?.data?.id;
        if (!ownerId) { setLoading(false); return; }

        // Step 2: Get all properties for this owner
        const propRes = await fetch(`${API_BASE_URL}/api/v1/accommodation/owners/${ownerId}/properties`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!propRes.ok) { setLoading(false); return; }
        const propData = await propRes.json();
        const properties: any[] = propData?.data?.properties || [];

        if (properties.length === 0) { setLoading(false); return; }

        // Step 3: Fetch reviews for each property in parallel
        const reviewArrays = await Promise.all(
          properties.map(async (prop: any) => {
            try {
              const text = await fetch(
                `${API_BASE_URL}/api/v1/accommodation/reviews/property/${prop.id}?limit=50`,
                { headers: { 'Authorization': `Bearer ${token}` } }
              ).then(r => r.text());
              const data = JSON.parse(text);
              const propReviews = data?.data?.reviews || [];
              return propReviews.map((r: any) => ({ ...r, property_name: prop.property_name, property_id: prop.id }));
            } catch { return []; }
          })
        );

        const allReviews = reviewArrays.flat().sort(
          (a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
        setReviews(allReviews);
      } catch (err) {
        console.error('Error fetching owner reviews:', err);
        setError('Failed to load reviews. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    fetchReviews();
  }, [user?.id, user?.firstName, user?.lastName, user?.email, user?.phone, token]);

  const avgRating = reviews.length > 0
    ? (reviews.reduce((sum, r) => sum + (r.overall_rating || 0), 0) / reviews.length).toFixed(1)
    : '0.0';

  const renderStars = (rating: number) => (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map(s => (
        <svg key={s} className={`w-4 h-4 ${s <= Math.round(rating) ? 'text-yellow-400' : 'text-gray-300 dark:text-gray-600 dark:text-gray-400'}`} fill="currentColor" viewBox="0 0 20 20">
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  );

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Reviews</h1>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-8 h-8 border-4 border-indigo-500 border-t dark:border-gray-700-transparent rounded-full animate-spin" />
        </div>
      ) : error ? (
        <div className="bg-red-50 dark:bg-red-900/20 border dark:border-gray-700 border-red-200 dark:border-red-800 rounded-xl p-6 text-center text-red-600 dark:text-red-400">
          {error}
        </div>
      ) : reviews.length === 0 ? (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700 p-12 text-center">
          <div className="w-16 h-16 bg-yellow-100 dark:bg-yellow-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-3xl">⭐</span>
          </div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">No Reviews Yet</h3>
          <p className="text-gray-500 dark:text-gray-400">When students review your properties, they'll appear here.</p>
        </div>
      ) : (
        <>
          {/* Summary Card */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
            <div className="bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 border-gray-100 dark:border-gray-700 p-5 text-center">
              <p className="text-4xl font-bold text-indigo-600 dark:text-indigo-400 mb-1">{avgRating}</p>
              {renderStars(parseFloat(avgRating))}
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Average Rating</p>
            </div>
            <div className="bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 border-gray-100 dark:border-gray-700 p-5 text-center">
              <p className="text-4xl font-bold text-indigo-600 dark:text-indigo-400 mb-1">{reviews.length}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-5">Total Reviews</p>
            </div>
            <div className="bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 border-gray-100 dark:border-gray-700 p-5 text-center">
              <p className="text-4xl font-bold text-indigo-600 dark:text-indigo-400 mb-1">
                {reviews.filter(r => r.overall_rating >= 4).length}
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-5">Positive Reviews (4★+)</p>
            </div>
          </div>

          {/* Reviews List */}
          <div className="space-y-4">
            {reviews.map((review: any) => (
              <div key={review.id} className="bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 border-gray-100 dark:border-gray-700 p-5">
                <div className="flex items-start justify-between gap-4 mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-indigo-100 dark:bg-indigo-900/40 rounded-full flex items-center justify-center text-indigo-600 dark:text-indigo-300 font-bold text-sm flex-shrink-0">
                      {(review.review_title || 'S')?.charAt(0)?.toUpperCase()}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900 dark:text-white text-sm">
                        {review.review_title || 'Anonymous Student'}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {review.property_name} · {review.created_at ? new Date(review.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : ''}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 bg-yellow-50 dark:bg-yellow-900/20 px-2 py-1 rounded-lg flex-shrink-0">
                    <svg className="w-4 h-4 text-yellow-500" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                    <span className="font-bold text-yellow-700 dark:text-yellow-400 text-sm">{review.overall_rating}</span>
                  </div>
                </div>

                {review.review_text && (
                  <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed mb-3">{review.review_text}</p>
                )}

                {/* Sub-ratings */}
                {(review.cleanliness_rating || review.location_rating || review.value_rating || review.amenities_rating) && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3">
                    {[
                      { label: 'Cleanliness', val: review.cleanliness_rating },
                      { label: 'Location', val: review.location_rating },
                      { label: 'Value', val: review.value_rating },
                      { label: 'Amenities', val: review.amenities_rating },
                    ].filter(x => x.val).map(({ label, val }) => (
                      <div key={label} className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-2 text-center">
                        <p className="text-xs text-gray-500 dark:text-gray-400">{label}</p>
                        <p className="font-semibold text-gray-900 dark:text-white text-sm">{val} ⭐</p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Owner response (if any) */}
                {review.owner_response && (
                  <div className="mt-3 bg-indigo-50 dark:bg-indigo-900/20 border-l dark:border-gray-700-4 border-indigo-400 rounded-r-lg p-3">
                    <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 mb-1">Your Response</p>
                    <p className="text-sm text-gray-700 dark:text-gray-300">{review.owner_response}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

// Settings Page
const OwnerSettings: React.FC = () => {
  const { user, token } = useAuth();
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [form, setForm] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    phone: user?.phone || '',
    email: user?.email || '',
    bio: '',
  });

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/v1/profile`, {
          headers: { 'Authorization': `Bearer ${token}` },
        });
        const data = await res.json();
        if (data.success && data.data?.profile) {
          const p = data.data.profile;
          setForm(f => ({
            ...f,
            firstName: p.firstName || f.firstName,
            lastName: p.lastName || f.lastName,
            phone: p.phone || f.phone,
            bio: p.bio || '',
          }));
        }
      } catch { /* use defaults from auth */ }
      setLoading(false);
    };
    fetchProfile();
  }, [token]);

  const handleSave = async () => {
    setSaving(true);
    setMessage(null);
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/profile`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          firstName: form.firstName,
          lastName: form.lastName,
          phone: form.phone,
          bio: form.bio,
        }),
      });
      const data = await response.json();
      if (data.success) {
        setMessage({ type: 'success', text: 'Profile updated successfully!' });
      } else if (response.status === 404) {
        // Profile doesn't exist yet, create it
        const createRes = await fetch(`${API_BASE_URL}/api/v1/profile`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify({
            firstName: form.firstName,
            lastName: form.lastName,
            phone: form.phone,
            bio: form.bio,
          }),
        });
        const createData = await createRes.json();
        if (createData.success) {
          setMessage({ type: 'success', text: 'Profile saved successfully!' });
        } else {
          setMessage({ type: 'error', text: createData.message || 'Failed to save profile' });
        }
      } else {
        setMessage({ type: 'error', text: data.message || 'Failed to update profile' });
      }
    } catch {
      setMessage({ type: 'error', text: 'Network error. Please try again.' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="p-6 flex justify-center items-center min-h-[200px]">
        <div className="w-8 h-8 border-4 border-indigo-600 border-t dark:border-gray-700-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Settings</h1>

      <div className="max-w-2xl space-y-6">
        {message && (
          <div className={`p-4 rounded-lg text-sm font-medium ${
            message.type === 'success' ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300 border dark:border-gray-700 border-green-200 dark:border-green-800' : 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 border dark:border-gray-700 border-red-200 dark:border-red-800'
          }`}>
            {message.text}
          </div>
        )}

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700 p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Profile Information</h2>
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">First Name</label>
                <input type="text" value={form.firstName} onChange={e => setForm(f => ({ ...f, firstName: e.target.value }))} placeholder="First name" className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-900 dark:text-white" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Last Name</label>
                <input type="text" value={form.lastName} onChange={e => setForm(f => ({ ...f, lastName: e.target.value }))} placeholder="Last name" className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-900 dark:text-white" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Phone Number</label>
              <input type="tel" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} placeholder="10-digit mobile number" className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-900 dark:text-white" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
              <input type="email" value={form.email} disabled placeholder="your@email.com" className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-900 text-gray-500 dark:text-gray-400 cursor-not-allowed" />
              <p className="text-xs text-gray-400 mt-1">Email cannot be changed</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Bio</label>
              <textarea rows={3} value={form.bio} onChange={e => setForm(f => ({ ...f, bio: e.target.value }))} placeholder="Tell us about yourself" className="w-full px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-900 dark:text-white" />
            </div>
            <button
              onClick={handleSave}
              disabled={saving}
              className="px-6 py-2 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 disabled:opacity-50 flex items-center gap-2"
            >
              {saving && <div className="w-4 h-4 border-2 border-white border-t dark:border-gray-700-transparent rounded-full animate-spin" />}
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700 p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Verification Status</h2>
          <div className="flex items-center gap-3 p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
            <span className="text-2xl">✅</span>
            <div>
              <p className="font-medium text-green-700 dark:text-green-300">Verified Owner</p>
              <p className="text-sm text-green-600 dark:text-green-400">Your identity and property have been verified</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Sidebar Navigation
const Sidebar: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
  const location = useLocation();
  const { user, logout } = useAuth();

  const navItems = [
    { name: 'Dashboard', path: '/pg-owner', icon: DashboardIcon },
    { name: 'My Properties', path: '/pg-owner/properties', icon: PropertyIcon },
    { name: 'Inquiries', path: '/pg-owner/inquiries', icon: InquiryIcon },
    { name: 'Bookings', path: '/pg-owner/bookings', icon: BookingIcon },
    { name: 'Reviews', path: '/pg-owner/reviews', icon: ReviewIcon },
    { name: 'Settings', path: '/pg-owner/settings', icon: SettingsIcon },
  ];

  const isActive = (path: string) => location.pathname === path;

  return (
    <>
      {/* Mobile Overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-40 lg:hidden"
            onClick={onClose}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside className={`fixed lg:sticky top-0 h-screen inset-y-0 left-0 w-64 bg-white dark:bg-gray-800 border-r dark:border-gray-700 border-gray-200 dark:border-gray-700 z-50 transform transition-transform lg:transform-none flex flex-col flex-shrink-0 ${
        isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      }`}>
        {/* Logo */}
        <div className="p-6 border-b dark:border-gray-700 border-gray-200 dark:border-gray-700">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center">
              <span className="text-white font-bold">C</span>
            </div>
            <div>
              <p className="font-bold text-gray-900 dark:text-white">CareerPilot</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">PG Owner Portal</p>
            </div>
          </Link>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => (
            <Link
              key={item.name}
              to={item.path}
              onClick={onClose}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                isActive(item.path)
                  ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300'
                  : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700'
              }`}
            >
              <item.icon />
              <span className="font-medium">{item.name}</span>
            </Link>
          ))}
        </nav>

        {/* User Info + Sign Out */}
        <div className="absolute bottom-0 left-0 right-0 p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-100 dark:bg-indigo-900/40 rounded-full flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-bold">
              {user?.firstName?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium text-gray-900 dark:text-white truncate">{user?.firstName ? `${user.firstName} ${user.lastName || ''}` : 'User'}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400 truncate">{user?.email || ''}</p>
            </div>
            <button
              onClick={() => logout()}
              className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 dark:bg-red-900/30 dark:hover:bg-red-900/20 rounded-lg transition-colors"
              title="Sign Out"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};

// Main Layout
const PGOwnerLayout: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user } = useAuth();
  const location = useLocation();

  // Check if user is verified
  const isVerified = user?.pgOwnerVerified === true;
  const applicationStatus = user?.pgOwnerApplicationStatus;
  const isOnboardingPage = location.pathname === '/pg-owner/onboarding';

  // Onboarding page renders without the portal layout (no sidebar)
  if (isOnboardingPage) {
    return <PGOwnerOnboarding />;
  }

  // If not verified, show pending state or redirect to onboarding
  if (!isVerified) {
    // If application is pending, show pending message
    if (applicationStatus === 'pending') {
      return (
        <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl dark:shadow-gray-900/40 p-8 max-w-md text-center">
            <div className="w-20 h-20 bg-yellow-100 dark:bg-yellow-900/40 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-10 h-10 text-yellow-600 dark:text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Application Under Review</h2>
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              Your PG owner application is being reviewed by our team. This usually takes 2-3 business days. We'll notify you via email once it's approved.
            </p>
            <Link
              to="/"
              className="inline-block px-6 py-3 bg-gradient-to-r from-orange-500 to-amber-600 text-white rounded-xl font-medium hover:from-orange-600 hover:to-amber-700 transition-all"
            >
              Return to Home
            </Link>
          </div>
        </div>
      );
    }

    // If application was rejected
    if (applicationStatus === 'rejected') {
      return (
        <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl dark:shadow-gray-900/40 p-8 max-w-md text-center">
            <div className="w-20 h-20 bg-red-100 dark:bg-red-900/40 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-10 h-10 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Application Not Approved</h2>
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              Unfortunately, your PG owner application was not approved. Please contact our support team for more information.
            </p>
            <div className="flex gap-3 justify-center">
              <Link
                to="/"
                className="px-6 py-3 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-xl font-medium hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 transition-all"
              >
                Return to Home
              </Link>
              <Link
                to="/pg-owner/onboarding"
                className="px-6 py-3 bg-gradient-to-r from-orange-500 to-amber-600 text-white rounded-xl font-medium hover:from-orange-600 hover:to-amber-700 transition-all"
              >
                Apply Again
              </Link>
            </div>
          </div>
        </div>
      );
    }

    // No application submitted yet, redirect to onboarding
    return <Navigate to="/pg-owner/onboarding" replace />;
  }

  return (
    <div className="h-screen bg-gray-50 dark:bg-gray-900 flex overflow-hidden">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col">
        {/* Top Bar */}
        <header className="bg-white dark:bg-gray-800 border-b dark:border-gray-700 border-gray-200 dark:border-gray-700 px-6 py-4 flex items-center justify-between lg:justify-end">
          <button
            onClick={() => setSidebarOpen(true)}
            aria-label="Open navigation menu"
         className="lg:hidden p-2 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-lg"
          >
            <MenuIcon />
          </button>

          <div className="flex items-center gap-4">
            <Link
              to="/accommodation"
              className="text-gray-600 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-300 dark:text-indigo-400 text-sm font-medium"
            >
              View Public Site →
            </Link>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto">
          <Routes>
            <Route path="/" element={<OwnerDashboard />} />
            <Route path="/properties" element={<OwnerProperties />} />
            <Route path="/properties/new" element={<AddPropertyPage />} />
            <Route path="/properties/:propertyId/edit" element={<PropertyEditPage />} />
            <Route path="/inquiries" element={<OwnerInquiries />} />
            <Route path="/bookings" element={<OwnerBookings />} />
            <Route path="/reviews" element={<OwnerReviews />} />
            <Route path="/settings" element={<OwnerSettings />} />
            <Route path="/onboarding" element={<PGOwnerOnboarding />} />
          </Routes>
        </main>
      </div>
    </div>
  );
};

export { PGOwnerLayout };
export default PGOwnerLayout;
