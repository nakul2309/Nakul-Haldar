import { useParams, useNavigate } from 'react-router-dom';
import { Star, ShoppingCart, ArrowLeft, ShieldCheck, Truck, RotateCcw, Building2, MessageSquare, GitCompare } from 'lucide-react';
import { Product, Review } from '../types';
import { motion } from 'motion/react';
import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

interface ProductDetailProps {
  onAddToCart: (product: Product) => void;
  onToggleCompare: (product: Product) => void;
  isComparing: (id: string) => boolean;
}

export default function ProductDetail({ onAddToCart, onToggleCompare, isComparing }: ProductDetailProps) {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [product, setProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [newReview, setNewReview] = useState({ rating: 5, comment: '' });
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  const fetchProduct = async () => {
    try {
      const response = await fetch(`/api/python/products/${id}`);
      if (response.ok) {
        const data = await response.json();
        setProduct(data);
      } else {
        toast.error('Product not found');
      }
    } catch (error) {
      console.error('Failed to fetch product:', error);
      toast.error('Failed to load product details');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchProduct();
    }
  }, [id]);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.error('Please sign in to leave a review');
      return;
    }
    if (!newReview.comment.trim()) {
      toast.error('Please enter a comment');
      return;
    }

    setIsSubmittingReview(true);
    try {
      const response = await fetch(`/api/python/products/${id}/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.email,
          userName: user.name,
          rating: newReview.rating,
          comment: newReview.comment
        }),
      });

      if (response.ok) {
        toast.success('Review submitted!');
        setNewReview({ rating: 5, comment: '' });
        fetchProduct();
      } else {
        toast.error('Failed to submit review');
      }
    } catch (error) {
      console.error('Review error:', error);
      toast.error('Something went wrong');
    } finally {
      setIsSubmittingReview(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center px-10">
        <h2 className="text-2xl font-bold text-text-dark mb-4">Product not found</h2>
        <button
          onClick={() => navigate('/')}
          className="bg-primary text-white px-6 py-2 rounded-xl font-semibold"
        >
          Back to Home
        </button>
      </div>
    );
  }

  const handleAddToCart = () => {
    if (product) {
      onAddToCart(product);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-10 py-12">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-text-light hover:text-primary transition-colors mb-8 group"
      >
        <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
        <span className="font-medium">Back</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Product Image */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="aspect-square rounded-3xl overflow-hidden bg-white shadow-card border border-black/5"
        >
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </motion.div>

        {/* Product Info */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex flex-col"
        >
          <div className="mb-6">
            <span className="inline-block px-3 py-1 bg-accent text-primary text-xs font-bold rounded-full mb-4 uppercase tracking-wider">
              {product.category}
            </span>
            <div className="flex items-center gap-2 text-text-light mb-2">
              <Building2 className="h-4 w-4" />
              <span className="text-sm font-bold uppercase tracking-tight">{product.company}</span>
            </div>
            <h1 className="text-4xl font-extrabold text-text-dark mb-4 leading-tight">
              {product.name}
            </h1>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`h-4 w-4 ${
                      i < Math.floor(product.rating)
                        ? 'fill-[#FFD700] text-[#FFD700]'
                        : 'text-black/10'
                    }`}
                  />
                ))}
                <span className="ml-2 font-bold text-text-dark">{product.rating}</span>
              </div>
              <span className="text-text-light text-sm">({product.reviewsCount} verified reviews)</span>
            </div>
          </div>

          <div className="mb-8">
            <div className="text-3xl font-extrabold text-primary mb-2">
              ₹{product.price.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </div>
            <p className="text-text-light leading-relaxed">
              {product.description}
            </p>
          </div>

          <div className="space-y-4 mb-8">
            <div className="flex items-center gap-3 text-sm text-text-dark font-medium">
              <Truck className="h-5 w-5 text-primary" />
              <span>Free delivery on orders over ₹500</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-text-dark font-medium">
              <RotateCcw className="h-5 w-5 text-primary" />
              <span>30-day easy returns & exchange</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-text-dark font-medium">
              <ShieldCheck className="h-5 w-5 text-primary" />
              <span>1-year manufacturer warranty</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 mt-auto">
            <button
              onClick={handleAddToCart}
              className="flex-1 bg-primary text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-3 hover:opacity-90 transition-all shadow-lg shadow-primary/20"
            >
              <ShoppingCart className="h-5 w-5" />
              Add to Cart
            </button>
            <button
              onClick={() => {
                handleAddToCart();
                navigate('/cart');
              }}
              className="flex-1 bg-white text-primary border-2 border-primary py-4 rounded-2xl font-bold hover:bg-primary/5 transition-all"
            >
              Buy Now
            </button>
            <button
              onClick={() => product && onToggleCompare(product)}
              className={`p-4 rounded-2xl border-2 transition-all flex items-center justify-center gap-2 font-bold ${
                isComparing(product.id)
                  ? 'bg-primary border-primary text-white'
                  : 'bg-white border-black/5 text-text-light hover:border-primary/20'
              }`}
              title="Compare with other products"
            >
              <GitCompare className="h-5 w-5" />
              <span className="sm:hidden lg:inline">Compare</span>
            </button>
          </div>
        </motion.div>
      </div>

      {/* Reviews Section */}
      <div className="mt-20 border-t border-black/5 pt-16">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-16">
          <div className="lg:col-span-1">
            <h2 className="text-3xl font-black text-text-dark mb-6">Customer Reviews</h2>
            <div className="bg-bg p-8 rounded-[32px] border border-black/5">
              <div className="text-5xl font-black text-primary mb-2">{product.rating}</div>
              <div className="flex items-center gap-1 mb-4">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`h-5 w-5 ${
                      i < Math.floor(product.rating)
                        ? 'fill-[#FFD700] text-[#FFD700]'
                        : 'text-black/10'
                    }`}
                  />
                ))}
              </div>
              <p className="text-text-light font-medium">Based on {product.reviewsCount} reviews</p>
            </div>

            {/* Add Review Form */}
            <div className="mt-10">
              <h3 className="text-xl font-bold text-text-dark mb-6">Write a Review</h3>
              <form onSubmit={handleReviewSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-text-light uppercase tracking-widest mb-2">Rating</label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setNewReview({ ...newReview, rating: star })}
                        className={`p-2 rounded-lg border transition-all ${
                          newReview.rating >= star ? 'bg-primary/10 border-primary text-primary' : 'bg-white border-black/5 text-text-light'
                        }`}
                      >
                        <Star className={`h-5 w-5 ${newReview.rating >= star ? 'fill-current' : ''}`} />
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-text-light uppercase tracking-widest mb-2">Your Experience</label>
                  <textarea
                    value={newReview.comment}
                    onChange={(e) => setNewReview({ ...newReview, comment: e.target.value })}
                    className="w-full bg-bg border border-black/5 rounded-2xl p-4 text-sm outline-none focus:ring-2 focus:ring-primary/10 min-h-[120px]"
                    placeholder="Tell us what you think about this product..."
                  />
                </div>
                <button
                  type="submit"
                  disabled={isSubmittingReview}
                  className="w-full bg-primary text-white py-4 rounded-2xl font-bold hover:opacity-90 transition-all disabled:opacity-50"
                >
                  {isSubmittingReview ? 'Submitting...' : 'Post Review'}
                </button>
              </form>
            </div>
          </div>

          <div className="lg:col-span-2">
            <div className="space-y-8">
              {product.reviews && product.reviews.length > 0 ? (
                product.reviews.map((review) => (
                  <div key={review.id} className="bg-white p-8 rounded-[32px] shadow-card border border-black/5">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-accent rounded-full flex items-center justify-center text-xs font-bold text-primary">
                          {review.userName[0]}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-text-dark">{review.userName}</p>
                          <p className="text-[10px] text-text-light font-bold uppercase tracking-widest">
                            {new Date(review.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`h-3 w-3 ${
                              i < review.rating ? 'fill-[#FFD700] text-[#FFD700]' : 'text-black/10'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-text-dark leading-relaxed italic">"{review.comment}"</p>
                  </div>
                ))
              ) : (
                <div className="flex flex-col items-center justify-center py-20 bg-bg rounded-[32px] border border-dashed border-black/10">
                  <MessageSquare className="h-12 w-12 text-text-light mb-4" />
                  <p className="text-text-light font-medium text-center">
                    No reviews yet.<br />Be the first to share your experience!
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
