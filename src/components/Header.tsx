import { ShoppingCart, User, Search, Menu, X, ArrowRight, GitCompare } from 'lucide-react';
import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { cn } from '../lib/utils';
import { useAuth } from '../contexts/AuthContext';
import { Product } from '../types';

interface HeaderProps {
  cartCount: number;
  compareCount: number;
  onSearch: (query: string) => void;
  onCategorySelect: (category: string) => void;
  products: Product[];
}

export default function Header({ cartCount, compareCount, onSearch, onCategorySelect, products }: HeaderProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState<Product[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const suggestionRef = useRef<HTMLDivElement>(null);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (suggestionRef.current && !suggestionRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value;
    setSearchQuery(query);
    onSearch(query);
    
    if (query.trim().length > 1) {
      const filtered = products
        .filter(p => 
          p.name.toLowerCase().includes(query.toLowerCase()) || 
          p.company.toLowerCase().includes(query.toLowerCase())
        )
        .slice(0, 5);
      setSuggestions(filtered);
      setShowSuggestions(true);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
    
    // Only navigate if we are typing and not on home
    if (window.location.pathname !== '/' && query.trim().length > 0) {
      navigate('/');
    }
  };

  const handleSuggestionClick = (product: Product) => {
    setSearchQuery(product.name);
    onSearch(product.name);
    setShowSuggestions(false);
    navigate(`/product/${product.id}`);
  };

  const handleCategoryClick = (category: string) => {
    onCategorySelect(category);
    setIsMenuOpen(false);
    
    if (window.location.pathname !== '/') {
      navigate('/');
    }

    // Small delay to ensure navigation completes before scrolling
    setTimeout(() => {
      const element = document.getElementById('products-section');
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    }, 100);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(searchQuery);
    setShowSuggestions(false);
    if (window.location.pathname !== '/') navigate('/');
  };

  return (
    <div className="w-full">
      <header className="bg-white border-b border-black/5 px-10 py-4 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="text-2xl font-extrabold text-primary flex items-center gap-2">
          SwiftCart
        </Link>

        {/* Search Bar */}
        <form 
          onSubmit={handleSearchSubmit}
          className="hidden md:flex flex-1 max-w-[500px] mx-8 relative group" 
          ref={suggestionRef}
        >
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-text-light group-focus-within:text-primary transition-colors" />
          <input
            type="text"
            className="w-full pl-11 pr-24 py-2.5 bg-bg border border-black/10 rounded-full outline-none text-sm focus:ring-2 focus:ring-primary/10 focus:border-primary/20 transition-all"
            placeholder="Search for sustainable products..."
            value={searchQuery}
            onChange={handleSearch}
            onFocus={() => searchQuery.trim().length > 1 && setShowSuggestions(true)}
          />
          
          {/* Suggestions Dropdown */}
          {showSuggestions && suggestions.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-2xl border border-black/5 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-200">
              <div className="p-2">
                {suggestions.map((product) => (
                  <button
                    key={product.id}
                    type="button"
                    onClick={() => handleSuggestionClick(product)}
                    className="w-full flex items-center gap-4 p-3 hover:bg-bg rounded-xl transition-all text-left group"
                  >
                    <img src={product.image} alt="" className="w-10 h-10 rounded-lg object-cover" referrerPolicy="no-referrer" />
                    <div className="flex-1">
                      <p className="text-sm font-bold text-text-dark group-hover:text-primary transition-colors">{product.name}</p>
                      <p className="text-[10px] font-bold text-text-light uppercase tracking-widest">{product.company}</p>
                    </div>
                    <ArrowRight className="h-4 w-4 text-text-light opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                  </button>
                ))}
              </div>
              <div className="bg-bg p-3 border-t border-black/5">
                <button 
                  type="submit"
                  className="text-[10px] font-bold text-primary uppercase tracking-[0.2em] hover:underline w-full text-center"
                >
                  View all results for "{searchQuery}"
                </button>
              </div>
            </div>
          )}

          <button 
            type="submit"
            className="absolute right-1.5 top-1/2 -translate-y-1/2 bg-primary text-white px-4 py-1.5 rounded-full text-xs font-bold hover:opacity-90 transition-all"
          >
            Search
          </button>
        </form>

        {/* Actions */}
        <div className="flex items-center gap-6 font-medium text-text-dark">
          {user ? (
            <div className="flex items-center gap-6">
              {user.role === 'admin' && (
                <Link to="/admin" className="hidden sm:block text-primary font-bold hover:underline">Admin Panel</Link>
              )}
              <Link to="/profile" className="hover:text-primary transition-colors flex items-center gap-2">
                <div className="w-8 h-8 bg-accent rounded-full flex items-center justify-center text-xs font-bold text-primary">
                  {user.name[0]}
                </div>
                <span className="hidden sm:inline">Hello, {user.name.split(' ')[0]}</span>
              </Link>
            </div>
          ) : (
            <Link to="/login" className="hover:text-primary transition-colors flex items-center gap-2">
              <User className="h-5 w-5" />
              <span>Sign In</span>
            </Link>
          )}
          <Link to="/orders" className="hidden sm:block hover:text-primary transition-colors">Orders</Link>
          <Link to="/compare" className="hidden sm:flex items-center gap-2 hover:text-primary transition-colors relative">
            <GitCompare className="h-5 w-5" />
            <span>Compare ({compareCount})</span>
          </Link>
          <Link to="/cart" className="flex items-center gap-2 hover:text-primary transition-colors relative">
            <ShoppingCart className="h-5 w-5" />
            <span>Cart ({cartCount})</span>
          </Link>
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden p-1 text-text-dark hover:text-primary transition-colors"
          >
            {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </header>

      {/* Sub-navigation */}
      <nav className="bg-primary text-white px-10 py-2.5 hidden md:flex gap-8 text-[13px] uppercase tracking-wider font-medium overflow-x-auto no-scrollbar">
        <button onClick={() => handleCategoryClick('All')} className="hover:opacity-80 transition-opacity whitespace-nowrap">All</button>
        <button onClick={() => handleCategoryClick('Electronics')} className="hover:opacity-80 transition-opacity whitespace-nowrap">Electronics</button>
        <button onClick={() => handleCategoryClick('Fashion')} className="hover:opacity-80 transition-opacity whitespace-nowrap">Fashion</button>
        <button onClick={() => handleCategoryClick('Home & Kitchen')} className="hover:opacity-80 transition-opacity whitespace-nowrap">Home & Kitchen</button>
        <button onClick={() => handleCategoryClick('Beauty')} className="hover:opacity-80 transition-opacity whitespace-nowrap">Beauty</button>
        <button onClick={() => handleCategoryClick('Books')} className="hover:opacity-80 transition-opacity whitespace-nowrap">Books</button>
        <button onClick={() => handleCategoryClick('Sports')} className="hover:opacity-80 transition-opacity whitespace-nowrap">Sports</button>
        <button onClick={() => handleCategoryClick('All')} className="hover:opacity-80 transition-opacity whitespace-nowrap font-bold border-l border-white/20 pl-8">Best Sellers</button>
      </nav>

      {/* Mobile Menu */}
      <div className={cn("md:hidden bg-white border-b border-black/5 overflow-hidden transition-all duration-300 ease-in-out", isMenuOpen ? "max-h-96" : "max-h-0")}>
        <div className="px-10 py-4 space-y-4">
          <form onSubmit={handleSearchSubmit} className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-text-light" />
            <input
              type="text"
              className="w-full pl-11 pr-5 py-2.5 bg-bg border border-black/10 rounded-full outline-none text-sm"
              placeholder="Search products..."
              value={searchQuery}
              onChange={handleSearch}
            />
          </form>
          <div className="flex flex-col gap-3 text-sm font-medium">
            <button onClick={() => handleCategoryClick('All')} className="text-left text-text-dark hover:text-primary">All Products</button>
            <button onClick={() => handleCategoryClick('Electronics')} className="text-left text-text-dark hover:text-primary">Electronics</button>
            <button onClick={() => handleCategoryClick('Fashion')} className="text-left text-text-dark hover:text-primary">Fashion</button>
            <button onClick={() => handleCategoryClick('Home & Kitchen')} className="text-left text-text-dark hover:text-primary">Home & Kitchen</button>
            <button onClick={() => handleCategoryClick('Beauty')} className="text-left text-text-dark hover:text-primary">Beauty</button>
            <button onClick={() => handleCategoryClick('Books')} className="text-left text-text-dark hover:text-primary">Books</button>
            <button onClick={() => handleCategoryClick('Sports')} className="text-left text-text-dark hover:text-primary">Sports</button>
            <Link to="/compare" className="text-text-dark hover:text-primary pt-2 border-t border-black/5 flex justify-between items-center">
              <span>Product Comparison</span>
              <span className="bg-primary/10 text-primary px-2 py-0.5 rounded-full text-[10px] font-bold">{compareCount}</span>
            </Link>
            <Link to="/orders" className="text-text-dark hover:text-primary pt-2 border-t border-black/5">My Orders</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
