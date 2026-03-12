import { useState, useEffect } from 'react';
import { getFeedback, respondToFeedback, updateFeedbackStatus, getRestaurantId } from '../api';
import { Star, MessageCircle, X } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Feedback() {
  const [feedback, setFeedback] = useState([]);
  const [summary, setSummary] = useState({});
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [selectedFeedback, setSelectedFeedback] = useState(null);
  const [response, setResponse] = useState('');
  const restaurantId = getRestaurantId();

  const fetchFeedback = () => {
    if (!restaurantId) return;
    getFeedback(restaurantId, { status: filter || undefined })
      .then(res => {
        setFeedback(res.data.feedback || []);
        setSummary(res.data.summary || {});
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchFeedback();
  }, [restaurantId, filter]);

  const handleRespond = async () => {
    if (!response.trim()) return;
    try {
      await respondToFeedback(selectedFeedback._id, response);
      toast.success('Response sent');
      setSelectedFeedback(null);
      setResponse('');
      fetchFeedback();
    } catch (err) {
      toast.error('Failed to send response');
    }
  };

  const renderStars = (rating) => {
    return [...Array(5)].map((_, i) => (
      <Star key={i} className={`w-4 h-4 ${i < rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`} />
    ));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-dark">Customer Feedback</h1>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
        >
          <option value="">All Feedback</option>
          <option value="pending">Pending</option>
          <option value="reviewed">Reviewed</option>
          <option value="resolved">Resolved</option>
        </select>
      </div>

      {/* Summary */}
      {summary.avgOverall && (
        <div className="bg-white rounded-xl shadow p-6">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-center">
            <div>
              <p className="text-3xl font-bold text-primary">{summary.avgOverall?.toFixed(1)}</p>
              <p className="text-sm text-gray-500">Overall</p>
            </div>
            <div>
              <p className="text-2xl font-bold">{summary.avgFood?.toFixed(1) || '-'}</p>
              <p className="text-sm text-gray-500">Food</p>
            </div>
            <div>
              <p className="text-2xl font-bold">{summary.avgService?.toFixed(1) || '-'}</p>
              <p className="text-sm text-gray-500">Service</p>
            </div>
            <div>
              <p className="text-2xl font-bold">{summary.avgAmbiance?.toFixed(1) || '-'}</p>
              <p className="text-sm text-gray-500">Ambiance</p>
            </div>
            <div>
              <p className="text-2xl font-bold">{summary.total || 0}</p>
              <p className="text-sm text-gray-500">Total Reviews</p>
            </div>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full"></div>
        </div>
      ) : feedback.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl shadow">
          <p className="text-gray-500">No feedback yet</p>
        </div>
      ) : (
        <div className="space-y-4">
          {feedback.map(fb => (
            <div key={fb._id} className="bg-white rounded-xl shadow p-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-semibold">{fb.customerInfo?.name || fb.customer?.name || 'Anonymous'}</p>
                  <p className="text-sm text-gray-500">{new Date(fb.createdAt).toLocaleDateString()}</p>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="flex">{renderStars(fb.ratings?.overall)}</div>
                  <span className={`px-2 py-1 rounded-full text-xs ${
                    fb.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                    fb.status === 'reviewed' ? 'bg-blue-100 text-blue-700' :
                    'bg-green-100 text-green-700'
                  }`}>
                    {fb.status}
                  </span>
                </div>
              </div>
              {fb.comment && <p className="mt-3 text-gray-600">{fb.comment}</p>}
              {fb.response?.message && (
                <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                  <p className="text-sm font-medium text-primary">Your Response:</p>
                  <p className="text-sm text-gray-600">{fb.response.message}</p>
                </div>
              )}
              {!fb.response?.message && (
                <button
                  onClick={() => setSelectedFeedback(fb)}
                  className="mt-3 flex items-center space-x-1 text-primary hover:underline"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Respond</span>
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Response Modal */}
      {selectedFeedback && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full">
            <div className="p-6 border-b flex items-center justify-between">
              <h2 className="text-xl font-bold">Respond to Feedback</h2>
              <button onClick={() => setSelectedFeedback(null)}><X className="w-6 h-6" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div className="p-3 bg-gray-50 rounded-lg">
                <div className="flex">{renderStars(selectedFeedback.ratings?.overall)}</div>
                <p className="mt-2 text-gray-600">{selectedFeedback.comment || 'No comment'}</p>
              </div>
              <textarea
                value={response}
                onChange={(e) => setResponse(e.target.value)}
                rows={4}
                placeholder="Write your response..."
                className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <button
                onClick={handleRespond}
                className="w-full bg-primary text-white py-2 rounded-lg hover:bg-red-700 transition"
              >
                Send Response
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
