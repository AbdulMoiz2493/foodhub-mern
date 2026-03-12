import { useState, useEffect } from 'react';
import { getPromotions, createPromotion, updatePromotion, deletePromotion, getRestaurantId } from '../api';
import { Plus, Edit, Trash2, X, Tag } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Promotions() {
  const [promotions, setPromotions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editPromo, setEditPromo] = useState(null);
  const [form, setForm] = useState({
    name: '', code: '', type: 'percentage', value: '', minOrderAmount: 0,
    startDate: '', endDate: '', isActive: true
  });
  const restaurantId = getRestaurantId();

  const fetchPromotions = () => {
    if (!restaurantId) return;
    getPromotions(restaurantId)
      .then(res => setPromotions(res.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchPromotions();
  }, [restaurantId]);

  const openModal = (promo = null) => {
    if (promo) {
      setEditPromo(promo);
      setForm({
        name: promo.name,
        code: promo.code,
        type: promo.type,
        value: promo.value,
        minOrderAmount: promo.minOrderAmount || 0,
        startDate: promo.startDate?.split('T')[0] || '',
        endDate: promo.endDate?.split('T')[0] || '',
        isActive: promo.isActive
      });
    } else {
      setEditPromo(null);
      const today = new Date().toISOString().split('T')[0];
      setForm({ name: '', code: '', type: 'percentage', value: '', minOrderAmount: 0, startDate: today, endDate: '', isActive: true });
    }
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editPromo) {
        await updatePromotion(editPromo._id, form);
        toast.success('Promotion updated');
      } else {
        await createPromotion({ ...form, restaurant: restaurantId });
        toast.success('Promotion created');
      }
      setShowModal(false);
      fetchPromotions();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to save promotion');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this promotion?')) return;
    try {
      await deletePromotion(id);
      toast.success('Promotion deleted');
      fetchPromotions();
    } catch (err) {
      toast.error('Failed to delete promotion');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-dark">Promotions</h1>
        <button
          onClick={() => openModal()}
          className="flex items-center space-x-2 bg-primary text-white px-4 py-2 rounded-lg hover:bg-red-700 transition"
        >
          <Plus className="w-5 h-5" />
          <span>Add Promotion</span>
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full"></div>
        </div>
      ) : promotions.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl shadow">
          <Tag className="w-12 h-12 text-gray-300 mx-auto mb-2" />
          <p className="text-gray-500">No promotions yet</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {promotions.map(promo => (
            <div key={promo._id} className={`bg-white rounded-xl shadow p-6 ${!promo.isActive ? 'opacity-60' : ''}`}>
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold">{promo.name}</h3>
                  <p className="text-2xl font-bold text-primary mt-1">
                    {promo.type === 'percentage' ? `${promo.value}%` : `Rs. ${promo.value}`}
                  </p>
                </div>
                <span className={`px-2 py-1 rounded text-xs ${promo.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                  {promo.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
              <div className="mt-3 p-2 bg-gray-50 rounded text-center">
                <code className="text-lg font-mono font-bold">{promo.code}</code>
              </div>
              <div className="mt-3 text-sm text-gray-500">
                <p>Min Order: Rs. {promo.minOrderAmount}</p>
                <p>Valid: {new Date(promo.startDate).toLocaleDateString()} - {new Date(promo.endDate).toLocaleDateString()}</p>
                <p>Used: {promo.usageCount || 0} times</p>
              </div>
              <div className="flex items-center justify-end space-x-2 mt-4">
                <button onClick={() => openModal(promo)} className="p-2 text-blue-600 hover:bg-blue-50 rounded">
                  <Edit className="w-4 h-4" />
                </button>
                <button onClick={() => handleDelete(promo._id)} className="p-2 text-red-600 hover:bg-red-50 rounded">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b flex items-center justify-between">
              <h2 className="text-xl font-bold">{editPromo ? 'Edit Promotion' : 'Add Promotion'}</h2>
              <button onClick={() => setShowModal(false)}><X className="w-6 h-6" /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Name</label>
                <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Promo Code</label>
                <input type="text" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} required className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary font-mono" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Type</label>
                  <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary">
                    <option value="percentage">Percentage</option>
                    <option value="fixed">Fixed Amount</option>
                    <option value="free-delivery">Free Delivery</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Value</label>
                  <input type="number" value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} required className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Min Order Amount</label>
                <input type="number" value={form.minOrderAmount} onChange={(e) => setForm({ ...form, minOrderAmount: e.target.value })} className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Start Date</label>
                  <input type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} required className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">End Date</label>
                  <input type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} required className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary" />
                </div>
              </div>
              <label className="flex items-center space-x-2">
                <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} className="rounded" />
                <span className="text-sm">Active</span>
              </label>
              <button type="submit" className="w-full bg-primary text-white py-2 rounded-lg hover:bg-red-700 transition">
                {editPromo ? 'Update' : 'Create'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
