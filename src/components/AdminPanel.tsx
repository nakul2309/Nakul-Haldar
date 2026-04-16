import React, { useState, useEffect } from 'react';
import { Package, ShoppingBag, Plus, Edit, Trash2, Search, X, CheckCircle, Clock, ArrowLeft } from 'lucide-react';
import { Product, Order } from '../types';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

export default function AdminPanel() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'products' | 'orders'>('products');
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [prodRes, orderRes] = await Promise.all([
        fetch('/api/python/products'),
        fetch('/api/python/admin/orders')
      ]);
      if (prodRes.ok) setProducts(await prodRes.json());
      if (orderRes.ok) setOrders(await orderRes.json());
    } catch (error) {
      console.error('Admin fetch error:', error);
      toast.error('Failed to load admin data');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDeleteProduct = async (id: string) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    try {
      const res = await fetch(`/api/python/admin/products/${id}`, { method: 'DELETE' });
      if (res.ok) {
        toast.success('Product deleted');
        fetchData();
      }
    } catch (error) {
      toast.error('Delete failed');
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const method = editingProduct?.id ? 'PUT' : 'POST';
    const url = editingProduct?.id 
      ? `/api/python/admin/products/${editingProduct.id}` 
      : '/api/python/admin/products';

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingProduct)
      });
      if (res.ok) {
        toast.success(editingProduct?.id ? 'Product updated' : 'Product added');
        setIsModalOpen(false);
        setEditingProduct(null);
        fetchData();
      }
    } catch (error) {
      toast.error('Save failed');
    }
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.company.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-10 py-12">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-text-light hover:text-primary transition-colors mb-8 group"
      >
        <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
        <span className="font-bold text-sm uppercase tracking-widest">Back</span>
      </button>

      <div className="flex items-center justify-between mb-12">
        <div>
          <h1 className="text-4xl font-black text-text-dark mb-2">Admin Dashboard</h1>
          <p className="text-text-light font-medium">Manage your products and view customer orders.</p>
        </div>
        <div className="flex bg-bg p-1 rounded-2xl border border-black/5">
          <button 
            onClick={() => setActiveTab('products')}
            className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${activeTab === 'products' ? 'bg-white text-primary shadow-sm' : 'text-text-light hover:text-text-dark'}`}
          >
            <div className="flex items-center gap-2">
              <Package className="h-4 w-4" />
              Products
            </div>
          </button>
          <button 
            onClick={() => setActiveTab('orders')}
            className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${activeTab === 'orders' ? 'bg-white text-primary shadow-sm' : 'text-text-light hover:text-text-dark'}`}
          >
            <div className="flex items-center gap-2">
              <ShoppingBag className="h-4 w-4" />
              Orders
            </div>
          </button>
        </div>
      </div>

      {activeTab === 'products' ? (
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row gap-4 justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-text-light" />
              <input 
                type="text" 
                placeholder="Search products..." 
                className="w-full pl-11 pr-4 py-3 bg-white border border-black/5 rounded-2xl outline-none focus:ring-2 focus:ring-primary/10 transition-all"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <button 
              onClick={() => {
                setEditingProduct({ category: 'Electronics', price: 0, stock: 0 });
                setIsModalOpen(true);
              }}
              className="bg-primary text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2 hover:opacity-90 transition-all shadow-lg shadow-primary/10"
            >
              <Plus className="h-5 w-5" />
              Add Product
            </button>
          </div>

          <div className="bg-white rounded-3xl border border-black/5 overflow-hidden shadow-card">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-bg/50 border-b border-black/5">
                  <th className="px-6 py-4 text-[10px] font-bold text-text-light uppercase tracking-widest">Product</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-text-light uppercase tracking-widest">Category</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-text-light uppercase tracking-widest">Price</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-text-light uppercase tracking-widest">Stock</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-text-light uppercase tracking-widest text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/5">
                {filteredProducts.slice(0, 50).map((product) => (
                  <tr key={product.id} className="hover:bg-bg/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-4">
                        <img src={product.image} alt="" className="w-10 h-10 rounded-lg object-cover" referrerPolicy="no-referrer" />
                        <div>
                          <p className="text-sm font-bold text-text-dark">{product.name}</p>
                          <p className="text-[10px] text-text-light font-bold uppercase tracking-tight">{product.company}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-3 py-1 bg-accent/50 text-primary text-[10px] font-bold rounded-full uppercase">
                        {product.category}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-bold text-text-dark">₹{product.price.toFixed(2)}</td>
                    <td className="px-6 py-4">
                      <span className={`font-bold text-sm ${product.stock < 10 ? 'text-red-500' : 'text-text-dark'}`}>
                        {product.stock}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button 
                          onClick={() => {
                            setEditingProduct(product);
                            setIsModalOpen(true);
                          }}
                          className="p-2 text-text-light hover:text-primary transition-colors"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button 
                          onClick={() => handleDeleteProduct(product.id)}
                          className="p-2 text-text-light hover:text-red-500 transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-6">
            {orders.map((order) => (
              <div key={order.id} className="bg-white rounded-3xl p-8 shadow-card border border-black/5">
                <div className="flex flex-wrap items-center justify-between gap-6 mb-8 pb-8 border-b border-black/5">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary">
                      <ShoppingBag className="h-6 w-6" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-text-light uppercase tracking-widest mb-1">Order ID</p>
                      <p className="text-xl font-black text-text-dark">{order.id}</p>
                    </div>
                  </div>
                  <div className="flex gap-8">
                    <div>
                      <p className="text-xs font-bold text-text-light uppercase tracking-widest mb-1">Customer</p>
                      <p className="text-sm font-bold text-text-dark">{order.userId}</p>
                    </div>
                    <div>
                      <p className="text-xs font-bold text-text-light uppercase tracking-widest mb-1">Date</p>
                      <p className="text-sm font-bold text-text-dark">{new Date(order.createdAt).toLocaleDateString()}</p>
                    </div>
                    <div>
                      <p className="text-xs font-bold text-text-light uppercase tracking-widest mb-1">Status</p>
                      <div className="flex items-center gap-2 text-primary font-bold text-sm">
                        <Clock className="h-4 w-4" />
                        {order.status.toUpperCase()}
                      </div>
                    </div>
                    <div>
                      <p className="text-xs font-bold text-text-light uppercase tracking-widest mb-1">Total</p>
                      <p className="text-lg font-black text-primary">₹{order.total.toFixed(2)}</p>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {order.items.map((item) => (
                    <div key={item.id} className="flex items-center gap-4 bg-bg/30 p-4 rounded-2xl border border-black/5">
                      <img src={item.image} alt="" className="w-12 h-12 rounded-xl object-cover" referrerPolicy="no-referrer" />
                      <div>
                        <p className="text-sm font-bold text-text-dark line-clamp-1">{item.name}</p>
                        <p className="text-xs text-text-light">{item.quantity} x ₹{item.price.toFixed(2)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Product Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/40 backdrop-blur-sm">
          <div className="bg-white w-full max-w-2xl rounded-[40px] shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="px-10 py-8 border-b border-black/5 flex items-center justify-between">
              <h2 className="text-2xl font-black text-text-dark">
                {editingProduct?.id ? 'Edit Product' : 'Add New Product'}
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-bg rounded-full transition-colors">
                <X className="h-6 w-6" />
              </button>
            </div>
            <form onSubmit={handleSaveProduct} className="p-10 space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div className="col-span-2">
                  <label className="block text-xs font-bold text-text-light uppercase tracking-widest mb-2">Product Name</label>
                  <input 
                    required
                    type="text" 
                    className="w-full bg-bg border border-black/5 rounded-2xl px-5 py-3.5 outline-none focus:ring-2 focus:ring-primary/10 transition-all"
                    value={editingProduct?.name || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-text-light uppercase tracking-widest mb-2">Company</label>
                  <input 
                    required
                    type="text" 
                    className="w-full bg-bg border border-black/5 rounded-2xl px-5 py-3.5 outline-none focus:ring-2 focus:ring-primary/10 transition-all"
                    value={editingProduct?.company || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, company: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-text-light uppercase tracking-widest mb-2">Category</label>
                  <select 
                    className="w-full bg-bg border border-black/5 rounded-2xl px-5 py-3.5 outline-none focus:ring-2 focus:ring-primary/10 transition-all"
                    value={editingProduct?.category || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, category: e.target.value })}
                  >
                    {['Electronics', 'Fashion', 'Home & Kitchen', 'Beauty', 'Books', 'Sports'].map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-text-light uppercase tracking-widest mb-2">Price (₹)</label>
                  <input 
                    required
                    type="number" 
                    className="w-full bg-bg border border-black/5 rounded-2xl px-5 py-3.5 outline-none focus:ring-2 focus:ring-primary/10 transition-all"
                    value={editingProduct?.price || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, price: parseFloat(e.target.value) })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-text-light uppercase tracking-widest mb-2">Stock</label>
                  <input 
                    required
                    type="number" 
                    className="w-full bg-bg border border-black/5 rounded-2xl px-5 py-3.5 outline-none focus:ring-2 focus:ring-primary/10 transition-all"
                    value={editingProduct?.stock || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, stock: parseInt(e.target.value) })}
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-bold text-text-light uppercase tracking-widest mb-2">Image URL</label>
                  <input 
                    required
                    type="text" 
                    className="w-full bg-bg border border-black/5 rounded-2xl px-5 py-3.5 outline-none focus:ring-2 focus:ring-primary/10 transition-all"
                    value={editingProduct?.image || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, image: e.target.value })}
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-bold text-text-light uppercase tracking-widest mb-2">Description</label>
                  <textarea 
                    required
                    className="w-full bg-bg border border-black/5 rounded-2xl px-5 py-3.5 outline-none focus:ring-2 focus:ring-primary/10 transition-all min-h-[100px]"
                    value={editingProduct?.description || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, description: e.target.value })}
                  />
                </div>
              </div>
              <div className="flex gap-4 pt-4">
                <button 
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 bg-bg text-text-dark py-4 rounded-2xl font-bold hover:bg-black/5 transition-all"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="flex-1 bg-primary text-white py-4 rounded-2xl font-bold hover:opacity-90 transition-all shadow-lg shadow-primary/20"
                >
                  Save Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
