import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { MapPin, Star, ShieldCheck } from 'lucide-react';
import { apiRequest } from '../services/api';
import { Product, Review, SellerProfile } from '../types';
import { ProductCard } from '../components/ProductCard';
import { LotusDivider } from '../components/SacredMotifs';

export const SellerStorePage: React.FC = () => {
  const { slug } = useParams();
  const [seller, setSeller] = useState<SellerProfile | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    apiRequest<{ seller: SellerProfile; products: Product[]; reviews: Review[] }>(
      `/sellers/public/${slug}`
    )
      .then((res) => {
        setSeller(res.seller);
        setProducts(res.products);
        setReviews(res.reviews);
      })
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return <div className="min-h-screen bg-[#F7F0E4] p-12 text-center">Loading studio...</div>;
  }

  if (!seller) {
    return (
      <div className="min-h-screen bg-[#F7F0E4] p-20 text-center">
        <h1 className="font-display text-3xl text-[#702B38]">Artisan Studio Not Found</h1>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F0E4] pb-16">
      {/* Banner */}
      <div className="bg-[#702B38] text-[#F7F0E4] border-b-4 border-[#C49A50]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 flex flex-col md:flex-row items-center gap-6">
          <img
            src={seller.logo || '/images/artisan-vrindavan.jpg'}
            alt={seller.storeName}
            className="w-24 h-24 rounded-2xl object-cover border-2 border-[#C49A50]"
          />
          <div className="text-center md:text-left space-y-2 flex-1">
            <div className="inline-flex items-center gap-1.5 text-xs text-[#DFC07D] font-semibold">
              <ShieldCheck className="w-4 h-4" /> Verified Shringarika Atelier
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold">{seller.storeName}</h1>
            <p className="text-sm text-[#F7F0E4]/85 max-w-2xl">{seller.description || seller.tagline}</p>
            <div className="flex flex-wrap justify-center md:justify-start gap-4 text-xs text-[#DFC07D] pt-1">
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" /> {seller.city}
              </span>
              <span className="flex items-center gap-1">
                <Star className="w-3.5 h-3.5 fill-[#DFC07D]" /> {seller.ratingAverage.toFixed(1)} ({seller.ratingCount} reviews)
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-12 space-y-12">
        <div>
          <LotusDivider title={`Offerings by ${seller.storeName}`} />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </div>

        {reviews.length > 0 && (
          <div>
            <h2 className="font-display text-2xl font-bold text-[#702B38] mb-4">Devotee Feedback</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {reviews.map((r) => (
                <div key={r._id} className="rounded-2xl bg-[#FCF8F1] border border-[#C49A50]/35 p-5">
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-semibold text-sm text-[#702B38]">{r.user?.name}</span>
                    <span className="text-xs font-semibold text-[#C49A50]">★ {r.rating}/5</span>
                  </div>
                  <p className="text-sm text-[#493326]/90">{r.comment}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

