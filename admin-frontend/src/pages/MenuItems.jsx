import { useState, useEffect } from 'react';
import { getMenuItems, getCategories, createMenuItem, updateMenuItem, deleteMenuItem, uploadMenuItemImage, getRestaurantId } from '../api';
import { Plus, Edit, Trash2, X, Upload } from 'lucide-react';
import toast from 'react-hot-toast';

export default function MenuItems() {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState({ name: '', description: '', price: '', category: '', isAvailable: true, isFeatured: false });
  const restaurantId = getRestaurantId();

  const fetchData = () => {
    if (!restaurantId) return;
    Promise.all([
      getMenuItems(restaurantId, { available: 'all' }),
      getCategories(restaurantId)
    ]).then(([itemsRes, catsRes]) => {
      setItems(itemsRes.data);
      setCategories(catsRes.data);
    }).finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchData();
  }, [restaurantId]);

  const openModal = (item = null) => {
    if (item) {
      setEditItem(item);
      setForm({
        name: item.name,
        description: item.description || '',
        price: item.price,
        category: item.category?._id || item.category,
        isAvailable: item.isAvailable,
        isFeatured: item.isFeatured
      });
    } else {
      setEditItem(null);
      setForm({ name: '', description: '', price: '', category: categories[0]?._id || '', isAvailable: true, isFeatured: false });
    }
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editItem) {
        await updateMenuItem(editItem._id, form);
        toast.success('Item updated');
      } else {
        await createMenuItem({ ...form, restaurant: restaurantId });
        toast.success('Item created');
      }
      setShowModal(false);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to save item');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this item?')) return;
    try {
      await deleteMenuItem(id);
      toast.success('Item deleted');
      fetchData();
    } catch (err) {
      toast.error('Failed to delete item');
    }
  };

  const handleImageUpload = async (id, file) => {
    const formData = new FormData();
    formData.append('image', file);
    try {
      await uploadMenuItemImage(id, formData);
      toast.success('Image uploaded');
      fetchData();
    } catch (err) {
      toast.error('Failed to upload image');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-dark">Menu Items</h1>
        <button
          onClick={() => openModal()}
          className="flex items-center space-x-2 bg-primary text-white px-4 py-2 rounded-lg hover:bg-red-700 transition"
        >
          <Plus className="w-5 h-5" />
          <span>Add Item</span>
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map(item => (
            <div key={item._id} className="bg-white rounded-xl shadow overflow-hidden">
              <div className="relative h-40 bg-gray-100">
                {item.image ? (
                  <img src={`http://localhost:5000${item.image}`} alt={item.name} className="w-full h-full object-cover" />
                ) : (
                  <label className="w-full h-full flex flex-col items-center justify-center cursor-pointer hover:bg-gray-200 transition">
                    <Upload className="w-8 h-8 text-gray-400" />
                    <span className="text-sm text-gray-400 mt-1">Upload Image</span>
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(item._id, e.target.files[0])} />
                  </label>
                )}
                {!item.isAvailable && (
                  <span className="absolute top-2 right-2 bg-red-500 text-white text-xs px-2 py-1 rounded">Unavailable</span>
                )}
              </div>
              <div className="p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold">{item.name}</h3>
                    <p className="text-sm text-gray-500">{item.category?.name}</p>
                  </div>
                  <span className="text-primary font-bold">Rs. {item.price}</span>
                </div>
                <div className="flex items-center justify-end space-x-2 mt-3">
                  <button onClick={() => openModal(item)} className="p-2 text-blue-600 hover:bg-blue-50 rounded">
                    <Edit className="w-4 h-4" />
                  </button>
                  <button onClick={() => handleDelete(item._id)} className="p-2 text-red-600 hover:bg-red-50 rounded">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full">
            <div className="p-6 border-b flex items-center justify-between">
              <h2 className="text-xl font-bold">{editItem ? 'Edit Item' : 'Add Item'}</h2>
              <button onClick={() => setShowModal(false)}><X className="w-6 h-6" /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Name</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Description</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  rows={2}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Price</label>
                  <input
                    type="number"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    required
                    className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Category</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    required
                    className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    {categories.map(cat => (
                      <option key={cat._id} value={cat._id}>{cat.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={form.isAvailable}
                    onChange={(e) => setForm({ ...form, isAvailable: e.target.checked })}
                    className="rounded"
                  />
                  <span className="text-sm">Available</span>
                </label>
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={form.isFeatured}
                    onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                    className="rounded"
                  />
                  <span className="text-sm">Featured</span>
                </label>
              </div>
              <button type="submit" className="w-full bg-primary text-white py-2 rounded-lg hover:bg-red-700 transition">
                {editItem ? 'Update' : 'Create'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
