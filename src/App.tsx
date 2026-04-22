import { ShoppingCart, User, Search, Menu, X, CreditCard, MapPin, Phone, Mail, Calendar, Package, Shield, LogOut, ChevronRight, Star, ArrowLeft } from 'lucide-react';
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate, Link } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { cn, fuzzySearch } from './lib/utils';
import Header from './components/Header';
import Footer from './components/Footer';
import ProductCard from './components/ProductCard';
import Cart from './components/Cart';
import AuthForm from './components/AuthForm';
import ProductDetail from './components/ProductDetail';
import AdminPanel from './components/AdminPanel';
import PaymentGateway from './components/PaymentGateway';
import Profile from './components/Profile';
import ComparePage from './components/ComparePage';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { MOCK_PRODUCTS } from './constants';
import { Product, CartItem, Order } from './types';
import toast from 'react-hot-toast';

function HomePage({ onAddToCart, onToggleCompare, compareList, searchQuery, categoryFilter, products, isLoading }: { 
  onAddToCart: (p: Product) => void;
  onToggleCompare: (p: Product) => void;
  compareList: Product[];
  searchQuery: string;
  categoryFilter: string;
  products: Product[];
  isLoading: boolean;
}) {
  const [sortBy, setSortBy] = useState<'rating' | 'price-low' | 'price-high'>('rating');
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 30000]);
  const [pendingPriceRange, setPendingPriceRange] = useState<[number, number]>([0, 30000]);
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [minRating, setMinRating] = useState<number>(0);
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const brands = useMemo(() => {
    const allBrands = products.map(p => p.company);
    return Array.from(new Set(allBrands)).sort();
  }, [products]);

  const filteredProducts = useMemo(() => {
    let result = products.filter(product => {
      const matchesSearch = fuzzySearch(product.name, searchQuery) || 
                           fuzzySearch(product.description, searchQuery) ||
                           fuzzySearch(product.company, searchQuery);
      const matchesCategory = categoryFilter === 'All' || product.category === categoryFilter;
      const matchesPrice = product.price >= priceRange[0] && product.price <= priceRange[1];
      const matchesBrand = selectedBrands.length === 0 || selectedBrands.includes(product.company);
      const matchesRating = product.rating >= minRating;
      
      return matchesSearch && matchesCategory && matchesPrice && matchesBrand && matchesRating;
    });

    if (sortBy === 'rating') {
      result.sort((a, b) => b.rating - a.rating);
    } else if (sortBy === 'price-low') {
      result.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-high') {
      result.sort((a, b) => b.price - a.price);
    }

    return result;
  }, [products, searchQuery, categoryFilter, sortBy, priceRange, selectedBrands, minRating]);

  const scrollToProducts = () => {
    const element = document.getElementById('products-section');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <main className="px-10 py-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Hero Banner */}
      <section className="lg:col-span-2 relative rounded-2xl overflow-hidden bg-accent p-10 flex flex-col justify-center min-h-[350px]">
        <img 
          src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1200&q=80" 
          alt="Hero Background"
          className="absolute inset-0 w-full h-full object-cover opacity-20 pointer-events-none"
          referrerPolicy="no-referrer"
        />
        <div className="relative z-10">
          <div className="bg-secondary text-white px-3 py-1 rounded text-xs font-bold w-fit mb-3">
            SUMMER SALE
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold text-primary leading-tight mb-4">
            The Premium<br />Home Collection
          </h1>
          <p className="text-text-light text-sm max-w-xs mb-6">
            Crafted from recycled materials. Better for you, better for the planet.
          </p>
          <button 
            onClick={scrollToProducts}
            className="bg-primary text-white px-7 py-3 rounded-lg font-semibold w-fit hover:opacity-90 transition-opacity"
          >
            Explore Now
          </button>
        </div>
        {/* Decorative circle */}
        <div className="absolute -right-5 -bottom-5 w-64 h-64 bg-white rounded-full opacity-30 pointer-events-none" />
      </section>

      {/* Side Column */}
      <aside className="flex flex-col gap-5">
        {/* Advanced Filters */}
        <div className="bg-white p-8 rounded-[32px] shadow-card border border-black/5">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-black text-text-dark">Filters</h3>
            <button 
              onClick={() => {
                setPriceRange([0, 30000]);
                setPendingPriceRange([0, 30000]);
                setSelectedBrands([]);
                setMinRating(0);
                setSortBy('rating');
              }}
              className="text-[10px] font-bold text-primary uppercase tracking-widest hover:underline"
            >
              Reset
            </button>
          </div>

          <div className="space-y-8">
            {/* Price Range */}
            <div>
              <label className="block text-[10px] font-bold text-text-light uppercase tracking-widest mb-4">Price Range</label>
              <div className="space-y-4">
                <div className="flex items-center justify-between text-sm font-bold text-text-dark">
                  <span>₹{pendingPriceRange[0]}</span>
                  <span>₹{pendingPriceRange[1]}</span>
                </div>
                <input 
                  type="range" 
                  min="0" 
                  max="30000" 
                  step="500"
                  value={pendingPriceRange[1]}
                  onChange={(e) => setPendingPriceRange([pendingPriceRange[0], parseInt(e.target.value)])}
                  className="w-full h-1.5 bg-bg rounded-lg appearance-none cursor-pointer accent-primary"
                />
                
                {/* Price Quick Filters */}
                <div className="grid grid-cols-2 gap-2 mt-4">
                  {[
                    { label: 'Under ₹500', range: [0, 500] },
                    { label: '₹500 - ₹2000', range: [500, 2000] },
                    { label: '₹2000 - ₹10000', range: [2000, 10000] },
                    { label: 'Above ₹10000', range: [10000, 30000] }
                  ].map((btn) => (
                    <button
                      key={btn.label}
                      onClick={() => setPendingPriceRange(btn.range as [number, number])}
                      className={cn(
                        "text-[9px] font-bold py-2 rounded-lg border transition-all uppercase tracking-tighter",
                        pendingPriceRange[0] === btn.range[0] && pendingPriceRange[1] === btn.range[1]
                          ? "bg-primary border-primary text-white"
                          : "bg-white border-black/5 text-text-light hover:border-primary/20"
                      )}
                    >
                      {btn.label}
                    </button>
                  ))}
                </div>

                <button
                  onClick={() => setPriceRange(pendingPriceRange)}
                  disabled={priceRange[0] === pendingPriceRange[0] && priceRange[1] === pendingPriceRange[1]}
                  className="w-full mt-4 bg-primary text-white py-2.5 rounded-xl text-xs font-bold uppercase tracking-widest hover:opacity-90 transition-all disabled:opacity-50 disabled:grayscale"
                >
                  Apply Price Filter
                </button>
              </div>
            </div>

            {/* Brands */}
            <div>
              <label className="block text-[10px] font-bold text-text-light uppercase tracking-widest mb-4">Brands</label>
              <div className="space-y-2 max-h-48 overflow-y-auto pr-2 no-scrollbar">
                {brands.map(brand => (
                  <label key={brand} className="flex items-center gap-3 cursor-pointer group">
                    <input 
                      type="checkbox" 
                      checked={selectedBrands.includes(brand)}
                      onChange={(e) => {
                        if (e.target.checked) setSelectedBrands([...selectedBrands, brand]);
                        else setSelectedBrands(selectedBrands.filter(b => b !== brand));
                      }}
                      className="w-4 h-4 rounded border-black/10 text-primary focus:ring-primary/20"
                    />
                    <span className="text-sm font-medium text-text-dark group-hover:text-primary transition-colors">{brand}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Rating */}
            <div>
              <label className="block text-[10px] font-bold text-text-light uppercase tracking-widest mb-4">Minimum Rating</label>
              <div className="flex flex-col gap-2">
                {[4, 3, 2].map(rating => (
                  <button 
                    key={rating}
                    onClick={() => setMinRating(minRating === rating ? 0 : rating)}
                    className={cn(
                      "flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-bold transition-all",
                      minRating === rating ? "bg-primary/5 border-primary text-primary" : "bg-white border-black/5 text-text-light hover:border-primary/20"
                    )}
                  >
                    <div className="flex items-center gap-0.5">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className={cn("h-3 w-3", i < rating ? "fill-current" : "opacity-20")} />
                      ))}
                    </div>
                    <span>{rating}+ Stars</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-card flex items-center gap-4">
          <img 
            src="https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=200&q=80" 
            alt="Bamboo Wireless Pods"
            className="w-20 h-20 bg-bg rounded-xl flex-shrink-0 object-cover"
            referrerPolicy="no-referrer"
          />
          <div>
            <div className="text-[11px] text-secondary font-bold uppercase mb-1">Daily Deal</div>
            <div className="font-semibold text-text-dark">Bamboo Wireless Pods</div>
            <div className="text-lg font-extrabold text-primary">₹49.00</div>
          </div>
        </div>
        <div className="bg-white p-5 rounded-2xl shadow-card flex items-center gap-4 flex-1">
          <img 
            src="https://images.unsplash.com/photo-1584346133934-a3afd2a33c4c?auto=format&fit=crop&w=200&q=80" 
            alt="Ceramic Kitchen Set"
            className="w-20 h-20 bg-bg rounded-xl flex-shrink-0 object-cover"
            referrerPolicy="no-referrer"
          />
          <div>
            <div className="text-[11px] text-secondary font-bold uppercase mb-1">Flashsale</div>
            <div className="font-semibold text-text-dark">Ceramic Kitchen Set</div>
            <div className="text-lg font-extrabold text-primary">₹124.00</div>
          </div>
        </div>
      </aside>

      {/* Featured Products */}
      <section id="products-section" className="lg:col-span-3 mt-4">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-text-dark tracking-tight">
            {categoryFilter !== 'All' ? `${categoryFilter} Products` : 'Recommended for you'}
            {searchQuery && ` matching "${searchQuery}"`}
            <span className="ml-3 text-xs font-bold text-text-light bg-bg px-3 py-1 rounded-full">
              {filteredProducts.length} items
            </span>
          </h2>
          <div className="flex items-center gap-3">
            <span className="text-[10px] font-bold text-text-light uppercase tracking-widest">Sort</span>
            <select 
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-white border border-black/5 rounded-xl px-3 py-1.5 text-xs font-bold text-text-dark outline-none focus:ring-2 focus:ring-primary/10 transition-all cursor-pointer"
            >
              <option value="rating">Top Rated</option>
              <option value="price-low">₹ Low to High</option>
              <option value="price-high">₹ High to Low</option>
            </select>
          </div>
        </div>
        {filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onAddToCart={onAddToCart}
                onToggleCompare={onToggleCompare}
                isComparing={compareList.some(p => p.id === product.id)}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-white rounded-3xl border border-black/5">
            <p className="text-text-light">No products found matching your criteria.</p>
          </div>
        )}
      </section>
    </main>
  );
}

