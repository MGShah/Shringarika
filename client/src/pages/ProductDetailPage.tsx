import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ShoppingBag,
  Zap,
  Star,
  Truck,
  ShieldCheck,
  Heart,
  MapPin,
  Ruler,
  Check,
} from 'lucide-react';
import { apiRequest, formatINR } from '../services/api';
import { Category, Product, Review, SellerProfile } from '../types';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { ProductCard } from '../components/ProductCard';
import { LotusDivider, SacredImage } from '../components/SacredMotifs';

export const ProductDetailPage: React.FC = () => {
  const { idOrSlug } = useParams();
  const navigate = useNavigate();
  const { user, toggleWishlist, isWishlisted } = useAuth();
  const { addToCart } = useCart();
  const { showToast } = useToast();

  const [product, setProduct] = useState<Product | null>(null);
  const [recommendations, setRecommendations] = useState<Product[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);

  // Review form
  const [rating, setRating] = useState(5);
  const [revTitle, setRevTitle] = useState('');
  const [revComment, setRevComment] = useState('');
  const [submittingRev, setSubmittingRev] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    apiRequest<{ product: Product; recommendations: Product[]; reviews: Review[] }>(
      `/products/${idOrSlug}`
    )
      .then((res) => {
        if (!active) return;
        setProduct(res.product);
        setRecommendations(res.recommendations || []);
        setReviews(res.reviews || []);
        setSelectedImage(0);
        const def =
          res.product.sizeVariants?.find((v) => v.sizeLabel === 'Size 4')?.sizeLabel ||
          res.product.sizeVariants?.[0]?.sizeLabel ||
          'Size 4';
        setSelectedSize(def);
      })
      .catch(() => {
        if (active) setProduct(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [idOrSlug]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F7F0E4] py-12 px-4 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="aspect-square rounded-3xl bg-[#FCF8F1] animate-pulse" />
          <div className="h-96 rounded-3xl bg-[#FCF8F1] animate-pulse" />
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-[#F7F0E4] py-20 text-center">
        <h1 className="font-display text-3xl text-[#702B38]">Product Not Found</h1>
        <Link to="/shop" className="mt-4 inline-block px-6 py-2.5 rounded-full bg-[#702B38] text-[#F7F0E4]">
          Return to Shop
        </Link>
      </div>
    );
  }

  const seller = typeof product.seller === 'object' ? (product.seller as SellerProfile) : null;
  const catObj = typeof product.category === 'object' ? (product.category as Category) : null;
  const activeVariant =
    product.sizeVariants?.find((v) => v.sizeLabel === selectedSize) || product.sizeVariants?.[0];
  const effectivePrice = product.discountPrice + (activeVariant?.priceAdjustment || 0);
  const effectiveMrp = product.price + (activeVariant?.priceAdjustment || 0);
  const wishlisted = isWishlisted(product._id);

  const handleAdd = async (goToCheckout = false) => {
    if (!user) {
      showToast('Please sign in to proceed', 'info');
      navigate('/auth');
      return;
    }
    try {
      await addToCart({
        itemType: 'product',
        productId: product._id,
        sizeLabel: selectedSize,
        quantity,
      });
      if (goToCheckout) {
        navigate('/checkout');
      } else {
        showToast(`${product.title} (${selectedSize}) added to cart`);
      }
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      navigate('/auth');
      return;
    }
    setSubmittingRev(true);
    try {
      const res = await apiRequest<{ review: Review }>('/reviews', {
        method: 'POST',
        body: JSON.stringify({
          productId: product._id,
          sellerId: seller?._id,
          rating,
          title: revTitle,
          comment: revComment,
        }),
      });
      setReviews((prev) => [res.review, ...prev]);
      setRevTitle('');
      setRevComment('');
      showToast('Thank you for sharing your devotional review!');
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setSubmittingRev(false);
    }
  };

  return (
    <div className="bg-[#F7F0E4] py-8 sm:py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-14">
        {/* Breadcrumb */}
        <nav className="text-xs text-[#735847] flex flex-wrap items-center gap-2">
          <Link to="/home" className="hover:text-[#702B38]">Home</Link>
          <span>/</span>
          <Link to="/shop" className="hover:text-[#702B38]">Shop</Link>
          {catObj && (
            <>
              <span>/</span>
              <Link to={`/category/${catObj.slug}`} className="hover:text-[#702B38]">
                {catObj.name}
              </Link>
            </>
          )}
          <span>/</span>
          <span className="text-[#702B38] font-semibold truncate">{product.title}</span>
        </nav>

        {/* Main Product Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
          {/* Gallery */}
          <div className="lg:col-span-6 space-y-4">
            <div className="rounded-3xl overflow-hidden bg-[#FCF8F1] temple-arch-frame aspect-square">
              <SacredImage
                src={product.images?.[selectedImage] || product.images?.[0]}
                alt={product.title}
                className="w-full h-full object-cover"
              />
            </div>
            {product.images?.length > 1 && (
              <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImage(idx)}
                    className={`w-20 h-20 rounded-xl overflow-hidden border-2 shrink-0 transition ${
                      selectedImage === idx ? 'border-[#702B38]' : 'border-[#C49A50]/35 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <SacredImage src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info & Purchase */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              {seller && (
                <Link
                  to={`/seller-store/${seller.slug}`}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#176B68] hover:underline"
                >
                  <MapPin className="w-3.5 h-3.5" /> {seller.storeName} • {seller.city}
                </Link>
              )}
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#702B38] mt-1">
                {product.title}
              </h1>
              {product.titleHi && (
                <p className="font-devanagari text-base text-[#735847] mt-1">{product.titleHi}</p>
              )}
              <div className="flex flex-wrap items-center gap-3 mt-3 text-sm">
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#C49A50]/20 text-[#493326] font-semibold">
                  <Star className="w-4 h-4 fill-[#C49A50] text-[#C49A50]" />
                  {product.ratingAverage.toFixed(1)} ({reviews.length} reviews)
                </span>
                <span className="text-[#176B68] font-medium">
                  {activeVariant && activeVariant.stock > 0
                    ? `In Stock (${activeVariant.stock} available)`
                    : 'Made to Order'}
                </span>
              </div>
            </div>

            {/* Pricing */}
            <div className="rounded-2xl bg-[#FCF8F1] border border-[#C49A50]/40 p-5 flex items-baseline gap-4">
              <span className="text-3xl font-bold text-[#702B38]">{formatINR(effectivePrice)}</span>
              {effectiveMrp > effectivePrice && (
                <>
                  <span className="text-lg text-[#735847] line-through">{formatINR(effectiveMrp)}</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#176B68] text-[#F7F0E4] text-xs font-semibold">
                    Save {product.discountPercent}%
                  </span>
                </>
              )}
            </div>

            <p className="text-[#493326]/90 leading-relaxed">{product.description}</p>

            {/* Size Selector */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-semibold text-[#702B38] flex items-center gap-1.5">
                  <Ruler className="w-4 h-4 text-[#C49A50]" /> Select Idol Size
                </span>
                {activeVariant && (
                  <span className="text-xs text-[#735847] font-medium">{activeVariant.measurements}</span>
                )}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {product.sizeVariants?.map((v) => (
                  <button
                    key={v.sizeLabel}
                    onClick={() => setSelectedSize(v.sizeLabel)}
                    className={`px-3 py-2.5 rounded-xl text-xs font-semibold border transition ${
                      selectedSize === v.sizeLabel
                        ? 'bg-[#702B38] text-[#F7F0E4] border-[#702B38]'
                        : 'bg-[#FCF8F1] text-[#493326] border-[#C49A50]/45 hover:border-[#702B38]'
                    }`}
                  >
                    {v.sizeLabel}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity & Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <div className="inline-flex items-center rounded-full border border-[#C49A50]/55 bg-[#FCF8F1]">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="px-3.5 py-2.5 text-lg font-bold text-[#702B38]"
                  aria-label="Decrease quantity"
                >
                  −
                </button>
                <span className="px-3 text-sm font-semibold">{quantity}</span>
                <button
                  onClick={() => setQuantity((q) => q + 1)}
                  className="px-3.5 py-2.5 text-lg font-bold text-[#702B38]"
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>

              <button
                onClick={() => handleAdd(false)}
                className="flex-1 min-w-[160px] inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#702B38] text-[#F7F0E4] font-semibold hover:bg-[#521D27] transition shadow-sacred"
              >
                <ShoppingBag className="w-4 h-4" /> Add to Cart
              </button>

              <button
                onClick={() => handleAdd(true)}
                className="flex-1 min-w-[140px] inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#176B68] text-[#F7F0E4] font-semibold hover:bg-[#0F4D4B] transition"
              >
                <Zap className="w-4 h-4 text-[#DFC07D]" /> Buy Now
              </button>

              <button
                onClick={() => {
                  if (!user) return navigate('/auth');
                  toggleWishlist(product._id).then((added) =>
                    showToast(added ? 'Saved to Wishlist' : 'Removed from Wishlist')
                  );
                }}
                aria-label="Save to wishlist"
                className={`p-3.5 rounded-full border transition ${
                  wishlisted
                    ? 'bg-[#702B38] text-[#F7F0E4] border-[#702B38]'
                    : 'bg-[#FCF8F1] text-[#702B38] border-[#C49A50]/50'
                }`}
              >
                <Heart className={`w-5 h-5 ${wishlisted ? 'fill-current' : ''}`} />
              </button>
            </div>

            {/* Fabric, Material & Delivery */}
            <div className="rounded-2xl bg-[#FCF8F1] border border-[#C49A50]/40 p-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-xs text-[#735847]">Fabric &amp; Base</p>
                <p className="font-semibold text-[#493326]">{product.fabric}</p>
              </div>
              <div>
                <p className="text-xs text-[#735847]">Material &amp; Craft</p>
                <p className="font-semibold text-[#493326]">{product.material}</p>
              </div>
              <div className="flex items-center gap-2 text-xs text-[#176B68]">
                <Truck className="w-4 h-4 shrink-0" />
                <span>Estimated delivery in {product.deliveryDays || 4}–6 days from Vrindavan</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-[#702B38]">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>Pure sattvic devotional packaging</span>
              </div>
            </div>
          </div>
        </div>

        {/* Compatible Jewellery & Accessories */}
        {recommendations.length > 0 && (
          <section>
            <LotusDivider
              eyebrow="Harmonious Pairings"
              title="Complete the Shringar"
              subtitle="Compatible mukut, bansuri, and ornaments hand-picked to match this piece."
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {recommendations.map((rec) => (
                <ProductCard key={rec._id} product={rec} />
              ))}
            </div>
          </section>
        )}

        {/* Reviews & Ratings */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 rounded-3xl bg-[#FCF8F1] border border-[#C49A50]/40 p-6 h-fit">
            <h3 className="font-display text-2xl font-bold text-[#702B38] mb-2">Write a Review</h3>
            <p className="text-xs text-[#735847] mb-4">
              Share how this shringar adorned your Thakur Ji.
            </p>
            <form onSubmit={handleSubmitReview} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Rating</label>
                <div className="flex gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      type="button"
                      key={star}
                      onClick={() => setRating(star)}
                      className="p-1"
                      aria-label={`Rate ${star} stars`}
                    >
                      <Star
                        className={`w-6 h-6 ${
                          star <= rating ? 'fill-[#C49A50] text-[#C49A50]' : 'text-[#C49A50]/40'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
              <input
                type="text"
                value={revTitle}
                onChange={(e) => setRevTitle(e.target.value)}
                placeholder="Review headline"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F0E4] border border-[#C49A50]/45 text-sm"
              />
              <textarea
                rows={3}
                required
                value={revComment}
                onChange={(e) => setRevComment(e.target.value)}
                placeholder="Share details on fit, embroidery, and quality..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F0E4] border border-[#C49A50]/45 text-sm"
              />
              <button
                type="submit"
                disabled={submittingRev}
                className="w-full py-3 rounded-full bg-[#702B38] text-[#F7F0E4] text-sm font-semibold hover:bg-[#521D27] transition"
              >
                {submittingRev ? 'Submitting...' : 'Submit Devotee Review'}
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <h3 className="font-display text-2xl font-bold text-[#702B38]">
              Devotee Reviews ({reviews.length})
            </h3>
            {reviews.length === 0 ? (
              <div className="rounded-2xl bg-[#FCF8F1] border border-[#C49A50]/35 p-8 text-center text-sm text-[#735847]">
                Be the first devotee to review this offering!
              </div>
            ) : (
              reviews.map((rev) => (
                <div
                  key={rev._id}
                  className="rounded-2xl bg-[#FCF8F1] border border-[#C49A50]/35 p-5 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm text-[#702B38]">{rev.user?.name}</span>
                      {rev.verifiedPurchase && (
                        <span className="inline-flex items-center gap-1 text-[11px] text-[#176B68] font-medium">
                          <Check className="w-3 h-3" /> Verified Buyer
                        </span>
                      )}
                    </div>
                    <div className="flex gap-0.5">
                      {Array.from({ length: rev.rating }).map((_, idx) => (
                        <Star key={idx} className="w-3.5 h-3.5 fill-[#C49A50] text-[#C49A50]" />
                      ))}
                    </div>
                  </div>
                  {rev.title && <p className="font-semibold text-sm text-[#493326]">{rev.title}</p>}
                  <p className="text-sm text-[#493326]/85">{rev.comment}</p>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
