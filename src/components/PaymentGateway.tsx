import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CreditCard, Smartphone, Landmark, ShieldCheck, ArrowLeft, CheckCircle2, Loader2, QrCode } from 'lucide-react';
import toast from 'react-hot-toast';

interface PaymentGatewayProps {
  total: number;
  paymentMethod: 'upi' | 'card' | 'netbanking';
  onSuccess: () => void;
  onCancel: () => void;
}

export default function PaymentGateway({ total, paymentMethod, onSuccess, onCancel }: PaymentGatewayProps) {
  const [step, setStep] = useState<'processing' | 'success'>('processing');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Simulate initial loading
    setLoading(true);
    const timer = setTimeout(() => setLoading(false), 1500);
    return () => clearTimeout(timer);
  }, []);

  const handlePay = () => {
    setLoading(true);
    // Simulate payment processing
    setTimeout(() => {
      setLoading(false);
      setStep('success');
      setTimeout(() => {
        onSuccess();
      }, 2000);
    }, 2500);
  };

  if (step === 'success') {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', damping: 12 }}
          className="w-24 h-24 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-6"
        >
          <CheckCircle2 className="h-12 w-12" />
        </motion.div>
        <h2 className="text-3xl font-black text-text-dark mb-2">Payment Successful!</h2>
        <p className="text-text-light font-medium">Your order has been placed successfully.</p>
        <p className="text-sm text-text-light mt-4">Redirecting you to order confirmation...</p>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto">
      <button
        onClick={onCancel}
        className="flex items-center gap-2 text-text-light hover:text-primary transition-colors mb-8 group"
      >
        <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
        <span className="font-bold text-sm uppercase tracking-widest">Back to Cart</span>
      </button>

      <div className="bg-white rounded-[40px] shadow-2xl border border-black/5 overflow-hidden">
        <div className="bg-primary p-10 text-white">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs font-bold uppercase tracking-[0.2em] opacity-80">Amount to Pay</span>
            <ShieldCheck className="h-5 w-5 opacity-80" />
          </div>
          <div className="text-5xl font-black">₹{total.toFixed(2)}</div>
        </div>

        <div className="p-10">
          <AnimatePresence mode="wait">
            {loading ? (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center py-10"
              >
                <Loader2 className="h-12 w-12 text-primary animate-spin mb-4" />
                <p className="text-text-light font-bold uppercase tracking-widest text-xs">Securing Connection...</p>
              </motion.div>
            ) : (
              <motion.div
                key="content"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-8"
              >
                {paymentMethod === 'upi' && (
                  <div className="text-center space-y-6">
                    <div className="flex items-center justify-center gap-3 text-primary mb-4">
                      <Smartphone className="h-6 w-6" />
                      <h3 className="text-xl font-black">UPI Payment</h3>
                    </div>
                    <div className="bg-bg p-8 rounded-3xl inline-block border-2 border-dashed border-black/10">
                      <QrCode className="h-48 w-48 text-text-dark" />
                    </div>
                    <p className="text-text-light text-sm font-medium">
                      Scan this QR code using any UPI app<br />(Google Pay, PhonePe, Paytm, etc.)
                    </p>
                    <div className="pt-4">
                      <button
                        onClick={handlePay}
                        className="w-full bg-primary text-white py-4 rounded-2xl font-bold hover:opacity-90 transition-all shadow-lg shadow-primary/20"
                      >
                        I have paid
                      </button>
                    </div>
                  </div>
                )}

                {paymentMethod === 'card' && (
                  <div className="space-y-6">
                    <div className="flex items-center gap-3 text-primary mb-4">
                      <CreditCard className="h-6 w-6" />
                      <h3 className="text-xl font-black">Credit / Debit Card</h3>
                    </div>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-[10px] font-bold text-text-light uppercase tracking-widest mb-2">Card Number</label>
                        <input
                          type="text"
                          placeholder="0000 0000 0000 0000"
                          className="w-full bg-bg border border-black/5 rounded-2xl px-5 py-4 outline-none focus:ring-2 focus:ring-primary/10 transition-all font-mono"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[10px] font-bold text-text-light uppercase tracking-widest mb-2">Expiry Date</label>
                          <input
                            type="text"
                            placeholder="MM / YY"
                            className="w-full bg-bg border border-black/5 rounded-2xl px-5 py-4 outline-none focus:ring-2 focus:ring-primary/10 transition-all font-mono"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-text-light uppercase tracking-widest mb-2">CVV</label>
                          <input
                            type="password"
                            placeholder="***"
                            className="w-full bg-bg border border-black/5 rounded-2xl px-5 py-4 outline-none focus:ring-2 focus:ring-primary/10 transition-all font-mono"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-text-light uppercase tracking-widest mb-2">Card Holder Name</label>
                        <input
                          type="text"
                          placeholder="JOHN DOE"
                          className="w-full bg-bg border border-black/5 rounded-2xl px-5 py-4 outline-none focus:ring-2 focus:ring-primary/10 transition-all uppercase"
                        />
                      </div>
                    </div>
                    <button
                      onClick={handlePay}
                      className="w-full bg-primary text-white py-4 rounded-2xl font-bold hover:opacity-90 transition-all shadow-lg shadow-primary/20 mt-4"
                    >
                      Pay ₹{total.toFixed(2)}
                    </button>
                  </div>
                )}

                {paymentMethod === 'netbanking' && (
                  <div className="space-y-6">
                    <div className="flex items-center gap-3 text-primary mb-4">
                      <Landmark className="h-6 w-6" />
                      <h3 className="text-xl font-black">Net Banking</h3>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      {['HDFC Bank', 'ICICI Bank', 'SBI', 'Axis Bank', 'Kotak', 'Yes Bank'].map((bank) => (
                        <button
                          key={bank}
                          onClick={handlePay}
                          className="p-4 bg-bg border border-black/5 rounded-2xl text-sm font-bold text-text-dark hover:border-primary/20 hover:bg-primary/5 transition-all text-left"
                        >
                          {bank}
                        </button>
                      ))}
                    </div>
                    <div className="pt-4">
                      <select className="w-full bg-bg border border-black/5 rounded-2xl px-5 py-4 outline-none focus:ring-2 focus:ring-primary/10 transition-all text-sm font-bold text-text-dark">
                        <option>Other Banks</option>
                        <option>Bank of Baroda</option>
                        <option>Canara Bank</option>
                        <option>Union Bank</option>
                      </select>
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="mt-8 flex items-center justify-center gap-6 opacity-40">
        <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/d/d6/Visa_2021.svg/1200px-Visa_2021.svg.png" alt="Visa" className="h-4 object-contain" referrerPolicy="no-referrer" />
        <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/2/2a/Mastercard-logo.svg/1280px-Mastercard-logo.svg.png" alt="Mastercard" className="h-6 object-contain" referrerPolicy="no-referrer" />
        <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/e/e1/UPI-Logo.png/1200px-UPI-Logo.png" alt="UPI" className="h-4 object-contain" referrerPolicy="no-referrer" />
      </div>
    </div>
  );
}
