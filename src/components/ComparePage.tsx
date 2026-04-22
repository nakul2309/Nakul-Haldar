import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Product } from '../types';
import { X, ArrowLeft, ShoppingCart, Star } from 'lucide-react';
import { motion } from 'motion/react';

interface ComparePageProps {
  products: Product[];
  onRemove: (id: string) => void;
  onAddToCart: (product: Product) => void;
}

export default function ComparePage({ products, onRemove, onAddToCart }: ComparePageProps) {
  const navigate = useNavigate();

  if (products.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-10 py-20 text-center">
        <div className="w-20 h-20 bg-accent rounded-full flex items-center justify-center mx-auto mb-6">
          <ArrowLeft className="h-10 w-10 text-primary" />
        </div>
        <h2 className="text-3xl font-black text-text-dark mb-4">No products to compare</h2>
        <p className="text-text-light mb-8 font-medium">Add some products to your comparison list to see them side-by-side.</p>
        <button
          onClick={() => navigate('/')}
          className="bg-primary text-white px-8 py-3 rounded-xl font-bold hover:opacity-90 transition-all"
        >
          Browse Products
        </button>
      </div>
    );
  }

  const specifications = [
    { label: 'Price', key: 'price', format: (v: number) => `₹${v.toFixed(2)}` },
    { label: 'Category', key: 'category' },
    { label: 'Company', key: 'company' },
    { label: 'Rating', key: 'rating', format: (v: number) => `${v} ★` },
    { label: 'Reviews', key: 'reviewsCount' },
    { label: 'Stock', key: 'stock', format: (v: number) => v > 0 ? 'In Stock' : 'Out of Stock' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <div className="flex items-center justify-between mb-10">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-text-light hover:text-primary transition-colors group"
        >
          <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
          <span className="font-bold text-sm uppercase tracking-widest">Back</span>
        </button>
        <h1 className="text-3xl font-black text-text-dark tracking-tight">Product Comparison</h1>
        <div className="text-xs font-bold text-text-light bg-bg px-4 py-2 rounded-full uppercase tracking-widest">
          {products.length} Products
        </div>
      </div>

      <div className="overflow-x-auto no-scrollbar pb-6">
        <div className="inline-flex min-w-full gap-6">
          {/* Attributes Label Column */}
          <div className="flex-shrink-0 w-40 mt-[320px]">
            {specifications.map((spec) => (
              <div key={spec.label} className="h-16 flex items-center font-bold text-xs text-text-light uppercase tracking-widest border-b border-black/5 last:border-0">
                {spec.label}
              </div>
            ))}
          </div>

          {/* Product Columns */}
          {products.map((product) => (
            <motion.div
              key={product.id}
              layout
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex-shrink-0 w-72 bg-white rounded-[32px] shadow-card border border-black/5 overflow-hidden flex flex-col"
            >
              <div className="p-6 relative">
                <button
                  onClick={() => onRemove(product.id)}
                  className="absolute top-4 right-4 p-2 bg-red-50 text-red-500 rounded-xl hover:bg-red-500 hover:text-white transition-all z-10"
                >
                  <X className="h-4 w-4" />
                </button>
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full aspect-square object-cover rounded-2xl bg-bg mb-6"
                  referrerPolicy="no-referrer"
                />
                <h3 className="font-black text-text-dark line-clamp-2 h-12 leading-tight">
                  {product.name}
                </h3>
              </div>

              <div className="px-6 flex-1">
                {specifications.map((spec) => (
                  <div key={spec.label} className="h-16 flex items-center border-b border-black/5 last:border-0">
                    <span className="font-bold text-text-dark">
                      {spec.format ? spec.format((product as any)[spec.key]) : (product as any)[spec.key]}
                    </span>
                  </div>
                ))}
              </div>

              <div className="p-6 bg-bg/50">
                <button
                  onClick={() => onAddToCart(product)}
                  className="w-full bg-primary text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-3 hover:opacity-90 transition-all shadow-lg shadow-primary/20"
                >
                  <ShoppingCart className="h-5 w-5" />
                  Add to Cart
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
