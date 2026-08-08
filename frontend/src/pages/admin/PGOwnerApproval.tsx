import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Check,
  X,
  Eye,
  Clock,
  UserCheck,
  UserX,
  Mail,
  Phone,
  MapPin,
  FileText,
  Building2,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Download,
  Home,
  Users,
  UtensilsCrossed,
  IndianRupee,
  Bed
} from 'lucide-react';
import { API_BASE_URL } from '../../config/apiBaseUrl';

interface PGOwnerApplication {
  id: string;
  applicationNumber: string;
  name: string;
  email: string;
  phone: string;
  avatar?: string;
  pgName: string;
  pgType: 'boys' | 'girls' | 'co-ed';
  propertyType: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  landmark?: string;
  totalBeds: number;
  amenities: string[];
  foodIncluded: boolean;
  mealTypes: string[];
  roomTypes: string[];
  priceRangeMin: number;
  priceRangeMax: number;
  experience: number;
  ownerAadhar: string;
  bio: string;
  rules: string[];
  nearbyPlaces: string[];
  documents: {
    propertyProof?: string;
    aadharCopy?: string;
    photos?: string[];
    policeNoc?: string;
  };
  applicationDate: string;
  status: 'pending' | 'approved' | 'rejected' | 'under_review';
  reviewNotes?: string;
  reviewedBy?: string;
  reviewedAt?: string;
}

