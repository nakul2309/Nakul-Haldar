import { Trash2, Plus, Minus, ArrowRight, CreditCard, Smartphone, Landmark, Ticket, ArrowLeft } from 'lucide-react';
import { CartItem } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

interface CartProps {
  items: CartItem[];
  onUpdateQuantity: (id: string, delta: number) => void;
  onRemove: (id: string) => void;
  onCheckout: (paymentMethod: 'upi' | 'card' | 'netbanking', discount: number) => void;
}

export default function Cart({ items, onUpdateQuantity, onRemove, onCheckout }: CartProps) {
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'card' | 'netbanking'>('card');
  const [couponCode, setCouponCode] = useState('');
  const [discount, setDiscount] = useState(0);
  const navigate = useNavigate();

  const subtotal = items.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const shipping = subtotal > 100 ? 0 : 15;
  const discountAmount = (subtotal * discount) / 100;
  const total = subtotal + shipping - discountAmount;

  const applyCoupon = () => {
    const code = couponCode.toUpperCase().trim();
    if (code === 'SWIFT20') {
      setDiscount(20);
      toast.success('20% discount applied!');
    } else if (code === 'WELCOME10') {
      setDiscount(10);
      toast.success('10% discount applied!');
    } else {
      toast.error('Invalid coupon code');
      setDiscount(0);
    }
  };

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <div className="bg-white p-8 rounded-full shadow-card mb-6">
          <Trash2 className="h-12 w-12 text-text-light" />
        </div>
        <h2 className="text-2xl font-bold text-text-dark mb-2">Your cart is empty</h2>
        <p className="text-text-light mb-8">Looks like you haven't added anything to your cart yet.</p>
        <button 
          onClick={() => navigate('/')}
          className="bg-primary text-white px-8 py-3 rounded-lg font-bold hover:opacity-90 transition-opacity"
        >
          Start Shopping
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-text-light hover:text-primary transition-colors group"
      >
        <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
        <span className="font-bold text-sm uppercase tracking-widest">Back</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-4">
          <AnimatePresence mode="popLayout">
            {items.map((item) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="flex items-center gap-6 bg-white p-5 rounded-2xl shadow-card border border-transparent"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-24 h-24 object-cover rounded-xl bg-bg"
                  referrerPolicy="no-referrer"
                />
                <div className="flex-1">
                  <h3 className="font-bold text-text-dark">{item.name}</h3>
                  <p className="text-xs text-text-light mb-3 uppercase tracking-wider">{item.category}</p>
                  <div className="flex items-center gap-6">
                    <div className="flex items-center bg-bg rounded-lg p-1">
                      <button
                        onClick={() => onUpdateQuantity(item.id, -1)}
                        className="p-1 hover:text-primary transition-colors"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="px-4 font-bold text-sm">{item.quantity}</span>
                      <button
                        onClick={() => onUpdateQuantity(item.id, 1)}
                        className="p-1 hover:text-primary transition-colors"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                    <button
                      onClick={() => onRemove(item.id)}
                      className="text-text-light hover:text-red-500 text-xs font-bold uppercase tracking-tighter transition-colors"
                    >
                      Remove
                    </button>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-extrabold text-xl text-primary">₹{(item.price * item.quantity).toFixed(2)}</p>
                  <p className="text-[10px] text-text-light uppercase tracking-widest font-bold">₹{item.price.toFixed(2)} each</p>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        <div className="lg:col-span-1">
          <div className="bg-white p-8 rounded-2xl shadow-card sticky top-24">
            <h2 className="text-xl font-bold text-text-dark mb-6">Order Summary</h2>
            
            <div className="mb-8">
              <h3 className="text-xs font-bold text-text-light uppercase tracking-widest mb-4">Payment Method</h3>
              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={() => setPaymentMethod('card')}
                  className={`flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all ${
                    paymentMethod === 'card' ? 'border-primary bg-primary/5 text-primary' : 'border-black/5 text-text-light hover:border-primary/20'
                  }`}
                >
                  <CreditCard className="h-5 w-5 mb-1" />
                  <span className="text-[10px] font-bold uppercase">Card</span>
                </button>
                <button
                  onClick={() => setPaymentMethod('upi')}
                  className={`flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all ${
                    paymentMethod === 'upi' ? 'border-primary bg-primary/5 text-primary' : 'border-black/5 text-text-light hover:border-primary/20'
                  }`}
                >
                  <Smartphone className="h-5 w-5 mb-1" />
                  <span className="text-[10px] font-bold uppercase">UPI</span>
                </button>
                <button
                  onClick={() => setPaymentMethod('netbanking')}
                  className={`flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all ${
                    paymentMethod === 'netbanking' ? 'border-primary bg-primary/5 text-primary' : 'border-black/5 text-text-light hover:border-primary/20'
                  }`}
                >
                  <Landmark className="h-5 w-5 mb-1" />
                  <span className="text-[10px] font-bold uppercase">Net</span>
                </button>
              </div>
            </div>

            <div className="mb-8">
              <h3 className="text-xs font-bold text-text-light uppercase tracking-widest mb-4">Coupon Code</h3>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Ticket className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-light" />
                  <input
                    type="text"
                    placeholder="Enter code"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 bg-bg border border-black/5 rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary/10 transition-all uppercase"
                  />
                </div>
                <button
                  onClick={applyCoupon}
                  className="bg-text-dark text-white px-4 py-2 rounded-xl text-xs font-bold hover:opacity-90 transition-all"
                >
                  Apply
                </button>
              </div>
              <p className="text-[10px] text-text-light mt-2 italic">Try SWIFT20 or WELCOME10</p>
            </div>

            <div className="space-y-4 mb-8">
              <div className="flex justify-between text-text-light text-sm font-medium">
                <span>Subtotal</span>
                <span className="text-text-dark">₹{subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-text-light text-sm font-medium">
                <span>Shipping</span>
                <span className="text-text-dark">{shipping === 0 ? 'Free' : `₹${shipping.toFixed(2)}`}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-green-600 text-sm font-bold">
                  <span>Discount ({discount}%)</span>
                  <span>-₹{discountAmount.toFixed(2)}</span>
                </div>
              )}
              <div className="border-t border-black/5 pt-4 flex justify-between text-2xl font-extrabold text-primary">
                <span>Total</span>
                <span>₹{total.toFixed(2)}</span>
              </div>
            </div>
            <button
              onClick={() => onCheckout(paymentMethod, discount)}
              className="w-full bg-primary text-white py-4 rounded-xl font-bold text-lg hover:opacity-90 transition-all flex items-center justify-center gap-3 shadow-lg shadow-primary/10"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="h-5 w-5" />
            </button>
            <p className="text-center text-[10px] text-text-light uppercase tracking-widest font-bold mt-6">
              Secure checkout powered by Stripe
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
