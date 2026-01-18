import React, { useState } from 'react';
import {
  Star,
  ThumbsUp,
  MessageSquare,
  Filter,
  Search,
  Calendar,
  User,
  ChevronDown,
  Flag,
  Reply,
  MoreVertical,
  TrendingUp,
  Award
} from 'lucide-react';

// Mock data
const mockReviewStats = {
  averageRating: 4.8,
  totalReviews: 156,
  ratingDistribution: {
    5: 120,
    4: 28,
    3: 5,
    2: 2,
    1: 1,
  },
  responseRate: 92,
  recommendRate: 98,
};

const mockReviews = [
  {
    id: '1',
    studentName: 'Rahul Kumar',
    studentAvatar: null,
    rating: 5,
    date: '2025-12-25',
    subject: 'Mathematics',
    comment: 'Excellent teacher! Dr. Sharma explains complex concepts in a very simple way. His teaching methodology is very effective and he makes sure that every student understands the topic thoroughly.',
    helpful: 12,
    replied: true,
    replyText: 'Thank you so much Rahul! It was a pleasure teaching you. Keep up the great work!',
    replyDate: '2025-12-25',
    verified: true,
  },
  {
    id: '2',
    studentName: 'Priya Sharma',
    studentAvatar: null,
    rating: 5,
    date: '2025-12-24',
    subject: 'Physics',
    comment: 'Very patient and understanding teacher. He takes extra time to clear doubts and provides excellent study materials. Highly recommended for JEE preparation.',
    helpful: 8,
    replied: false,
    replyText: null,
    replyDate: null,
    verified: true,
  },
  {
    id: '3',
    studentName: 'Amit Patel',
    studentAvatar: null,
    rating: 4,
    date: '2025-12-23',
    subject: 'Chemistry',
    comment: 'Good teaching skills. Sometimes the pace is a bit fast but overall very helpful sessions. The assignments are very well designed.',
    helpful: 5,
    replied: true,
    replyText: 'Thank you Amit for the feedback! I\'ll try to adjust the pace in our future sessions.',
    replyDate: '2025-12-23',
    verified: true,
  },
  {
    id: '4',
    studentName: 'Neha Gupta',
    studentAvatar: null,
    rating: 5,
    date: '2025-12-20',
    subject: 'Mathematics',
    comment: 'Amazing experience! After struggling with calculus for months, I finally understood it properly. The demo class was so good that I immediately enrolled for regular classes.',
    helpful: 15,
    replied: false,
    replyText: null,
    replyDate: null,
    verified: true,
  },
  {
    id: '5',
    studentName: 'Vikram Singh',
    studentAvatar: null,
    rating: 4,
    date: '2025-12-18',
    subject: 'Physics',
    comment: 'Great teacher with in-depth knowledge. Explains the derivations very well. Would have given 5 stars if the session timing was more flexible.',
    helpful: 3,
    replied: true,
    replyText: 'Thank you Vikram! I\'ve now updated my availability to include evening slots. Hope this helps!',
    replyDate: '2025-12-19',
    verified: false,
  },
];

