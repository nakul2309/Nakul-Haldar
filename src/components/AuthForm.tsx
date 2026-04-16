import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/src/contexts/AuthContext';
import toast from 'react-hot-toast';
import { motion } from 'motion/react';
import { Mail, Lock, User, ArrowRight } from 'lucide-react';

interface AuthFormProps {
  type: 'login' | 'signup';
}

export default function AuthForm({ type }: AuthFormProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const endpoint = type === 'login' ? '/api/python/login' : '/api/python/signup';
      const body = type === 'login' ? { email, password } : { email, password, name };

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const data = await response.json();

      if (response.ok) {
        login(data.token, data.user);
        toast.success(type === 'login' ? 'Welcome back!' : 'Account created successfully!');
        navigate('/');
      } else {
        console.error('Auth error:', data);
        toast.error(data.error || 'Authentication failed');
      }
    } catch (error) {
      console.error('Network error:', error);
      toast.error('Network error. Please check if the server is running.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-2 bg-white rounded-[40px] shadow-2xl overflow-hidden border border-black/5">
      {/* Left Side - Visual */}
      <div className="hidden md:flex flex-col justify-between p-12 bg-primary text-white relative overflow-hidden">
        <div className="relative z-10">
          <Link to="/" className="text-2xl font-black tracking-tighter mb-12 block">SwiftCart</Link>
          <h2 className="text-5xl font-black leading-[0.9] tracking-tighter mb-6">
            {type === 'login' ? 'WELCOME\nBACK' : 'JOIN THE\nREVOLUTION'}
          </h2>
          <p className="text-white/70 font-medium max-w-xs">
            {type === 'login' 
              ? 'Access your personalized sustainable shopping experience.' 
              : 'Start your journey towards conscious consumption today.'}
          </p>
        </div>
        
        <div className="relative z-10 flex items-center gap-4">
          <div className="flex -space-x-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="w-10 h-10 rounded-full border-2 border-primary bg-accent overflow-hidden">
                <img src={`https://i.pravatar.cc/100?img=${i+10}`} alt="user" />
              </div>
            ))}
          </div>
          <p className="text-xs font-bold text-white/80">Join 10k+ conscious shoppers</p>
        </div>

        {/* Decorative elements */}
        <div className="absolute -right-20 -top-20 w-80 h-80 bg-secondary/20 rounded-full blur-3xl" />
        <div className="absolute -left-20 -bottom-20 w-80 h-80 bg-accent/10 rounded-full blur-3xl" />
      </div>

      {/* Right Side - Form */}
      <div className="p-12 flex flex-col justify-center">
        <div className="mb-10">
          <h3 className="text-2xl font-black text-text-dark mb-2">
            {type === 'login' ? 'Sign In' : 'Create Account'}
          </h3>
          <p className="text-text-light text-sm font-medium">
            Please enter your details to continue.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {type === 'signup' && (
            <div className="space-y-2">
              <label className="text-[11px] font-black text-text-light uppercase tracking-widest ml-1">Full Name</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-text-light">
                  <User className="h-4 w-4" />
                </div>
                <input
                  type="text"
                  required
                  className="w-full pl-11 pr-4 py-4 bg-bg border border-black/5 rounded-2xl outline-none focus:ring-2 focus:ring-primary/10 focus:border-primary/20 transition-all text-sm font-medium"
                  placeholder="John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
            </div>
          )}

          <div className="space-y-2">
            <label className="text-[11px] font-black text-text-light uppercase tracking-widest ml-1">Email Address</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-text-light">
                <Mail className="h-4 w-4" />
              </div>
              <input
                type="email"
                required
                className="w-full pl-11 pr-4 py-4 bg-bg border border-black/5 rounded-2xl outline-none focus:ring-2 focus:ring-primary/10 focus:border-primary/20 transition-all text-sm font-medium"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[11px] font-black text-text-light uppercase tracking-widest ml-1">Password</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-text-light">
                <Lock className="h-4 w-4" />
              </div>
              <input
                type="password"
                required
                className="w-full pl-11 pr-4 py-4 bg-bg border border-black/5 rounded-2xl outline-none focus:ring-2 focus:ring-primary/10 focus:border-primary/20 transition-all text-sm font-medium"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-primary text-white py-5 rounded-2xl font-black text-sm uppercase tracking-widest flex items-center justify-center gap-3 hover:opacity-90 transition-all disabled:opacity-50 shadow-xl shadow-primary/20 active:scale-[0.98]"
          >
            {isLoading ? 'Processing...' : type === 'login' ? 'Sign In' : 'Sign Up'}
            {!isLoading && <ArrowRight className="h-4 w-4" />}
          </button>
        </form>

        <div className="mt-10 text-center">
          <p className="text-sm text-text-light font-medium">
            {type === 'login' ? "Don't have an account?" : "Already have an account?"}{' '}
            <Link 
              to={type === 'login' ? "/signup" : "/login"} 
              className="text-primary font-black hover:underline ml-1"
            >
              {type === 'login' ? 'Sign Up' : 'Sign In'}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
