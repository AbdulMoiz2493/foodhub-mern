import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { submitFeedback } from '../api';
import toast from 'react-hot-toast';
import { Star, ArrowLeft } from 'lucide-react';

export default function Feedback({ restaurantId }) {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [ratings, setRatings] = useState({ overall: 0, food: 0, service: 0 });
  const [comment, setComment] = useState('');
  const [hovered, setHovered] = useState({ overall: 0, food: 0, service: 0 });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (ratings.overall === 0) {
      toast.error('Please provide an overall rating');
      return;
    }

    setLoading(true);
    try {
      await submitFeedback({
        restaurant: restaurantId,
        order: orderId,
        ratings,
        comment
      });
      toast.success('Thank you for your feedback!');
      navigate('/orders');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to submit feedback');
    } finally {
      setLoading(false);
    }
  };

  const StarRating = ({ label, field }) => (
    <div className="mb-6">
      <label className="block text-sm font-medium text-gray-700 mb-3">{label}</label>
      <div className="flex space-x-2">
        {[1, 2, 3, 4, 5].map(star => (
          <button
            key={star}
            type="button"
            onMouseEnter={() => setHovered({ ...hovered, [field]: star })}
            onMouseLeave={() => setHovered({ ...hovered, [field]: 0 })}
            onClick={() => setRatings({ ...ratings, [field]: star })}
            className="focus:outline-none transition transform hover:scale-110"
          >
            <Star
              className={`w-10 h-10 transition ${
                star <= (hovered[field] || ratings[field])
                  ? 'text-yellow-400 fill-yellow-400'
                  : 'text-gray-300'
              }`}
            />
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-lg mx-auto px-4">
        <Link to="/orders" className="flex items-center text-gray-600 hover:text-gray-800 mb-6">
          <ArrowLeft className="w-5 h-5 mr-2" />
          Back to Orders
        </Link>

        <div className="bg-white rounded-3xl shadow-sm p-8">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-3xl">⭐</span>
            </div>
            <h1 className="text-2xl font-bold text-gray-800">Rate Your Experience</h1>
            <p className="text-gray-500 mt-2">We'd love to hear your feedback!</p>
          </div>

          <form onSubmit={handleSubmit}>
            <StarRating label="Overall Experience *" field="overall" />
            <StarRating label="Food Quality" field="food" />
            <StarRating label="Service" field="service" />

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Comments (Optional)</label>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                rows={4}
                placeholder="Tell us more about your experience..."
                className="w-full px-4 py-3 bg-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-yellow-500"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-yellow-500 text-white py-4 rounded-full font-bold hover:bg-yellow-600 transition disabled:opacity-50"
            >
              {loading ? 'Submitting...' : 'Submit Feedback'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
