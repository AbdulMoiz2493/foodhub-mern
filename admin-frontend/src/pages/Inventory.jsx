import { useState, useEffect } from 'react';
import { getInventory, createInventory, updateInventory, adjustStock, getRestaurantId } from '../api';
import { Plus, Edit, X, AlertTriangle, Package } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Inventory() {
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showAdjustModal, setShowAdjustModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [adjustItem, setAdjustItem] = useState(null);
  const [form, setForm] = useState({ name: '', unit: '', currentStock: 0, minStock: 0, costPerUnit: 0 });
  const [adjustForm, setAdjustForm] = useState({ type: 'restock', quantity: '', reason: '' });
  const restaurantId = getRestaurantId();

  const fetchInventory = () => {
    if (!restaurantId) return;
    getInventory(restaurantId)
      .then(res => setInventory(res.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchInventory();
  }, [restaurantId]);

  const openModal = (item = null) => {
    if (item) {
      setEditItem(item);
      setForm({ name: item.name, unit: item.unit, currentStock: item.currentStock, minStock: item.minStock, costPerUnit: item.costPerUnit || 0 });
    } else {
      setEditItem(null);
      setForm({ name: '', unit: 'kg', currentStock: 0, minStock: 0, costPerUnit: 0 });
    }
    setShowModal(true);
  };

  const openAdjustModal = (item) => {
    setAdjustItem(item);
    setAdjustForm({ type: 'restock', quantity: '', reason: '' });
    setShowAdjustModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editItem) {
        await updateInventory(editItem._id, form);
        toast.success('Item updated');
      } else {
        await createInventory({ ...form, restaurant: restaurantId });
        toast.success('Item added');
      }
      setShowModal(false);
      fetchInventory();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to save item');
    }
  };

  const handleAdjust = async (e) => {
    e.preventDefault();
    try {
      await adjustStock(adjustItem._id, adjustForm);
      toast.success('Stock adjusted');
      setShowAdjustModal(false);
      fetchInventory();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to adjust stock');
    }
  };

  const lowStockItems = inventory.filter(i => i.currentStock <= i.minStock);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-dark">Inventory</h1>
        <button
          onClick={() => openModal()}
          className="flex items-center space-x-2 bg-primary text-white px-4 py-2 rounded-lg hover:bg-red-700 transition"
        >
          <Plus className="w-5 h-5" />
          <span>Add Item</span>
        </button>
      </div>

      {/* Low Stock Alert */}
      {lowStockItems.length > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
          <div className="flex items-center space-x-2 text-yellow-700">
            <AlertTriangle className="w-5 h-5" />
            <span className="font-medium">Low Stock Alert: {lowStockItems.length} items need restocking</span>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full"></div>
        </div>
      ) : inventory.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl shadow">
          <Package className="w-12 h-12 text-gray-300 mx-auto mb-2" />
          <p className="text-gray-500">No inventory items yet</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Item</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Current Stock</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Min Stock</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Unit</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {inventory.map(item => (
                <tr key={item._id} className={`hover:bg-gray-50 ${item.currentStock <= item.minStock ? 'bg-red-50' : ''}`}>
                  <td className="px-6 py-4 font-medium">{item.name}</td>
                  <td className="px-6 py-4">
                    <span className={item.currentStock <= item.minStock ? 'text-red-600 font-bold' : ''}>
                      {item.currentStock}
                    </span>
                  </td>
                  <td className="px-6 py-4">{item.minStock}</td>
                  <td className="px-6 py-4">{item.unit}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => openAdjustModal(item)}
                        className="px-3 py-1 bg-green-100 text-green-700 rounded hover:bg-green-200 text-sm"
                      >
                        Adjust
                      </button>
                      <button onClick={() => openModal(item)} className="p-2 text-blue-600 hover:bg-blue-50 rounded">
                        <Edit className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add/Edit Modal */}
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
                <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Unit</label>
                  <select value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary">
                    <option value="kg">Kilogram (kg)</option>
                    <option value="g">Gram (g)</option>
                    <option value="liter">Liter</option>
                    <option value="ml">Milliliter (ml)</option>
                    <option value="piece">Piece</option>
                    <option value="pack">Pack</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Current Stock</label>
                  <input type="number" value={form.currentStock} onChange={(e) => setForm({ ...form, currentStock: e.target.value })} className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Min Stock (Alert)</label>
                  <input type="number" value={form.minStock} onChange={(e) => setForm({ ...form, minStock: e.target.value })} className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Cost per Unit</label>
                  <input type="number" value={form.costPerUnit} onChange={(e) => setForm({ ...form, costPerUnit: e.target.value })} className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary" />
                </div>
              </div>
              <button type="submit" className="w-full bg-primary text-white py-2 rounded-lg hover:bg-red-700 transition">
                {editItem ? 'Update' : 'Add Item'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Adjust Stock Modal */}
      {showAdjustModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full">
            <div className="p-6 border-b flex items-center justify-between">
              <h2 className="text-xl font-bold">Adjust Stock: {adjustItem?.name}</h2>
              <button onClick={() => setShowAdjustModal(false)}><X className="w-6 h-6" /></button>
            </div>
            <form onSubmit={handleAdjust} className="p-6 space-y-4">
              <p className="text-gray-500">Current Stock: <span className="font-bold">{adjustItem?.currentStock} {adjustItem?.unit}</span></p>
              <div>
                <label className="block text-sm font-medium mb-1">Adjustment Type</label>
                <select value={adjustForm.type} onChange={(e) => setAdjustForm({ ...adjustForm, type: e.target.value })} className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary">
                  <option value="restock">Restock (Add)</option>
                  <option value="usage">Usage (Subtract)</option>
                  <option value="waste">Waste (Subtract)</option>
                  <option value="adjustment">Set Exact Value</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Quantity</label>
                <input type="number" value={adjustForm.quantity} onChange={(e) => setAdjustForm({ ...adjustForm, quantity: e.target.value })} required className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Reason (Optional)</label>
                <input type="text" value={adjustForm.reason} onChange={(e) => setAdjustForm({ ...adjustForm, reason: e.target.value })} className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary" />
              </div>
              <button type="submit" className="w-full bg-primary text-white py-2 rounded-lg hover:bg-red-700 transition">
                Adjust Stock
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
