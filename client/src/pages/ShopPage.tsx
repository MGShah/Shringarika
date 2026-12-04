import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X, Sparkles } from 'lucide-react';
import { apiRequest } from '../services/api';
import { Category, Festival, Product, SellerProfile } from '../types';
import { ProductCard } from '../components/ProductCard';
import { ProductCardSkeleton, SacredImage } from '../components/SacredMotifs';
import { useLanguage } from '../context/LanguageContext';

const IDOL_SIZES = ['all', 'Size 0', 'Size 2', 'Size 4', 'Size 5', 'Size 6', 'Size 8', 'Size 10', 'Size 12'];

export const ShopPage: React.FC = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { lang } = useLanguage();

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [festivals, setFestivals] = useState<Festival[]>([]);
  const [sellers, setSellers] = useState<SellerProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const activeCategory = slug || searchParams.get('category') || 'all';
  const activeFestival = searchParams.get('festival') || 'all';
  const activeSeller = searchParams.get('seller') || 'all';
  const activeSize = searchParams.get('size') || 'all';
  const activeSort = searchParams.get('sort') || 'newest';
  const searchQuery = searchParams.get('search') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const handmadeOnly = searchParams.get('handmade') === 'true';

  useEffect(() => {
    Promise.all([
      apiRequest<{ categories: Category[] }>('/catalog/categories'),
      apiRequest<{ festivals: Festival[] }>('/catalog/festivals'),
      apiRequest<{ sellers: SellerProfile[] }>('/sellers/public'),
    ]).then(([c, f, s]) => {
      setCategories(c.categories);
      setFestivals(f.festivals);
      setSellers(s.sellers);
    });
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const qs = new URLSearchParams();
    if (activeCategory && activeCategory !== 'all') qs.set('category', activeCategory);
    if (activeFestival && activeFestival !== 'all') qs.set('festival', activeFestival);
    if (activeSeller && activeSeller !== 'all') qs.set('seller', activeSeller);
    if (activeSize && activeSize !== 'all') qs.set('size', activeSize);
    if (activeSort) qs.set('sort', activeSort);
    if (searchQuery) qs.set('search', searchQuery);
    if (maxPrice) qs.set('maxPrice', maxPrice);
    if (handmadeOnly) qs.set('handmade', 'true');

    apiRequest<{ products: Product[] }>(`/products?${qs.toString()}`)
      .then((res) => {
        if (active) setProducts(res.products);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [activeCategory, activeFestival, activeSeller, activeSize, activeSort, searchQuery, maxPrice, handmadeOnly]);

  const updateParam = (key: string, value: string) => {
    if (key === 'category') {
      const next = new URLSearchParams(searchParams);
      next.delete('category');
      const qs = next.toString();
      navigate(value && value !== 'all' ? `/category/${value}${qs ? `?${qs}` : ''}` : `/shop${qs ? `?${qs}` : ''}`);
      return;
    }
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'all') next.delete(key);
    else next.set(key, value);
    setSearchParams(next);
  };

  const clearAllFilters = () => {
    navigate('/shop');
  };

  const currentCat = categories.find((c) => c.slug === activeCategory);

  const activeFilterChips: Array<{ label: string; onClear: () => void }> = [];
  if (activeCategory !== 'all') {
    activeFilterChips.push({
      label: currentCat?.name || activeCategory,
      onClear: () => updateParam('category', 'all'),
    });
  }
  if (activeSize !== 'all') {
    activeFilterChips.push({ label: activeSize, onClear: () => updateParam('size', 'all') });
  }
  if (activeFestival !== 'all') {
    activeFilterChips.push({
      label: festivals.find((f) => f.slug === activeFestival)?.name || activeFestival,
      onClear: () => updateParam('festival', 'all'),
    });
  }
  if (searchQuery) {
    activeFilterChips.push({ label: `Search: "${searchQuery}"`, onClear: () => updateParam('search', '') });
  }
  if (maxPrice) {
    activeFilterChips.push({ label: `Under ₹${maxPrice}`, onClear: () => updateParam('maxPrice', '') });
  }

  return (
    <div className="min-h-screen vrindavan-jaali-bg py-8 sm:py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Breadcrumb */}
        <nav className="text-xs text-[#735847] mb-4 flex items-center gap-2">
          <Link to="/home" className="hover:text-[#702B38]">Home</Link>
          <span>/</span>
          <Link to="/shop" className="hover:text-[#702B38]">Shop</Link>
          {currentCat && (
            <>
              <span>/</span>
              <span className="text-[#702B38] font-semibold">{currentCat.name}</span>
            </>
          )}
        </nav>

        {/* Header */}
        <div className="rounded-3xl bg-[#FCF8F1] border border-[#C49A50]/45 p-6 sm:p-8 mb-8 flex flex-col md:flex-row md:items-center justify-between gap-5 shadow-sm">
          <div className="flex items-center gap-4">
            {currentCat && (
              <SacredImage
                src={currentCat.image}
                alt={currentCat.name}
                className="hidden sm:block w-16 h-16 rounded-2xl object-cover border border-[#C49A50]/50 shrink-0"
              />
            )}
            <div>
              <p className="text-xs uppercase tracking-widest text-[#176B68] font-semibold">
                Shringarika Sacred Catalog
              </p>
              <h1 className="font-display text-2xl sm:text-4xl font-bold text-[#702B38] mt-1">
                {currentCat
                  ? lang === 'hi'
                    ? currentCat.nameHi
                    : currentCat.name
                  : searchQuery
                  ? `Search: "${searchQuery}"`
                  : 'All Krishna Ji Offerings'}
              </h1>
              {currentCat && (
                <p className="text-sm text-[#735847] mt-1">
                  {lang === 'hi' ? currentCat.descriptionHi : currentCat.description}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3 self-start md:self-center">
            <button
              onClick={() => setFiltersOpen((v) => !v)}
              className="lg:hidden inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#702B38] text-[#F7F0E4] text-sm font-semibold"
            >
              <SlidersHorizontal className="w-4 h-4" /> {filtersOpen ? 'Hide Filters' : 'Filters'}
            </button>
            <select
              value={activeSort}
              onChange={(e) => updateParam('sort', e.target.value)}
              aria-label="Sort products"
              className="px-4 py-2.5 rounded-xl bg-[#F7F0E4] border border-[#C49A50]/50 text-sm text-[#493326] font-medium focus:outline-none focus:border-[#702B38]"
            >
              <option value="newest">Sort: Newest Arrivals</option>
              <option value="popular">Sort: Most Popular</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Sidebar Filters */}
          <aside
            className={`${
              filtersOpen ? 'block' : 'hidden'
            } lg:block lg:col-span-3 space-y-6 bg-[#FCF8F1] border border-[#C49A50]/40 rounded-2xl p-5 h-fit lg:sticky lg:top-28 shadow-sm`}
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#702B38]">Refine Offerings</h2>
              <button
                onClick={clearAllFilters}
                className="text-xs text-[#176B68] font-semibold hover:underline flex items-center gap-1"
              >
                <X className="w-3.5 h-3.5" /> Reset
              </button>
            </div>

            {/* Category */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#735847] mb-2">
                Category
              </label>
              <select
                value={activeCategory}
                onChange={(e) => updateParam('category', e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-[#F7F0E4] border border-[#C49A50]/45 text-sm"
              >
                <option value="all">All 15 Categories</option>
                {categories.map((c) => (
                  <option key={c._id} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Idol Size */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#735847] mb-2">
                Laddu Gopal Size
              </label>
              <div className="flex flex-wrap gap-1.5">
                {IDOL_SIZES.map((sz) => (
                  <button
                    key={sz}
                    onClick={() => updateParam('size', sz)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition ${
                      activeSize === sz
                        ? 'bg-[#702B38] text-[#F7F0E4] border-[#702B38]'
                        : 'bg-[#F7F0E4] text-[#493326] border-[#C49A50]/35 hover:border-[#702B38]'
                    }`}
                  >
                    {sz === 'all' ? 'All Sizes' : sz}
                  </button>
                ))}
              </div>
            </div>

            {/* Festival */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#735847] mb-2">
                Festival / Seva
              </label>
              <select
                value={activeFestival}
                onChange={(e) => updateParam('festival', e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-[#F7F0E4] border border-[#C49A50]/45 text-sm"
              >
                <option value="all">All Festivals</option>
                {festivals.map((f) => (
                  <option key={f._id} value={f.slug}>
                    {f.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Seller */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#735847] mb-2">
                Artisan Studio
              </label>
              <select
                value={activeSeller}
                onChange={(e) => updateParam('seller', e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-[#F7F0E4] border border-[#C49A50]/45 text-sm"
              >
                <option value="all">All Verified Studios</option>
                {sellers.map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.storeName} ({s.city})
                  </option>
                ))}
              </select>
            </div>

            {/* Max Price */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#735847] mb-2">
                Max Price {maxPrice ? `(₹${maxPrice})` : ''}
              </label>
              <input
                type="range"
                min={400}
                max={5000}
                step={200}
                value={maxPrice || 5000}
                onChange={(e) => updateParam('maxPrice', e.target.value)}
                className="w-full accent-[#702B38]"
              />
              <div className="flex justify-between text-[11px] text-[#735847] mt-1">
                <span>₹400</span>
                <span>₹5,000+</span>
              </div>
            </div>
          </aside>

          {/* Product Grid */}
          <div className="lg:col-span-9">
            {activeFilterChips.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 mb-4">
                {activeFilterChips.map((chip) => (
                  <button
                    key={chip.label}
                    onClick={chip.onClear}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FCF8F1] border border-[#C49A50]/60 text-xs font-semibold text-[#702B38] hover:bg-[#EDE2CF]"
                  >
                    {chip.label} <X className="w-3 h-3" />
                  </button>
                ))}
              </div>
            )}

            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <ProductCardSkeleton key={idx} />
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="rounded-3xl bg-[#FCF8F1] border border-[#C49A50]/40 p-12 text-center space-y-4 shadow-sm">
                <Sparkles className="w-10 h-10 text-[#C49A50] mx-auto" />
                <p className="font-display text-2xl font-bold text-[#702B38]">
                  No offerings matched your filters
                </p>
                <p className="text-sm text-[#735847] max-w-md mx-auto">
                  Try clearing some filters or visit our Design Your Own studio to request a bespoke piece tailored for your Kanha Ji.
                </p>
                <div className="flex flex-wrap justify-center gap-3 pt-1">
                  <button
                    onClick={clearAllFilters}
                    className="px-5 py-2.5 rounded-full bg-[#702B38] text-[#F7F0E4] text-sm font-semibold"
                  >
                    Clear All Filters
                  </button>
                  <Link
                    to="/design-your-own"
                    className="px-5 py-2.5 rounded-full bg-[#176B68] text-[#F7F0E4] text-sm font-semibold"
                  >
                    Design Your Own
                  </Link>
                </div>
              </div>
            ) : (
              <>
                <p className="text-xs text-[#735847] mb-4 font-medium">
                  Showing {products.length} sacred offerings
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {products.map((product) => (
                    <ProductCard key={product._id} product={product} />
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
