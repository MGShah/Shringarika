import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { apiRequest } from '../services/api';
import { Festival, Product } from '../types';
import { ProductCard } from '../components/ProductCard';
import { LotusDivider, ProductCardSkeleton, SacredImage } from '../components/SacredMotifs';
import { useLanguage } from '../context/LanguageContext';

export const FestivalsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { lang } = useLanguage();
  const [festivals, setFestivals] = useState<Festival[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const selectedSlug = searchParams.get('slug') || 'janmashtami';

  useEffect(() => {
    apiRequest<{ festivals: Festival[] }>('/catalog/festivals').then((res) => {
      setFestivals(res.festivals);
    });
  }, []);

  useEffect(() => {
    setLoading(true);
    apiRequest<{ products: Product[] }>(`/products?festival=${selectedSlug}`)
      .then((res) => setProducts(res.products))
      .finally(() => setLoading(false));
  }, [selectedSlug]);

  const activeFest = festivals.find((f) => f.slug === selectedSlug) || festivals[0];

  return (
    <div className="min-h-screen vrindavan-jaali-bg pb-16">
      {/* Festival Selector Bar */}
      <div className="bg-[#FCF8F1] border-b border-[#C49A50]/35 py-4 sticky top-[106px] z-30 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
            {festivals.map((f) => (
              <button
                key={f._id}
                onClick={() => setSearchParams({ slug: f.slug })}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap border transition ${
                  selectedSlug === f.slug
                    ? 'text-[#F7F0E4] border-transparent shadow-sm'
                    : 'bg-[#F7F0E4] text-[#493326] border-[#C49A50]/45 hover:border-[#702B38]'
                }`}
                style={selectedSlug === f.slug ? { backgroundColor: f.themeColor } : undefined}
              >
                {lang === 'hi' ? f.nameHi : f.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Active Festival Hero Banner */}
      {activeFest && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8">
          <div
            className="rounded-3xl overflow-hidden border border-[#C49A50]/55 shadow-sacred grid grid-cols-1 lg:grid-cols-12"
            style={{ backgroundColor: activeFest.themeColor }}
          >
            <div className="lg:col-span-6 p-8 sm:p-12 text-[#F7F0E4] flex flex-col justify-center space-y-4">
              <span
                className="inline-flex items-center gap-1.5 w-fit px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-[#493326]"
                style={{ backgroundColor: activeFest.accentColor }}
              >
                <Sparkles className="w-3.5 h-3.5" /> {activeFest.seasonOrMonth}
              </span>
              <h1 className="font-display text-3xl sm:text-5xl font-bold">
                {lang === 'hi' ? activeFest.nameHi : activeFest.name}
              </h1>
              <p className="font-devanagari text-lg text-[#DFC07D]">{activeFest.nameHi}</p>
              <p className="text-sm sm:text-base text-[#F7F0E4]/90 leading-relaxed">
                {lang === 'hi' ? activeFest.descriptionHi : activeFest.description}
              </p>
              <div className="pt-2">
                <Link
                  to="/design-your-own"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#FCF8F1]/15 border border-[#DFC07D]/60 text-[#F7F0E4] text-xs font-semibold hover:bg-[#FCF8F1]/25 transition"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#DFC07D]" /> Customize {activeFest.name} Look
                </Link>
              </div>
            </div>
            <div className="lg:col-span-6">
              <SacredImage
                src={activeFest.bannerImage}
                alt={activeFest.name}
                className="w-full h-64 lg:h-96 object-cover"
              />
            </div>
          </div>
        </div>
      )}

      {/* Curated Festival Offerings */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-12">
        <LotusDivider
          eyebrow="Festival Wardrobe"
          title={`${activeFest?.name || 'Festival'} Curated Shringar`}
          subtitle="Hand-picked poshak, mukut, jhula, and shringar sets matching this sacred celebration."
        />
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="rounded-3xl bg-[#FCF8F1] border border-[#C49A50]/40 p-10 text-center space-y-3">
            <p className="font-display text-xl text-[#702B38]">
              Explore Custom Shringar for {activeFest?.name}
            </p>
            <Link
              to="/shop"
              className="inline-block px-5 py-2.5 rounded-full bg-[#702B38] text-[#F7F0E4] text-sm font-semibold"
            >
              Browse All Offerings
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