function AppContent() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [showPayment, setShowPayment] = useState(false);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<'upi' | 'card' | 'netbanking'>('card');
  const [appliedDiscount, setAppliedDiscount] = useState(0);
  const [products, setProducts] = useState<Product[]>([]);
  const [compareList, setCompareList] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('cart');
    return saved ? JSON.parse(saved) : [];
  });

  const fetchOrders = useCallback(async () => {
    if (!user) return;
    try {
      const response = await fetch(`/api/python/orders/${user.email}`);
      if (response.ok) {
        const data = await response.json();
        setOrders(data);
      }
    } catch (error) {
      console.error('Failed to fetch orders:', error);
    }
  }, [user]);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch('/api/python/products');
        if (response.ok) {
          const data = await response.json();
          setProducts(data);
        }
      } catch (error) {
        console.error('Failed to fetch products:', error);
        // Fallback to mock if fetch fails
        setProducts(MOCK_PRODUCTS);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProducts();
  }, []);

  useEffect(() => {
    if (user) {
      fetchOrders();
    }
  }, [user, fetchOrders]);

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart));
  }, [cart]);

  const addToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
    toast.success(`${product.name} added to cart!`, {
      icon: '🛒',
    });
  };

  const updateQuantity = (id: string, delta: number) => {
    setCart((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          const newQty = Math.max(1, item.quantity + delta);
          return { ...item, quantity: newQty };
        }
        return item;
      })
    );
  };

  const removeFromCart = (id: string) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
    toast.error('Item removed from cart');
  };

  const toggleCompare = (product: Product) => {
    setCompareList(prev => {
      const exists = prev.find(p => p.id === product.id);
      if (exists) {
        toast.error(`${product.name} removed from comparison`);
        return prev.filter(p => p.id !== product.id);
      }
      if (prev.length >= 4) {
        toast.error('You can compare up to 4 products at a time');
        return prev;
      }
      toast.success(`${product.name} added to comparison!`, { icon: '📊' });
      return [...prev, product];
    });
  };

  const handleCheckout = (paymentMethod: 'upi' | 'card' | 'netbanking', discount: number) => {
    if (!user) {
      toast.error('Please sign in to checkout');
      navigate('/login');
      return;
    }

    if (cart.length === 0) {
      toast.error('Your cart is empty');
      return;
    }

    setSelectedPaymentMethod(paymentMethod);
    setAppliedDiscount(discount);
    setShowPayment(true);
  };

  const completeCheckout = async () => {
    const checkoutToast = toast.loading('Finalizing your order...');
    
    try {
      const subtotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
      const shipping = subtotal > 100 ? 0 : 15;
      const discountAmount = (subtotal * appliedDiscount) / 100;
      const total = subtotal + shipping - discountAmount;

      const response = await fetch('/api/python/create-payment-intent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user?.email,
          items: cart,
          total,
          paymentMethod: selectedPaymentMethod,
          discount: appliedDiscount
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `Server error: ${response.status}`);
      }

      const data = await response.json();
      toast.dismiss(checkoutToast);

      if (data.url) {
        setCart([]);
        setShowPayment(false);
        fetchOrders();
        navigate('/checkout/success');
      }
    } catch (error: any) {
      toast.dismiss(checkoutToast);
      toast.error(`Checkout failed: ${error.message}`);
      console.error('Checkout error:', error);
    }
  };

  return (
    <div className="min-h-screen bg-bg font-sans text-text-dark">
      <Header 
        cartCount={cart.reduce((acc, item) => acc + item.quantity, 0)} 
        compareCount={compareList.length}
        onSearch={setSearchQuery}
        onCategorySelect={setCategoryFilter}
        products={products}
      />
      <Routes>
        <Route path="/" element={
          <HomePage 
            onAddToCart={addToCart} 
            onToggleCompare={toggleCompare}
            compareList={compareList}
            searchQuery={searchQuery}
            categoryFilter={categoryFilter}
            products={products}
            isLoading={isLoading}
          />
        } />
        <Route
          path="/cart"
          element={
            <div className="max-w-7xl mx-auto px-10 py-12">
              <h1 className="text-3xl font-bold text-text-dark mb-8">
                {showPayment ? 'Secure Payment' : 'Shopping Cart'}
              </h1>
              {showPayment ? (
                <PaymentGateway
                  total={(cart.reduce((acc, item) => acc + item.price * item.quantity, 0) * (1 - appliedDiscount / 100)) + (cart.reduce((acc, item) => acc + item.price * item.quantity, 0) > 100 ? 0 : 15)}
                  paymentMethod={selectedPaymentMethod}
                  onSuccess={completeCheckout}
                  onCancel={() => setShowPayment(false)}
                />
              ) : (
                <Cart
                  items={cart}
                  onUpdateQuantity={updateQuantity}
                  onRemove={removeFromCart}
                  onCheckout={handleCheckout}
                />
              )}
            </div>
          }
        />
        <Route
          path="/orders"
          element={
            <div className="max-w-4xl mx-auto px-10 py-16">
              <button
                onClick={() => navigate(-1)}
                className="flex items-center gap-2 text-text-light hover:text-primary transition-colors mb-8 group"
              >
                <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
                <span className="font-bold text-sm uppercase tracking-widest">Back</span>
              </button>
              <h1 className="text-4xl font-black text-text-dark mb-12">Order Tracking</h1>
              {orders.length > 0 ? (
                <div className="space-y-6">
                  {orders.map((order) => (
                    <div key={order.id} className="bg-white rounded-3xl p-8 shadow-card border border-black/5">
                      <div className="flex flex-wrap items-center justify-between gap-4 mb-6 pb-6 border-b border-black/5">
                        <div>
                          <p className="text-xs font-bold text-text-light uppercase tracking-widest mb-1">Order ID</p>
                          <p className="text-lg font-black text-primary">{order.id}</p>
                        </div>
                        <div>
                          <p className="text-xs font-bold text-text-light uppercase tracking-widest mb-1">Status</p>
                          <span className="bg-primary/10 text-primary px-4 py-1 rounded-full text-xs font-bold uppercase">
                            {order.status}
                          </span>
                        </div>
                        <div>
                          <p className="text-xs font-bold text-text-light uppercase tracking-widest mb-1">Payment</p>
                          <p className="text-sm font-bold text-text-dark uppercase">{order.paymentMethod}</p>
                        </div>
                        <div>
                          <p className="text-xs font-bold text-text-light uppercase tracking-widest mb-1">Total</p>
                          <p className="text-lg font-black text-text-dark">₹{order.total.toFixed(2)}</p>
                        </div>
                      </div>
                      <div className="space-y-4">
                        {order.items.map((item) => (
                          <div key={item.id} className="flex items-center gap-4">
                            <img src={item.image} alt={item.name} className="w-12 h-12 rounded-lg object-cover" referrerPolicy="no-referrer" />
                            <div>
                              <p className="text-sm font-bold text-text-dark">{item.name}</p>
                              <p className="text-xs text-text-light">{item.quantity} x ₹{item.price.toFixed(2)}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-20 bg-white rounded-3xl border border-black/5">
                  <p className="text-text-light font-medium">No orders found yet.</p>
                </div>
              )}
            </div>
          }
        />
        <Route path="/login" element={<div className="flex justify-center py-20"><AuthForm type="login" /></div>} />
        <Route path="/signup" element={<div className="flex justify-center py-20"><AuthForm type="signup" /></div>} />
        <Route path="/product/:id" element={<ProductDetail onAddToCart={addToCart} onToggleCompare={toggleCompare} isComparing={(id) => compareList.some(p => p.id === id)} />} />
        <Route path="/compare" element={
          <ComparePage 
            products={compareList} 
            onRemove={(id) => toggleCompare(products.find(p => p.id === id)!)}
            onAddToCart={addToCart}
          />
        } />
        <Route path="/admin" element={
          user?.role === 'admin' ? <AdminPanel /> : <Navigate to="/" />
        } />
        <Route path="/checkout/success" element={
          <div className="max-w-2xl mx-auto py-20 px-10 text-center">
            <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full mx-auto mb-6 flex items-center justify-center text-4xl">
              ✓
            </div>
            <h1 className="text-3xl font-bold mb-4">Order Confirmed!</h1>
            <p className="text-text-light mb-8">Thank you for your purchase. Your order is being processed.</p>
            <button 
              onClick={() => window.location.href = '/'}
              className="bg-primary text-white px-8 py-3 rounded-xl font-bold hover:opacity-90 transition-all"
            >
              Continue Shopping
            </button>
          </div>
        } />
        <Route path="/profile" element={
          user ? (
            <Profile orders={orders} />
          ) : (
            <Navigate to="/login" />
          )
        } />
      </Routes>
      <Footer />
      <Toaster position="bottom-right" />
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </Router>
  );
}