const TeacherReviews: React.FC = () => {
  const [filterRating, setFilterRating] = useState('all');
  const [sortBy, setSortBy] = useState('recent');
  const [searchQuery, setSearchQuery] = useState('');
  const [showReplyModal, setShowReplyModal] = useState(false);
  const [selectedReview, setSelectedReview] = useState<any>(null);
  const [replyText, setReplyText] = useState('');

  const handleReply = (review: any) => {
    setSelectedReview(review);
    setShowReplyModal(true);
  };

  const submitReply = () => {
    // In real app, send reply to backend
    setShowReplyModal(false);
    setSelectedReview(null);
    setReplyText('');
  };

  const filteredReviews = mockReviews.filter(review => {
    const matchesRating = filterRating === 'all' || review.rating === parseInt(filterRating);
    const matchesSearch = review.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          review.comment.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesRating && matchesSearch;
  });

  const renderStars = (rating: number, size: number = 16) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star 
        key={i} 
        size={size}
        className={`${i < rating ? 'text-yellow-500 fill-current' : 'text-gray-300'}`}
      />
    ));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Reviews & Ratings</h1>
          <p className="text-gray-500">See what your students say about you</p>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Overall Rating Card */}
        <div className="bg-gradient-to-br from-indigo-500 to-purple-600 p-6 rounded-2xl text-white">
          <div className="flex items-center gap-4">
            <div className="text-5xl font-bold">{mockReviewStats.averageRating}</div>
            <div>
              <div className="flex gap-1 mb-1">
                {renderStars(Math.round(mockReviewStats.averageRating), 20)}
              </div>
              <p className="text-indigo-100">{mockReviewStats.totalReviews} reviews</p>
            </div>
          </div>
          <div className="mt-4 flex items-center gap-2">
            <Award className="w-5 h-5" />
            <span className="text-sm">Top Rated Teacher</span>
          </div>
        </div>

        {/* Rating Distribution */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <h3 className="font-semibold text-gray-800 mb-4">Rating Distribution</h3>
          <div className="space-y-2">
            {[5, 4, 3, 2, 1].map((rating) => {
              const count = mockReviewStats.ratingDistribution[rating as keyof typeof mockReviewStats.ratingDistribution];
              const percentage = (count / mockReviewStats.totalReviews) * 100;
              return (
                <div key={rating} className="flex items-center gap-2">
                  <span className="text-sm text-gray-600 w-8">{rating} ★</span>
                  <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-yellow-500 rounded-full transition-all duration-500"
                      style={{ width: `${percentage}%` }}
                    ></div>
                  </div>
                  <span className="text-sm text-gray-500 w-10">{count}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Quick Stats */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <h3 className="font-semibold text-gray-800 mb-4">Performance</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-indigo-500" />
                <span className="text-gray-600">Response Rate</span>
              </div>
              <span className="font-semibold text-gray-800">{mockReviewStats.responseRate}%</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ThumbsUp className="w-5 h-5 text-green-500" />
                <span className="text-gray-600">Would Recommend</span>
              </div>
              <span className="font-semibold text-gray-800">{mockReviewStats.recommendRate}%</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-purple-500" />
                <span className="text-gray-600">This Month</span>
              </div>
              <span className="font-semibold text-green-600">+12 reviews</span>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search reviews..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>
          <div className="flex gap-3">
            <select
              value={filterRating}
              onChange={(e) => setFilterRating(e.target.value)}
              className="px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 appearance-none bg-white cursor-pointer"
            >
              <option value="all">All Ratings</option>
              <option value="5">5 Stars</option>
              <option value="4">4 Stars</option>
              <option value="3">3 Stars</option>
              <option value="2">2 Stars</option>
              <option value="1">1 Star</option>
            </select>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 appearance-none bg-white cursor-pointer"
            >
              <option value="recent">Most Recent</option>
              <option value="helpful">Most Helpful</option>
              <option value="highest">Highest Rated</option>
              <option value="lowest">Lowest Rated</option>
            </select>
          </div>
        </div>
      </div>

      {/* Reviews List */}
      <div className="space-y-4">
        {filteredReviews.map((review) => (
          <div key={review.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
            {/* Review Header */}
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center">
                  <User className="w-6 h-6 text-indigo-600" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-semibold text-gray-800">{review.studentName}</h4>
                    {review.verified && (
                      <span className="px-2 py-0.5 bg-green-100 text-green-700 text-xs rounded-full">
                        Verified
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <span>{review.subject}</span>
                    <span>•</span>
                    <span>{new Date(review.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1">
                  {renderStars(review.rating)}
                </div>
                <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg">
                  <MoreVertical size={18} />
                </button>
              </div>
            </div>

            {/* Review Content */}
            <p className="text-gray-700 mb-4 leading-relaxed">{review.comment}</p>

            {/* Review Actions */}
            <div className="flex items-center justify-between pt-4 border-t border-gray-100">
              <div className="flex items-center gap-4">
                <button className="flex items-center gap-2 text-gray-500 hover:text-indigo-600 transition-colors">
                  <ThumbsUp size={18} />
                  <span className="text-sm">Helpful ({review.helpful})</span>
                </button>
                {!review.replied && (
                  <button 
                    onClick={() => handleReply(review)}
                    className="flex items-center gap-2 text-gray-500 hover:text-indigo-600 transition-colors"
                  >
                    <Reply size={18} />
                    <span className="text-sm">Reply</span>
                  </button>
                )}
                <button className="flex items-center gap-2 text-gray-500 hover:text-red-600 transition-colors">
                  <Flag size={18} />
                  <span className="text-sm">Report</span>
                </button>
              </div>
            </div>

            {/* Teacher Reply */}
            {review.replied && (
              <div className="mt-4 ml-8 p-4 bg-indigo-50 rounded-xl border-l-4 border-indigo-500">
                <div className="flex items-center gap-2 mb-2">
                  <span className="font-medium text-indigo-800">Your Response</span>
                  <span className="text-sm text-gray-500">
                    {new Date(review.replyDate!).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </span>
                </div>
                <p className="text-gray-700">{review.replyText}</p>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Empty State */}
      {filteredReviews.length === 0 && (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-12 text-center">
          <Star className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-800 mb-2">No reviews found</h3>
          <p className="text-gray-500">Try adjusting your filters to see more reviews.</p>
        </div>
      )}

      {/* Reply Modal */}
      {showReplyModal && selectedReview && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg">
            <div className="p-6 border-b border-gray-100">
              <h2 className="text-xl font-semibold text-gray-800">Reply to Review</h2>
            </div>
            <div className="p-6 space-y-4">
              {/* Original Review */}
              <div className="p-4 bg-gray-50 rounded-xl">
                <div className="flex items-center gap-2 mb-2">
                  <span className="font-medium text-gray-800">{selectedReview.studentName}</span>
                  <div className="flex items-center gap-0.5">
                    {renderStars(selectedReview.rating, 14)}
                  </div>
                </div>
                <p className="text-gray-600 text-sm">{selectedReview.comment}</p>
              </div>

              {/* Reply Input */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Your Reply</label>
                <textarea
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Write a thoughtful response to the review..."
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                  rows={4}
                ></textarea>
                <p className="text-sm text-gray-500 mt-1">
                  Your reply will be visible to everyone.
                </p>
              </div>
            </div>
            <div className="p-6 border-t border-gray-100 flex gap-3">
              <button 
                onClick={() => {
                  setShowReplyModal(false);
                  setSelectedReview(null);
                  setReplyText('');
                }}
                className="flex-1 px-4 py-2 border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button 
                onClick={submitReply}
                disabled={!replyText.trim()}
                className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Post Reply
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeacherReviews;
