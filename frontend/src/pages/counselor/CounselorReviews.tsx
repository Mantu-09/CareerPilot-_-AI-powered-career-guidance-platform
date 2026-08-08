import React, { useState } from 'react';
import {
  Star,  ThumbsUp,
  Flag,  Search,
  TrendingUp,
  TrendingDown,  Reply,
  MoreVertical,
  Award,  Share2
} from 'lucide-react';

interface Review {
  id: number;
  clientName: string;
  clientAvatar: string;
  rating: number;
  comment: string;
  date: string;
  sessionType: string;
  helpful: number;
  replied: boolean;
  replyContent?: string;
  verified: boolean;
}

const CounselorReviews: React.FC = () => {
  const [filter, setFilter] = useState<'all' | '5' | '4' | '3' | '2' | '1'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'recent' | 'highest' | 'lowest' | 'helpful'>('recent');
  const [replyingTo, setReplyingTo] = useState<number | null>(null);
  const [replyText, setReplyText] = useState('');

  const stats = {
    average: 4.8,
    total: 86,
    breakdown: [
      { stars: 5, count: 68, percentage: 79 },
      { stars: 4, count: 12, percentage: 14 },
      { stars: 3, count: 4, percentage: 5 },
      { stars: 2, count: 1, percentage: 1 },
      { stars: 1, count: 1, percentage: 1 }
    ],
    trends: {
      thisMonth: 12,
      lastMonth: 8,
      growth: 50
    }
  };

  const reviews: Review[] = [
    {
      id: 1,
      clientName: 'Rahul S.',
      clientAvatar: 'RS',
      rating: 5,
      comment: 'Dr. Meera is an exceptional counselor! She helped me navigate a difficult career transition with empathy and practical guidance. Her insights were invaluable, and I feel much more confident about my future now. Highly recommend!',
      date: '2 days ago',
      sessionType: 'Career Counseling',
      helpful: 12,
      replied: true,
      replyContent: 'Thank you so much, Rahul! It was wonderful working with you. Best of luck on your new journey!',
      verified: true
    },
    {
      id: 2,
      clientName: 'Priya P.',
      clientAvatar: 'PP',
      rating: 5,
      comment: 'The best career counselor I have ever consulted. Very thorough in her approach and really takes the time to understand your goals and concerns.',
      date: '1 week ago',
      sessionType: 'College Selection',
      helpful: 8,
      replied: false,
      verified: true
    },
    {
      id: 3,
      clientName: 'Amit K.',
      clientAvatar: 'AK',
      rating: 4,
      comment: 'Very professional and knowledgeable. The session was helpful in clarifying my thoughts about career options. Would have appreciated more follow-up resources.',
      date: '2 weeks ago',
      sessionType: 'Career Assessment',
      helpful: 5,
      replied: true,
      replyContent: 'Thank you for the feedback, Amit! I have sent you additional resources via email. Please let me know if you need anything else.',
      verified: true
    },
    {
      id: 4,
      clientName: 'Sneha R.',
      clientAvatar: 'SR',
      rating: 5,
      comment: 'Excellent counselor! Helped my daughter choose the right stream after 10th. Very patient and understanding with teenagers.',
      date: '3 weeks ago',
      sessionType: 'Academic Guidance',
      helpful: 15,
      replied: false,
      verified: true
    },
    {
      id: 5,
      clientName: 'Vikram S.',
      clientAvatar: 'VS',
      rating: 3,
      comment: 'Decent session, but I expected more personalized advice. The general guidance was good.',
      date: '1 month ago',
      sessionType: 'Career Counseling',
      helpful: 2,
      replied: true,
      replyContent: 'Thank you for your honest feedback, Vikram. I would love to schedule a follow-up session to provide more tailored guidance.',
      verified: false
    }
  ];

  const renderStars = (rating: number, size: 'sm' | 'md' | 'lg' = 'md') => {
    const sizeClass = size === 'sm' ? 'w-4 h-4' : size === 'lg' ? 'w-6 h-6' : 'w-5 h-5';
    return (
      <div className="flex items-center">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`${sizeClass} ${
              star <= rating ? 'text-amber-400 fill-amber-400' : 'text-gray-300'
            }`}
          />
        ))}
      </div>
    );
  };

  const filteredReviews = reviews
    .filter(review => filter === 'all' || review.rating === parseInt(filter))
    .filter(review => 
      review.clientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      review.comment.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .sort((a, b) => {
      if (sortBy === 'highest') return b.rating - a.rating;
      if (sortBy === 'lowest') return a.rating - b.rating;
      if (sortBy === 'helpful') return b.helpful - a.helpful;
      return 0;
    });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Reviews</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Manage and respond to client feedback</p>
        </div>
        <button className="inline-flex items-center px-4 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700 transition-colors">
          <Share2 className="w-5 h-5 mr-2" />
          Share Reviews
        </button>
      </div>

      {/* Stats Overview */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Rating Summary */}
        <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-xl shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700 p-6">
          <div className="flex flex-col md:flex-row gap-8">
            <div className="flex flex-col items-center justify-center">
              <div className="text-5xl font-bold text-gray-800 dark:text-gray-100">{stats.average}</div>
              <div className="mt-2">{renderStars(Math.round(stats.average), 'lg')}</div>
              <p className="text-gray-500 dark:text-gray-400 mt-2">{stats.total} reviews</p>
            </div>
            <div className="flex-1 space-y-2">
              {stats.breakdown.map((item) => (
                <div key={item.stars} className="flex items-center space-x-3">
                  <button
                    onClick={() => setFilter(item.stars.toString() as any)}
                    className="flex items-center space-x-1 text-sm text-gray-600 dark:text-gray-300 hover:text-teal-600 dark:hover:text-teal-300 dark:text-teal-400 w-12"
                  >
                    <span>{item.stars}</span>
                    <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                  </button>
                  <div className="flex-1 bg-gray-100 dark:bg-gray-800 rounded-full h-2.5">
                    <div
                      className="bg-amber-400 h-2.5 rounded-full"
                      style={{ width: `${item.percentage}%` }}
                    ></div>
                  </div>
                  <span className="text-sm text-gray-500 dark:text-gray-400 w-12 text-right">{item.count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Review Trends */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700 p-6">
          <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-4">This Month</h3>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-3xl font-bold text-gray-800 dark:text-gray-100">{stats.trends.thisMonth}</p>
              <p className="text-gray-500 dark:text-gray-400 text-sm">new reviews</p>
            </div>
            <div className={`flex items-center px-3 py-1 rounded-full ${
              stats.trends.growth >= 0 ? 'bg-green-100 dark:bg-green-900/40 text-green-600 dark:text-green-400' : 'bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400'
            }`}>
              {stats.trends.growth >= 0 ? <TrendingUp className="w-4 h-4 mr-1" /> : <TrendingDown className="w-4 h-4 mr-1" />}
              {stats.trends.growth}%
            </div>
          </div>
          <div className="mt-4 pt-4 border-t dark:border-gray-700 border-gray-100 dark:border-gray-700">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-500 dark:text-gray-400">Response rate</span>
              <span className="font-medium text-teal-600 dark:text-teal-400">85%</span>
            </div>
            <div className="flex items-center justify-between text-sm mt-2">
              <span className="text-gray-500 dark:text-gray-400">Avg. response time</span>
              <span className="font-medium text-gray-800 dark:text-gray-100">4 hours</span>
            </div>
          </div>
          <div className="mt-4 p-3 bg-teal-50 dark:bg-teal-900/30 rounded-lg">
            <div className="flex items-center space-x-2">
              <Award className="w-5 h-5 text-teal-600 dark:text-teal-400" />
              <span className="text-sm text-teal-700 dark:text-teal-300 font-medium">Top Rated Counselor</span>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700 p-4">
        <div className="flex flex-col md:flex-row md:items-center gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500 dark:text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search reviews..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>
          <div className="flex items-center space-x-3">
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value as any)}
              className="px-4 py-2.5 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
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
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-4 py-2.5 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              <option value="recent">Most Recent</option>
              <option value="highest">Highest Rated</option>
              <option value="lowest">Lowest Rated</option>
              <option value="helpful">Most Helpful</option>
            </select>
          </div>
        </div>
      </div>

      {/* Reviews List */}
      <div className="space-y-4">
        {filteredReviews.map((review) => (
          <div key={review.id} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700 p-6">
            <div className="flex items-start justify-between">
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-gradient-to-br from-teal-400 to-cyan-500 rounded-full flex items-center justify-center text-white font-semibold">
                  {review.clientAvatar}
                </div>
                <div>
                  <div className="flex items-center space-x-2">
                    <h4 className="font-semibold text-gray-800 dark:text-gray-100">{review.clientName}</h4>
                    {review.verified && (
                      <span className="px-2 py-0.5 bg-green-100 dark:bg-green-900/40 text-green-600 dark:text-green-400 text-xs rounded-full">Verified</span>
                    )}
                  </div>
                  <div className="flex items-center space-x-3 mt-1">
                    {renderStars(review.rating, 'sm')}
                    <span className="text-sm text-gray-400">•</span>
                    <span className="text-sm text-gray-500 dark:text-gray-400">{review.date}</span>
                    <span className="text-sm text-gray-400">•</span>
                    <span className="text-sm text-teal-600 dark:text-teal-400">{review.sessionType}</span>
                  </div>
                </div>
              </div>
              <button className="p-2 text-gray-400 dark:text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-lg">
                <MoreVertical className="w-5 h-5" />
              </button>
            </div>

            <p className="mt-4 text-gray-600 dark:text-gray-300 leading-relaxed">{review.comment}</p>

            {review.replied && review.replyContent && (
              <div className="mt-4 ml-6 pl-4 border-l dark:border-gray-700-2 border-teal-200 dark:border-teal-800 bg-teal-50 dark:bg-teal-900/30 rounded-r-lg p-4">
                <p className="text-sm font-medium text-teal-700 dark:text-teal-300 mb-1">Your Response:</p>
                <p className="text-gray-600 dark:text-gray-300 text-sm">{review.replyContent}</p>
              </div>
            )}

            <div className="flex items-center justify-between mt-4 pt-4 border-t dark:border-gray-700 border-gray-100 dark:border-gray-700">
              <div className="flex items-center space-x-4">
                <button className="flex items-center space-x-1 text-gray-500 dark:text-gray-400 hover:text-teal-600 dark:hover:text-teal-300 dark:text-teal-400 transition-colors">
                  <ThumbsUp className="w-4 h-4" />
                  <span className="text-sm">{review.helpful} found helpful</span>
                </button>
                <button className="flex items-center space-x-1 text-gray-500 dark:text-gray-400 hover:text-red-500 transition-colors">
                  <Flag className="w-4 h-4" />
                  <span className="text-sm">Report</span>
                </button>
              </div>
              {!review.replied && (
                <button
                  onClick={() => setReplyingTo(review.id)}
                  className="inline-flex items-center px-3 py-1.5 text-teal-600 dark:text-teal-400 hover:bg-teal-50 dark:hover:bg-teal-900/30 dark:bg-teal-900/30 rounded-lg transition-colors"
                >
                  <Reply className="w-4 h-4 mr-1" />
                  Reply
                </button>
              )}
            </div>

            {replyingTo === review.id && (
              <div className="mt-4 pt-4 border-t dark:border-gray-700 border-gray-100 dark:border-gray-700">
                <textarea
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Write your response..."
                  rows={3}
                  className="w-full px-4 py-3 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
                <div className="flex justify-end space-x-3 mt-3">
                  <button
                    onClick={() => { setReplyingTo(null); setReplyText(''); }}
                    className="px-4 py-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-lg transition-colors"
                  >
                    Cancel
                  </button>
                  <button className="px-4 py-2 bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-lg hover:from-teal-600 hover:to-cyan-600 transition-colors">
                    Submit Reply
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default CounselorReviews;