const PGOwnerApproval: React.FC = () => {
  const [applications, setApplications] = useState<PGOwnerApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [selectedApplication, setSelectedApplication] = useState<PGOwnerApplication | null>(null);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewAction, setReviewAction] = useState<'approve' | 'reject'>('approve');
  const [reviewNotes, setReviewNotes] = useState('');
  const [expandedRow, setExpandedRow] = useState<string | null>(null);

  const stats = {
    pending: applications.filter(a => a.status === 'pending').length,
    underReview: applications.filter(a => a.status === 'under_review').length,
    approved: applications.filter(a => a.status === 'approved').length,
    rejected: applications.filter(a => a.status === 'rejected').length
  };

  const fetchApplications = useCallback(async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(
        `${API_BASE_URL}/api/v1/admin/pg-owners/applications?status=${statusFilter === 'all' ? '' : statusFilter}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );
      
      if (response.ok) {
        const data = await response.json();
        if (data.success && data.data.applications) {
          // Map API response to match interface
          const mappedApplications: PGOwnerApplication[] = data.data.applications.map((app: any) => ({
            id: app.id,
            applicationNumber: app.applicationNumber || app.application_number,
            name: app.name,
            email: app.email,
            phone: app.phone || '',
            avatar: app.avatar,
            pgName: app.pgName || app.pg_name || '',
            pgType: app.pgType || app.pg_type || 'boys',
            propertyType: app.propertyType || app.property_type || '',
            address: app.address || '',
            city: app.city || '',
            state: app.state || '',
            pincode: app.pincode || '',
            landmark: app.landmark || '',
            totalBeds: app.totalBeds || app.total_beds || 0,
            amenities: app.amenities || [],
            foodIncluded: app.foodIncluded || app.food_included || false,
            mealTypes: app.mealTypes || app.meal_types || [],
            roomTypes: app.roomTypes || app.room_types || [],
            priceRangeMin: app.priceRangeMin || app.price_range_min || 0,
            priceRangeMax: app.priceRangeMax || app.price_range_max || 0,
            experience: app.experience || 0,
            ownerAadhar: app.ownerAadhar || app.owner_aadhar || '',
            bio: app.bio || '',
            rules: app.rules || [],
            nearbyPlaces: app.nearbyPlaces || app.nearby_places || [],
            documents: app.documents || {},
            applicationDate: app.createdAt?.split('T')[0] || new Date().toISOString().split('T')[0],
            status: app.status,
            reviewNotes: app.reviewNotes || app.review_notes,
            reviewedBy: app.reviewedByName || app.reviewed_by_name,
            reviewedAt: app.reviewedAt?.split('T')[0] || app.reviewed_at?.split('T')[0]
          }));
          setApplications(mappedApplications);
        }
      } else {
        console.error('Failed to fetch PG owner applications:', response.statusText);
        setApplications([]);
      }
    } catch (err) {
      console.error('Failed to fetch PG owner applications:', err);
      setApplications([]);
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  const handleReview = async () => {
    if (!selectedApplication) return;
    
    try {
      const token = localStorage.getItem('token');
      console.log('Reviewing PG owner application:', selectedApplication.id, 'Action:', reviewAction);
      
      const response = await fetch(
        `${API_BASE_URL}/api/v1/admin/pg-owners/applications/${selectedApplication.id}/review`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            action: reviewAction,
            reviewNotes
          })
        }
      );
      
      const data = await response.json();
      console.log('Review response:', data);
      
      if (response.ok && data.success) {
        // Update local state
        setApplications(prev => prev.map(app => 
          app.id === selectedApplication.id 
            ? { ...app, status: reviewAction === 'approve' ? 'approved' : 'rejected', reviewNotes }
            : app
        ));
        // Refresh applications to get updated data
        fetchApplications();
      } else {
        console.error('Failed to review PG owner application:', data.message);
        alert(`Failed to review application: ${data.message || 'Unknown error'}`);
      }
    } catch (err) {
      console.error('Failed to review PG owner application:', err);
      alert('Failed to review application. Please check if the server is running.');
    }
    
    setShowReviewModal(false);
    setSelectedApplication(null);
    setReviewNotes('');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 dark:bg-yellow-900/40 text-yellow-700 dark:text-yellow-300 border-yellow-200 dark:border-yellow-800';
      case 'under_review': return 'bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800';
      case 'approved': return 'bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300 border-green-200 dark:border-green-800';
      case 'rejected': return 'bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300 border-red-200 dark:border-red-800';
      default: return 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700';
    }
  };

  const getPGTypeLabel = (type: string) => {
    switch (type) {
      case 'boys': return 'Boys Only';
      case 'girls': return 'Girls Only';
      case 'co-ed': return 'Co-ed';
      default: return type;
    }
  };

  const getPGTypeColor = (type: string) => {
    switch (type) {
      case 'boys': return 'bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300';
      case 'girls': return 'bg-pink-100 dark:bg-pink-900/40 text-pink-700 dark:text-pink-300';
      case 'co-ed': return 'bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300';
      default: return 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300';
    }
  };

  const filteredApplications = applications.filter(app => {
    const matchesStatus = statusFilter === 'all' || app.status === statusFilter;
    const matchesSearch = app.name.toLowerCase().includes(search.toLowerCase()) ||
                         app.email.toLowerCase().includes(search.toLowerCase()) ||
                         app.pgName.toLowerCase().includes(search.toLowerCase()) ||
                         app.city.toLowerCase().includes(search.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <Building2 className="w-7 h-7 text-orange-600 dark:text-orange-400" />
          PG Owner Approval
        </h1>
        <p className="text-gray-600 dark:text-gray-400">Review and approve PG owner applications</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 border-gray-200 dark:border-gray-700 p-4"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Pending Review</p>
              <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">{stats.pending}</p>
            </div>
            <div className="w-12 h-12 bg-yellow-100 dark:bg-yellow-900/40 rounded-xl flex items-center justify-center">
              <Clock className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 border-gray-200 dark:border-gray-700 p-4"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Under Review</p>
              <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{stats.underReview}</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/40 rounded-xl flex items-center justify-center">
              <Eye className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 border-gray-200 dark:border-gray-700 p-4"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Approved</p>
              <p className="text-2xl font-bold text-green-600 dark:text-green-400">{stats.approved}</p>
            </div>
            <div className="w-12 h-12 bg-green-100 dark:bg-green-900/40 rounded-xl flex items-center justify-center">
              <UserCheck className="w-6 h-6 text-green-600 dark:text-green-400" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 border-gray-200 dark:border-gray-700 p-4"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Rejected</p>
              <p className="text-2xl font-bold text-red-600 dark:text-red-400">{stats.rejected}</p>
            </div>
            <div className="w-12 h-12 bg-red-100 dark:bg-red-900/40 rounded-xl flex items-center justify-center">
              <UserX className="w-6 h-6 text-red-600 dark:text-red-400" />
            </div>
          </div>
        </motion.div>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 border-gray-200 dark:border-gray-700 p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-gray-500 dark:text-gray-400" />
            <input
              type="text"
              placeholder="Search by name, email, PG name, or city..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            {['all', 'pending', 'under_review', 'approved', 'rejected'].map(status => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  statusFilter === status
                    ? 'bg-orange-600 text-white'
                    : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600'
                }`}
              >
                {status === 'all' ? 'All' : status.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Applications List */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 border-gray-200 dark:border-gray-700 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b dark:border-gray-700-2 border-orange-600"></div>
          </div>
        ) : filteredApplications.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12">
            <AlertCircle className="w-12 h-12 text-gray-300 mb-4" />
            <p className="text-gray-500 dark:text-gray-400">No PG owner applications found</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200 dark:divide-gray-700">
            {filteredApplications.map(application => (
              <div key={application.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700 transition-colors">
                {/* Main Row */}
                <div className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900/40 rounded-xl flex items-center justify-center">
                      <Building2 className="w-6 h-6 text-orange-600 dark:text-orange-400" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-gray-900 dark:text-white">{application.pgName}</h3>
                        <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${getPGTypeColor(application.pgType)}`}>
                          {getPGTypeLabel(application.pgType)}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-sm text-gray-500 dark:text-gray-400">
                        <span className="flex items-center gap-1">
                          <Users className="w-3 h-3" />
                          {application.name}
                        </span>
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {application.city}, {application.state}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right hidden md:block">
                      <p className="text-sm font-medium text-gray-900 dark:text-white">₹{application.priceRangeMin.toLocaleString()} - ₹{application.priceRangeMax.toLocaleString()}/mo</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{application.totalBeds} beds • {application.applicationDate}</p>
                    </div>
                    <span className={`px-3 py-1 text-xs font-medium rounded-full border dark:border-gray-700 ${getStatusColor(application.status)}`}>
                      {application.status.replace('_', ' ')}
                    </span>
                    {application.status === 'pending' && (
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            setSelectedApplication(application);
                            setReviewAction('approve');
                            setShowReviewModal(true);
                          }}
                          className="p-2 text-green-600 dark:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/30 dark:bg-green-900/30 rounded-lg"
                          title="Approve"
                        >
                          <Check className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => {
                            setSelectedApplication(application);
                            setReviewAction('reject');
                            setShowReviewModal(true);
                          }}
                          className="p-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 dark:bg-red-900/30 rounded-lg"
                          title="Reject"
                        >
                          <X className="w-5 h-5" />
                        </button>
                      </div>
                    )}
                    <button
                      onClick={() => setExpandedRow(expandedRow === application.id ? null : application.id)}
                      className="p-2 text-gray-400 hover:text-gray-600 dark:text-gray-300 rounded-lg"
                      title="View Details"
                    >
                      {expandedRow === application.id ? (
                        <ChevronUp className="w-5 h-5" />
                      ) : (
                        <ChevronDown className="w-5 h-5" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Expanded Details */}
                <AnimatePresence>
                  {expandedRow === application.id && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden bg-gray-50 dark:bg-gray-900 border-t dark:border-gray-700 border-gray-200 dark:border-gray-700"
                    >
                      <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {/* Owner Info */}
                        <div>
                          <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Owner Information</h4>
                          <div className="space-y-2">
                            <p className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                              <Users className="w-4 h-4" />
                              {application.name}
                            </p>
                            <p className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                              <Mail className="w-4 h-4" />
                              {application.email}
                            </p>
                            <p className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                              <Phone className="w-4 h-4" />
                              {application.phone}
                            </p>
                            {application.experience > 0 && (
                              <p className="text-sm text-gray-600 dark:text-gray-300">
                                {application.experience} years experience
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Property Details */}
                        <div>
                          <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Property Details</h4>
                          <div className="space-y-2">
                            <p className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                              <Home className="w-4 h-4" />
                              {application.propertyType}
                            </p>
                            <p className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                              <Bed className="w-4 h-4" />
                              {application.totalBeds} beds available
                            </p>
                            <p className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                              <IndianRupee className="w-4 h-4" />
                              ₹{application.priceRangeMin.toLocaleString()} - ₹{application.priceRangeMax.toLocaleString()}/month
                            </p>
                          </div>
                        </div>

                        {/* Address */}
                        <div>
                          <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Address</h4>
                          <div className="space-y-2">
                            <p className="text-sm text-gray-600 dark:text-gray-400">{application.address}</p>
                            <p className="text-sm text-gray-600 dark:text-gray-300">
                              {application.city}, {application.state} - {application.pincode}
                            </p>
                            {application.landmark && (
                              <p className="text-sm text-gray-500 dark:text-gray-400 italic">
                                Near: {application.landmark}
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Amenities */}
                        <div>
                          <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Amenities</h4>
                          <div className="flex flex-wrap gap-2">
                            {application.amenities.map((amenity, i) => (
                              <span key={i} className="px-2 py-1 text-xs bg-orange-100 dark:bg-orange-900/40 text-orange-700 dark:text-orange-300 rounded-full capitalize">
                                {amenity}
                              </span>
                            ))}
                            {application.foodIncluded && (
                              <span className="px-2 py-1 text-xs bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300 rounded-full flex items-center gap-1">
                                <UtensilsCrossed className="w-3 h-3" />
                                Food Included
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Room Types */}
                        <div>
                          <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Room Types</h4>
                          <div className="flex flex-wrap gap-2">
                            {application.roomTypes.map((type, i) => (
                              <span key={i} className="px-2 py-1 text-xs bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 rounded-full">
                                {type}
                              </span>
                            ))}
                          </div>
                        </div>

                        {/* Meal Types */}
                        {application.foodIncluded && application.mealTypes.length > 0 && (
                          <div>
                            <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Meal Types</h4>
                            <div className="flex flex-wrap gap-2">
                              {application.mealTypes.map((meal, i) => (
                                <span key={i} className="px-2 py-1 text-xs bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300 rounded-full">
                                  {meal}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Bio */}
                        <div className="md:col-span-2 lg:col-span-3">
                          <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Description</h4>
                          <p className="text-sm text-gray-600 dark:text-gray-400">{application.bio}</p>
                        </div>

                        {/* Rules */}
                        {application.rules && application.rules.length > 0 && (
                          <div className="md:col-span-2">
                            <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">House Rules</h4>
                            <ul className="list-disc list-inside text-sm text-gray-600 dark:text-gray-400 space-y-1">
                              {application.rules.map((rule, i) => (
                                <li key={i}>{rule}</li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {/* Documents */}
                        <div className="md:col-span-3">
                          <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Documents</h4>
                          <div className="flex flex-wrap gap-3">
                            {application.documents.propertyProof && (
                              <a
                                href={application.documents.propertyProof}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-2 px-3 py-2 bg-white dark:bg-gray-800 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-600 dark:text-gray-300 hover:border-orange-300 dark:border-orange-700 hover:text-orange-600 dark:hover:text-orange-300 dark:text-orange-400"
                              >
                                <FileText className="w-4 h-4" />
                                Property Proof
                                <Download className="w-3 h-3" />
                              </a>
                            )}
                            {application.documents.aadharCopy && (
                              <a
                                href={application.documents.aadharCopy}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-2 px-3 py-2 bg-white dark:bg-gray-800 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-600 dark:text-gray-300 hover:border-orange-300 dark:border-orange-700 hover:text-orange-600 dark:hover:text-orange-300 dark:text-orange-400"
                              >
                                <FileText className="w-4 h-4" />
                                Aadhar Copy
                                <Download className="w-3 h-3" />
                              </a>
                            )}
                            {application.documents.policeNoc && (
                              <a
                                href={application.documents.policeNoc}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-2 px-3 py-2 bg-white dark:bg-gray-800 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-600 dark:text-gray-300 hover:border-orange-300 dark:border-orange-700 hover:text-orange-600 dark:hover:text-orange-300 dark:text-orange-400"
                              >
                                <FileText className="w-4 h-4" />
                                Police NOC
                                <Download className="w-3 h-3" />
                              </a>
                            )}
                            {application.documents.photos?.map((photo, i) => (
                              <a
                                key={i}
                                href={photo}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-2 px-3 py-2 bg-white dark:bg-gray-800 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-600 dark:text-gray-300 hover:border-orange-300 dark:border-orange-700 hover:text-orange-600 dark:hover:text-orange-300 dark:text-orange-400"
                              >
                                <Home className="w-4 h-4" />
                                Photo {i + 1}
                                <Download className="w-3 h-3" />
                              </a>
                            ))}
                            {!application.documents.propertyProof && !application.documents.aadharCopy && !application.documents.policeNoc && (!application.documents.photos || application.documents.photos.length === 0) && (
                              <p className="text-sm text-gray-400 dark:text-gray-500 dark:text-gray-400 italic">No documents uploaded</p>
                            )}
                          </div>
                        </div>

                        {/* Review Notes */}
                        {application.reviewNotes && (
                          <div className="md:col-span-3 bg-white dark:bg-gray-800 rounded-lg p-4 border dark:border-gray-700 border-gray-200 dark:border-gray-700">
                            <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-2">Review Notes</h4>
                            <p className="text-sm text-gray-600 dark:text-gray-400">{application.reviewNotes}</p>
                            {application.reviewedBy && (
                              <p className="text-xs text-gray-400 dark:text-gray-500 dark:text-gray-400 mt-2">
                                Reviewed by {application.reviewedBy} on {application.reviewedAt}
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Review Modal */}
      <AnimatePresence>
        {showReviewModal && selectedApplication && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setShowReviewModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl dark:shadow-gray-900/40 max-w-md w-full"
              onClick={e => e.stopPropagation()}
            >
              <div className={`p-6 border-b dark:border-gray-700 ${
                reviewAction === 'approve' ? 'bg-green-50 dark:bg-green-900/30 border-green-200 dark:border-green-800' : 'bg-red-50 dark:bg-red-900/30 border-red-200 dark:border-red-800'
              }`}>
                <div className="flex items-center gap-3">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                    reviewAction === 'approve' ? 'bg-green-100 dark:bg-green-900/40' : 'bg-red-100 dark:bg-red-900/40'
                  }`}>
                    {reviewAction === 'approve' ? (
                      <UserCheck className="w-6 h-6 text-green-600 dark:text-green-400" />
                    ) : (
                      <UserX className="w-6 h-6 text-red-600 dark:text-red-400" />
                    )}
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                      {reviewAction === 'approve' ? 'Approve Application' : 'Reject Application'}
                    </h2>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{selectedApplication.pgName} by {selectedApplication.name}</p>
                  </div>
                </div>
              </div>
              <div className="p-6">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Review Notes {reviewAction === 'reject' && <span className="text-red-500">*</span>}
                </label>
                <textarea
                  value={reviewNotes}
                  onChange={(e) => setReviewNotes(e.target.value)}
                  placeholder={reviewAction === 'approve' 
                    ? 'Add any notes (optional)...'
                    : 'Please provide a reason for rejection...'}
                  rows={4}
                  className="w-full px-4 py-3 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent resize-none"
                />
              </div>
              <div className="p-6 border-t dark:border-gray-700 border-gray-200 dark:border-gray-700 flex justify-end gap-3">
                <button
                  onClick={() => {
                    setShowReviewModal(false);
                    setReviewNotes('');
                  }}
                  className="px-4 py-2 text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 rounded-xl hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600"
                >
                  Cancel
                </button>
                <button
                  onClick={handleReview}
                  disabled={reviewAction === 'reject' && !reviewNotes.trim()}
                  className={`px-4 py-2 text-white rounded-xl disabled:opacity-50 disabled:cursor-not-allowed ${
                    reviewAction === 'approve'
                      ? 'bg-green-600 hover:bg-green-700'
                      : 'bg-red-600 hover:bg-red-700'
                  }`}
                >
                  {reviewAction === 'approve' ? 'Approve' : 'Reject'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default PGOwnerApproval;
