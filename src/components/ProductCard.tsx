import { Star, ShoppingCart, GitCompare } from 'lucide-react';
import { Product } from '../types';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { cn } from '../lib/utils';

interface ProductCardProps {
  key?: string | number;
  product: Product;
  onAddToCart: (product: Product) => void;
  onToggleCompare: (product: Product) => void;
  isComparing: boolean;
}

export default function ProductCard({ product, onAddToCart, onToggleCompare, isComparing }: ProductCardProps) {
  const navigate = useNavigate();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      onClick={() => navigate(`/product/${product.id}`)}
      className="group bg-white rounded-xl overflow-hidden shadow-card border border-transparent hover:border-primary/10 transition-all duration-300 cursor-pointer relative"
    >
      <div className="relative aspect-square overflow-hidden bg-bg">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          referrerPolicy="no-referrer"
        />
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleCompare(product);
          }}
          className={cn(
            "absolute top-3 right-3 p-2 rounded-full shadow-lg transition-all z-10",
            isComparing 
              ? "bg-primary text-white scale-110" 
              : "bg-white/90 text-text-light hover:bg-white hover:text-primary opacity-0 group-hover:opacity-100"
          )}
          title="Compare Product"
        >
          <GitCompare className="h-4 w-4" />
        </button>
      </div>

      <div className="p-5">
        <div className="flex items-center gap-1 mb-2">
          <Star className="h-3.5 w-3.5 fill-[#FFD700] text-[#FFD700]" />
          <span className="text-xs font-bold text-text-dark">{product.rating}</span>
          <span className="text-xs text-text-light">({product.reviewsCount})</span>
        </div>

        <h3 className="text-sm font-semibold text-text-dark line-clamp-1 mb-0.5 group-hover:text-primary transition-colors">
          {product.name}
        </h3>
        <p className="text-[10px] font-bold text-text-light uppercase tracking-tight mb-1">{product.company}</p>
        
        <div className="flex items-center justify-between mt-4">
          <span className="text-lg font-extrabold text-primary">
            ₹{product.price.toFixed(2)}
          </span>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onAddToCart(product);
            }}
            className="p-2 bg-primary text-white rounded-lg hover:bg-primary/90 active:scale-95 transition-all shadow-sm"
          >
            <ShoppingCart className="h-4 w-4" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
