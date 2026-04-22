import React, { useState } from 'react';
import { User, Mail, Phone, Calendar, MapPin, Package, Star, CreditCard, Shield, LogOut, ChevronRight, Plus, Trash2, Edit2, Check, X, ArrowLeft } from 'lucide-react';
import { useAuth, User as UserType } from '../contexts/AuthContext';
import { Order } from '../types';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

interface ProfileProps {
  orders: Order[];
}

export default function Profile({ orders }: ProfileProps) {
  const { user, logout, updateUser } = useAuth();
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [editFormData, setEditFormData] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
  });
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [newAddress, setNewAddress] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  if (!user) return null;

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const response = await fetch('/api/python/user/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: user.email,
          name: editFormData.name,
          phone: editFormData.phone,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        updateUser(data.user);
        setIsEditing(false);
        toast.success('Profile updated successfully');
      } else {
        toast.error('Failed to update profile');
      }
    } catch (error) {
      toast.error('Something went wrong');
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddAddress = async () => {
    if (!newAddress.trim()) return;
    setIsSaving(true);
    try {
      const updatedAddresses = [...(user.addresses || []), newAddress.trim()];
      const response = await fetch('/api/python/user/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: user.email,
          addresses: updatedAddresses,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        updateUser(data.user);
        setNewAddress('');
        setShowAddressModal(false);
        toast.success('Address added');
      }
    } catch (error) {
      toast.error('Failed to add address');
    } finally {
      setIsSaving(false);
    }
  };

  const handleRemoveAddress = async (index: number) => {
    setIsSaving(true);
    try {
      const updatedAddresses = [...(user.addresses || [])];
      updatedAddresses.splice(index, 1);
      const response = await fetch('/api/python/user/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: user.email,
          addresses: updatedAddresses,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        updateUser(data.user);
        toast.success('Address removed');
      }
    } catch (error) {
      toast.error('Failed to remove address');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto py-16 px-10">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-text-light hover:text-primary transition-colors mb-8 group"
      >
        <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
        <span className="font-bold text-sm uppercase tracking-widest">Back</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Profile Sidebar */}
        <div className="lg:col-span-1 space-y-6">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-[40px] shadow-card overflow-hidden border border-black/5"
          >
            <div className="bg-primary h-32 relative">
              <div className="absolute -bottom-10 left-1/2 -translate-x-1/2">
                <div className="w-24 h-24 bg-accent rounded-3xl border-4 border-white flex items-center justify-center text-4xl font-black text-primary shadow-xl">
                  {user.name[0]}
                </div>
              </div>
            </div>
            <div className="pt-14 pb-8 px-8 text-center">
              <h1 className="text-2xl font-black text-text-dark mb-1">{user.name}</h1>
              <p className="text-text-light text-sm font-medium mb-6">{user.email}</p>
              <div className="flex items-center justify-center gap-2 mb-8">
                <span className="px-3 py-1 bg-green-100 text-green-600 text-[10px] font-bold rounded-full uppercase tracking-widest">
                  {user.role || 'Customer'}
                </span>
                <span className="px-3 py-1 bg-bg text-text-light text-[10px] font-bold rounded-full uppercase tracking-widest">
                  Verified
                </span>
              </div>
              <button 
                onClick={logout}
                className="w-full flex items-center justify-center gap-2 bg-bg text-text-dark py-3.5 rounded-2xl font-bold hover:bg-red-50 hover:text-red-500 transition-all border border-black/5 group"
              >
                <LogOut className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
                Sign Out
              </button>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-[32px] p-6 shadow-card border border-black/5"
          >
            <h3 className="text-xs font-bold text-text-light uppercase tracking-widest mb-4 px-2">Account Menu</h3>
            <div className="space-y-1">
              {[
                { icon: Package, label: 'My Orders', path: '/orders' },
                { icon: Star, label: 'My Reviews', path: '#' },
                { icon: CreditCard, label: 'Payment Methods', path: '#' },
                { icon: Shield, label: 'Security Settings', path: '#' },
              ].map((item, i) => (
                <Link 
                  key={i}
                  to={item.path}
                  className="flex items-center justify-between p-3 rounded-xl hover:bg-bg transition-all group"
                >
                  <div className="flex items-center gap-3">
                    <item.icon className="h-4 w-4 text-text-light group-hover:text-primary transition-colors" />
                    <span className="text-sm font-bold text-text-dark">{item.label}</span>
                  </div>
                  <ChevronRight className="h-4 w-4 text-text-light group-hover:translate-x-1 transition-transform" />
                </Link>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-[40px] p-10 shadow-card border border-black/5"
          >
            <div className="flex items-center justify-between mb-10">
              <h2 className="text-2xl font-black text-text-dark tracking-tight">Personal Information</h2>
              <button 
                onClick={() => setIsEditing(!isEditing)}
                className="text-primary text-sm font-bold hover:underline"
              >
                {isEditing ? 'Cancel' : 'Edit Details'}
              </button>
            </div>
            
            <form onSubmit={handleUpdateProfile} className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-text-light">
                  <User className="h-3.5 w-3.5" />
                  <span className="text-[10px] font-bold uppercase tracking-widest">Full Name</span>
                </div>
                {isEditing ? (
                  <input 
                    type="text"
                    value={editFormData.name}
                    onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                    className="w-full bg-bg border border-black/5 rounded-xl px-4 py-2 font-bold text-lg outline-none focus:ring-2 focus:ring-primary/20"
                  />
                ) : (
                  <p className="text-text-dark font-bold text-lg border-b border-black/5 pb-3">{user.name}</p>
                )}
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-text-light">
                  <Mail className="h-3.5 w-3.5" />
                  <span className="text-[10px] font-bold uppercase tracking-widest">Email Address</span>
                </div>
                <p className="text-text-dark font-bold text-lg border-b border-black/5 pb-3 opacity-60">{user.email}</p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-text-light">
                  <Phone className="h-3.5 w-3.5" />
                  <span className="text-[10px] font-bold uppercase tracking-widest">Phone Number</span>
                </div>
                {isEditing ? (
                  <input 
                    type="text"
                    value={editFormData.phone}
                    onChange={(e) => setEditFormData({ ...editFormData, phone: e.target.value })}
                    className="w-full bg-bg border border-black/5 rounded-xl px-4 py-2 font-bold text-lg outline-none focus:ring-2 focus:ring-primary/20"
                    placeholder="+91 98765 43210"
                  />
                ) : (
                  <p className="text-text-dark font-bold text-lg border-b border-black/5 pb-3">{user.phone || 'Not provided'}</p>
                )}
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-text-light">
                  <Calendar className="h-3.5 w-3.5" />
                  <span className="text-[10px] font-bold uppercase tracking-widest">Member Since</span>
                </div>
                <p className="text-text-dark font-bold text-lg border-b border-black/5 pb-3">
                  {new Date(user.joinedAt || Date.now()).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
                </p>
              </div>

              {isEditing && (
                <div className="md:col-span-2 pt-4">
                  <button 
                    disabled={isSaving}
                    type="submit"
                    className="bg-primary text-white px-8 py-3 rounded-2xl font-bold hover:opacity-90 transition-all flex items-center gap-2"
                  >
                    {isSaving && <div className="animate-spin h-4 w-4 border-2 border-white/30 border-t-white rounded-full" />}
                    Save Changes
                  </button>
                </div>
              )}
            </form>
          </motion.div>

          {/* Addresses Section */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-[40px] p-10 shadow-card border border-black/5"
          >
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-black text-text-dark tracking-tight">Manage Addresses</h2>
              <button 
                onClick={() => setShowAddressModal(true)}
                className="flex items-center gap-2 bg-primary/5 text-primary px-4 py-2 rounded-xl text-xs font-bold hover:bg-primary hover:text-white transition-all"
              >
                <Plus className="h-3.5 w-3.5" />
                Add New
              </button>
            </div>

            <div className="space-y-4">
              {user.addresses && user.addresses.length > 0 ? (
                user.addresses.map((addr, idx) => (
                  <div key={idx} className="flex items-start justify-between p-6 bg-bg rounded-3xl border border-black/5 group">
                    <div className="flex gap-4">
                      <div className="mt-1 p-2 bg-white rounded-xl text-primary">
                        <MapPin className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-text-light uppercase tracking-widest mb-1">
                          {idx === 0 ? 'Default Address' : `Address ${idx + 1}`}
                        </p>
                        <p className="text-text-dark font-bold leading-relaxed">{addr}</p>
                      </div>
                    </div>
                    <button 
                      onClick={() => handleRemoveAddress(idx)}
                      className="p-2 text-text-light hover:text-red-500 hover:bg-red-50 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))
              ) : (
                <div className="text-center py-10 bg-bg rounded-3xl border border-dashed border-black/10">
                  <p className="text-text-light text-sm">No addresses added yet.</p>
                </div>
              )}
            </div>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Link to="/orders" className="bg-primary p-8 rounded-[32px] text-white shadow-lg shadow-primary/20 hover:scale-[1.02] transition-transform">
              <div className="flex items-center gap-3 mb-4">
                <Package className="h-5 w-5 opacity-80" />
                <span className="text-[10px] font-bold uppercase tracking-widest opacity-80">Orders</span>
              </div>
              <div className="text-4xl font-black mb-1">{orders.length}</div>
              <p className="text-xs font-medium opacity-70">View History</p>
            </Link>
            <div className="bg-white p-8 rounded-[32px] border border-black/5 shadow-card">
              <div className="flex items-center gap-3 mb-4">
                <Star className="h-5 w-5 text-primary" />
                <span className="text-[10px] font-bold text-text-light uppercase tracking-widest">Points</span>
              </div>
              <div className="text-4xl font-black text-text-dark mb-1">2,450</div>
              <p className="text-xs font-medium text-text-light">Reward balance</p>
            </div>
            <div className="bg-white p-8 rounded-[32px] border border-black/5 shadow-card">
              <div className="flex items-center gap-3 mb-4">
                <CreditCard className="h-5 w-5 text-primary" />
                <span className="text-[10px] font-bold text-text-light uppercase tracking-widest">Wallet</span>
              </div>
              <div className="text-4xl font-black text-text-dark mb-1">₹0.00</div>
              <p className="text-xs font-medium text-text-light">Available credit</p>
            </div>
          </div>
        </div>
      </div>

      {/* Add Address Modal */}
      <AnimatePresence>
        {showAddressModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAddressModal(false)}
              className="absolute inset-0 bg-text-dark/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-md bg-white rounded-[40px] p-10 shadow-2xl overflow-hidden"
            >
              <button 
                onClick={() => setShowAddressModal(false)}
                className="absolute top-6 right-6 p-2 hover:bg-bg rounded-full transition-all"
              >
                <X className="h-5 w-5 text-text-light" />
              </button>
              <div className="mb-8 text-center">
                <div className="w-16 h-16 bg-primary/5 text-primary rounded-3xl flex items-center justify-center mx-auto mb-4">
                  <MapPin className="h-8 w-8" />
                </div>
                <h2 className="text-2xl font-black text-text-dark tracking-tight">Add New Address</h2>
                <p className="text-text-light text-sm mt-1">Enter your shipping information</p>
              </div>

              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-text-light uppercase tracking-widest ml-1">Address Details</label>
                  <textarea 
                    value={newAddress}
                    onChange={(e) => setNewAddress(e.target.value)}
                    rows={4}
                    placeholder="Street, City, State, ZIP..."
                    className="w-full bg-bg border border-black/5 rounded-3xl px-6 py-4 text-sm font-medium outline-none focus:ring-2 focus:ring-primary/20 resize-none"
                  />
                </div>
                <button 
                  onClick={handleAddAddress}
                  disabled={!newAddress.trim() || isSaving}
                  className="w-full bg-primary text-white py-4 rounded-3xl font-black text-sm uppercase tracking-widest hover:opacity-90 transition-all flex items-center justify-center gap-2 shadow-xl shadow-primary/20"
                >
                  {isSaving && <div className="animate-spin h-4 w-4 border-2 border-white/30 border-t-white rounded-full" />}
                  Save Address
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
