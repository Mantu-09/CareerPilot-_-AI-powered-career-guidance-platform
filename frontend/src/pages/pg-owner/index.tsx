import React, { useState } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';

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
  const stats = [
    { label: 'Total Properties', value: '3', change: '+1 this month', color: 'bg-blue-500' },
    { label: 'Active Inquiries', value: '12', change: '5 new today', color: 'bg-green-500' },
    { label: 'Total Bookings', value: '45', change: '+8 this month', color: 'bg-purple-500' },
    { label: 'Avg Rating', value: '4.5', change: '★★★★☆', color: 'bg-yellow-500' },
  ];

  const recentInquiries = [
    { id: 1, name: 'Rohit Kumar', property: 'Green Valley PG', date: '2 hours ago', status: 'new' },
    { id: 2, name: 'Priya Singh', property: 'Green Valley PG', date: '5 hours ago', status: 'replied' },
    { id: 3, name: 'Amit Sharma', property: 'Sunshine Hostel', date: '1 day ago', status: 'new' },
  ];

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Dashboard</h1>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, idx) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="bg-white rounded-xl p-6 shadow-sm border border-gray-100"
          >
            <div className={`w-10 h-10 ${stat.color} rounded-lg flex items-center justify-center mb-4`}>
              <span className="text-white text-xl">📊</span>
            </div>
            <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
            <p className="text-gray-500">{stat.label}</p>
            <p className="text-sm text-green-600 mt-1">{stat.change}</p>
          </motion.div>
        ))}
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Recent Inquiries</h2>
          <div className="space-y-4">
            {recentInquiries.map((inquiry) => (
              <div key={inquiry.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900">{inquiry.name}</p>
                  <p className="text-sm text-gray-500">{inquiry.property}</p>
                </div>
                <div className="text-right">
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                    inquiry.status === 'new' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'
                  }`}>
                    {inquiry.status}
                  </span>
                  <p className="text-xs text-gray-400 mt-1">{inquiry.date}</p>
                </div>
              </div>
            ))}
          </div>
          <Link to="/pg-owner/inquiries" className="block text-center text-indigo-600 font-medium mt-4 hover:underline">
            View All Inquiries →
          </Link>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="space-y-3">
            <Link
              to="/pg-owner/properties/new"
              className="flex items-center gap-3 p-4 bg-indigo-50 rounded-lg hover:bg-indigo-100 transition-colors"
            >
              <span className="text-2xl">➕</span>
              <div>
                <p className="font-medium text-indigo-700">Add New Property</p>
                <p className="text-sm text-indigo-600">List your PG or Hostel</p>
              </div>
            </Link>
            <Link
              to="/pg-owner/inquiries"
              className="flex items-center gap-3 p-4 bg-green-50 rounded-lg hover:bg-green-100 transition-colors"
            >
              <span className="text-2xl">💬</span>
              <div>
                <p className="font-medium text-green-700">Respond to Inquiries</p>
                <p className="text-sm text-green-600">5 pending responses</p>
              </div>
            </Link>
            <Link
              to="/pg-owner/settings"
              className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <span className="text-2xl">⚙️</span>
              <div>
                <p className="font-medium text-gray-700">Profile Settings</p>
                <p className="text-sm text-gray-600">Update your information</p>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

// Properties List Page
const OwnerProperties: React.FC = () => {
  const properties = [
    {
      id: '1',
      name: 'Green Valley PG for Boys',
      type: 'PG',
      locality: 'Vijay Nagar',
      city: 'Delhi',
      status: 'active',
      views: 1250,
      inquiries: 45,
      availableBeds: 12
    },
    {
      id: '2',
      name: 'Sunshine Hostel',
      type: 'Hostel',
      locality: 'Koramangala',
      city: 'Bangalore',
      status: 'active',
      views: 890,
      inquiries: 28,
      availableBeds: 8
    }
  ];

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">My Properties</h1>
        <Link
          to="/pg-owner/properties/new"
          className="px-4 py-2 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700"
        >
          + Add Property
        </Link>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-4 text-left text-sm font-medium text-gray-500">Property</th>
              <th className="px-6 py-4 text-left text-sm font-medium text-gray-500">Location</th>
              <th className="px-6 py-4 text-left text-sm font-medium text-gray-500">Status</th>
              <th className="px-6 py-4 text-left text-sm font-medium text-gray-500">Views</th>
              <th className="px-6 py-4 text-left text-sm font-medium text-gray-500">Inquiries</th>
              <th className="px-6 py-4 text-left text-sm font-medium text-gray-500">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {properties.map((property) => (
              <tr key={property.id} className="hover:bg-gray-50">
                <td className="px-6 py-4">
                  <div>
                    <p className="font-medium text-gray-900">{property.name}</p>
                    <p className="text-sm text-gray-500">{property.type} • {property.availableBeds} beds available</p>
                  </div>
                </td>
                <td className="px-6 py-4 text-gray-600">{property.locality}, {property.city}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                    property.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                  }`}>
                    {property.status}
                  </span>
                </td>
                <td className="px-6 py-4 text-gray-600">{property.views}</td>
                <td className="px-6 py-4 text-gray-600">{property.inquiries}</td>
                <td className="px-6 py-4">
                  <div className="flex gap-2">
                    <Link to={`/pg-owner/properties/${property.id}/edit`} className="text-indigo-600 hover:underline text-sm">
                      Edit
                    </Link>
                    <Link to={`/accommodation/${property.id}`} target="_blank" className="text-gray-600 hover:underline text-sm">
                      View
                    </Link>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// Inquiries Page
const OwnerInquiries: React.FC = () => {
  const inquiries = [
    { id: 1, name: 'Rohit Kumar', phone: '9876543210', property: 'Green Valley PG', message: 'Looking for a single room with attached bathroom', date: '2 hours ago', status: 'new' },
    { id: 2, name: 'Priya Singh', phone: '9876543211', property: 'Green Valley PG', message: 'Need a double sharing room for 2 months', date: '5 hours ago', status: 'replied' },
    { id: 3, name: 'Amit Sharma', phone: '9876543212', property: 'Sunshine Hostel', message: 'Is food included in the rent?', date: '1 day ago', status: 'new' },
  ];

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Inquiries</h1>

      <div className="space-y-4">
        {inquiries.map((inquiry) => (
          <div key={inquiry.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <h3 className="font-semibold text-gray-900">{inquiry.name}</h3>
                  <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${
                    inquiry.status === 'new' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'
                  }`}>
                    {inquiry.status}
                  </span>
                </div>
                <p className="text-sm text-gray-500 mb-2">📍 {inquiry.property}</p>
                <p className="text-gray-700">{inquiry.message}</p>
              </div>
              <span className="text-sm text-gray-400">{inquiry.date}</span>
            </div>
            <div className="mt-4 flex gap-3">
              <a href={`tel:${inquiry.phone}`} className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm font-medium">
                📞 Call
              </a>
              <a href={`https://wa.me/91${inquiry.phone}`} target="_blank" rel="noreferrer" className="px-4 py-2 bg-[#25D366] text-white rounded-lg hover:bg-[#1fb855] text-sm font-medium">
                💬 WhatsApp
              </a>
              <button className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 text-sm font-medium">
                Mark as Responded
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// Bookings Page
const OwnerBookings: React.FC = () => {
  const bookings = [
    { id: 'BK001', tenant: 'Rahul Verma', property: 'Green Valley PG', room: 'Room 101', moveIn: '2024-02-01', rent: 10000, status: 'active' },
    { id: 'BK002', tenant: 'Sneha Patel', property: 'Green Valley PG', room: 'Room 102', moveIn: '2024-01-15', rent: 12000, status: 'active' },
    { id: 'BK003', tenant: 'Vikram Singh', property: 'Sunshine Hostel', room: 'Room 205', moveIn: '2024-01-01', rent: 8000, status: 'active' },
  ];

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Bookings</h1>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-4 text-left text-sm font-medium text-gray-500">Booking ID</th>
              <th className="px-6 py-4 text-left text-sm font-medium text-gray-500">Tenant</th>
              <th className="px-6 py-4 text-left text-sm font-medium text-gray-500">Property / Room</th>
              <th className="px-6 py-4 text-left text-sm font-medium text-gray-500">Move-in Date</th>
              <th className="px-6 py-4 text-left text-sm font-medium text-gray-500">Rent</th>
              <th className="px-6 py-4 text-left text-sm font-medium text-gray-500">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {bookings.map((booking) => (
              <tr key={booking.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 font-medium text-indigo-600">{booking.id}</td>
                <td className="px-6 py-4 text-gray-900">{booking.tenant}</td>
                <td className="px-6 py-4">
                  <p className="text-gray-900">{booking.property}</p>
                  <p className="text-sm text-gray-500">{booking.room}</p>
                </td>
                <td className="px-6 py-4 text-gray-600">{booking.moveIn}</td>
                <td className="px-6 py-4 font-semibold text-gray-900">₹{booking.rent.toLocaleString()}</td>
                <td className="px-6 py-4">
                  <span className="px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-700">
                    {booking.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// Settings Page
const OwnerSettings: React.FC = () => {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Settings</h1>

      <div className="max-w-2xl space-y-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Profile Information</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Owner Name</label>
              <input type="text" defaultValue="Rajesh Kumar" placeholder="Enter your name" className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
              <input type="tel" defaultValue="9876543210" placeholder="10-digit mobile number" className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input type="email" defaultValue="rajesh@example.com" placeholder="your@email.com" className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Bio</label>
              <textarea rows={3} defaultValue="Running quality PGs in Delhi NCR for 10+ years." placeholder="Tell us about yourself" className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
            </div>
            <button className="px-6 py-2 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700">
              Save Changes
            </button>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Verification Status</h2>
          <div className="flex items-center gap-3 p-4 bg-green-50 rounded-lg">
            <span className="text-2xl">✅</span>
            <div>
              <p className="font-medium text-green-700">Verified Owner</p>
              <p className="text-sm text-green-600">Your identity and documents have been verified</p>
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
  const { logout } = useAuth();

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
      <aside className={`fixed lg:static inset-y-0 left-0 w-64 bg-white border-r border-gray-200 z-50 transform transition-transform lg:transform-none ${
        isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      }`}>
        {/* Logo */}
        <div className="p-6 border-b border-gray-200">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center">
              <span className="text-white font-bold">C</span>
            </div>
            <div>
              <p className="font-bold text-gray-900">CareerPilot</p>
              <p className="text-xs text-gray-500">PG Owner Portal</p>
            </div>
          </Link>
        </div>

        {/* Navigation */}
        <nav className="p-4 space-y-1">
          {navItems.map((item) => (
            <Link
              key={item.name}
              to={item.path}
              onClick={onClose}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                isActive(item.path)
                  ? 'bg-indigo-50 text-indigo-700'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <item.icon />
              <span className="font-medium">{item.name}</span>
            </Link>
          ))}
        </nav>

        {/* User Info */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 font-bold">
              R
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium text-gray-900 truncate">Rajesh Kumar</p>
              <p className="text-sm text-gray-500 truncate">rajesh@example.com</p>
            </div>
          </div>
          <button
            onClick={() => logout()}
            className="mt-3 w-full px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg text-sm font-medium transition-colors"
          >
            Sign Out
          </button>
        </div>
      </aside>
    </>
  );
};

// Main Layout
const PGOwnerLayout: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col">
        {/* Top Bar */}
        <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between lg:justify-end">
          <button
            onClick={() => setSidebarOpen(true)}
            aria-label="Open navigation menu"
            className="lg:hidden p-2 hover:bg-gray-100 rounded-lg"
          >
            <MenuIcon />
          </button>

          <div className="flex items-center gap-4">
            <Link
              to="/accommodation"
              className="text-gray-600 hover:text-indigo-600 text-sm font-medium"
            >
              View Public Site →
            </Link>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-auto">
          <Routes>
            <Route path="/" element={<OwnerDashboard />} />
            <Route path="/properties" element={<OwnerProperties />} />
            <Route path="/inquiries" element={<OwnerInquiries />} />
            <Route path="/bookings" element={<OwnerBookings />} />
            <Route path="/reviews" element={<OwnerBookings />} />
            <Route path="/settings" element={<OwnerSettings />} />
          </Routes>
        </main>
      </div>
    </div>
  );
};

export { PGOwnerLayout };
export default PGOwnerLayout;
