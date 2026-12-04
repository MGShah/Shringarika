import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Sparkles,
  Store,
  Star,
  ShieldCheck,
  Palette,
  Award,
  MapPin,
  Quote,
} from 'lucide-react';
import { apiRequest } from '../services/api';
import { Category, Festival, Product, Review, SellerProfile } from '../types';
import { useLanguage } from '../context/LanguageContext';
import {
  BansuriAccent,
  LotusDivider,
  MorpankhIcon,
  ProductCardSkeleton,
  SacredImage,
} from '../components/SacredMotifs';
import { ProductCard } from '../components/ProductCard';

export const HomePage: React.FC = () => {
  const { lang, t } = useLanguage();
  const [categories, setCategories] = useState<Category[]>([]);
  const [festivals, setFestivals] = useState<Festival[]>([]);
  const [bestsellers, setBestsellers] = useState<Product[]>([]);
  const [completeSets, setCompleteSets] = useState<Product[]>([]);
  const [handmade, setHandmade] = useState<Product[]>([]);
  const [newArrivals, setNewArrivals] = useState<Product[]>([]);
  const [sellers, setSellers] = useState<SellerProfile[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadHome() {
      try {
        const [catRes, festRes, bestRes, setRes, handRes, newRes, sellRes, revRes] = await Promise.all([
          apiRequest<{ categories: Category[] }>('/catalog/categories'),
          apiRequest<{ festivals: Festival[] }>('/catalog/festivals'),
          apiRequest<{ products: Product[] }>('/products?bestseller=true&limit=4'),
          apiRequest<{ products: Product[] }>('/products?category=complete-shringar-sets&limit=4'),
          apiRequest<{ products: Product[] }>('/products?handmade=true&sort=popular&limit=4'),
          apiRequest<{ products: Product[] }>('/products?newArrival=true&limit=4'),
          apiRequest<{ sellers: SellerProfile[] }>('/sellers/public'),
          apiRequest<{ reviews: Review[] }>('/reviews/featured'),
        ]);
        if (!active) return;
        setCategories(catRes.categories);
        setFestivals(festRes.festivals);
        setBestsellers(bestRes.products);
        setCompleteSets(setRes.products);
        setHandmade(handRes.products);
        setNewArrivals(newRes.products);
        setSellers(sellRes.sellers);
        setReviews(revRes.reviews);
      } catch (err) {
        console.error('Home load error:', err);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadHome();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="bg-[#F7F0E4] text-[#493326]">
      {/* ================= HERO SECTION: LADDU GOPAL JI WELCOMES THE VISITOR ================= */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#FCF8F1] via-[#F7F0E4] to-[#EDE2CF] border-b border-[#C49A50]/40">
        {/* Soft Golden Ambient Temple Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[820px] h-[440px] rounded-full bg-[#C49A50]/18 blur-3xl"
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14 lg:py-16 relative">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Welcome Copy */}
            <div className="lg:col-span-6 text-center lg:text-left space-y-5 animate-fade-up">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#702B38]/10 border border-[#C49A50]/55 text-[#702B38] text-xs sm:text-sm font-semibold">
                <MorpankhIcon className="w-5 h-5" />
                <span className="font-devanagari">हर श्रृंगार में भक्ति, हर रूप में प्रेम।</span>
              </div>

              <div className="space-y-1.5">
                <p className="font-devanagari text-2xl sm:text-3xl font-bold text-[#C49A50] tracking-wide">
                  जय श्री कृष्ण!
                </p>
                <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-bold text-[#702B38] leading-[1.1]">
                  Welcome to Shringarika
                </h1>
                <p className="font-devanagari text-xl sm:text-2xl font-semibold text-[#176B68] pt-0.5">
                  आपका स्वागत है!
                </p>
              </div>

              <p className="text-base sm:text-lg text-[#493326]/90 max-w-xl mx-auto lg:mx-0 leading-relaxed">
                {lang === 'hi'
                  ? 'अपने प्रिय कान्हा के लिए दिव्य वस्त्र, आभूषण और हस्तनिर्मित श्रृंगार खोजें।'
                  : 'Discover beautiful vastra, jewellery and divine shringar for your beloved Kanha.'}
              </p>

              {/* Three Primary CTA Buttons */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-1">
                <Link
                  to="/shop"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#702B38] text-[#F7F0E4] font-semibold text-sm shadow-sacred hover:bg-[#521D27] transition"
                >
                  {t('exploreCollection')}
                  <ArrowRight className="w-4 h-4 text-[#DFC07D]" />
                </Link>
                <Link
                  to="/design-your-own"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#176B68] text-[#F7F0E4] font-semibold text-sm shadow-sm hover:bg-[#0F4D4B] transition"
                >
                  <Sparkles className="w-4 h-4 text-[#DFC07D]" />
                  {t('customizeKanha')}
                </Link>
                <Link
                  to="/become-seller"
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full bg-[#FCF8F1] border border-[#C49A50] text-[#702B38] font-semibold text-sm hover:bg-[#EDE2CF] transition"
                >
                  <Store className="w-4 h-4 text-[#C49A50]" />
                  {t('becomeSeller')}
                </Link>
              </div>

              {/* Trust Badges */}
              <div className="pt-3 flex flex-wrap items-center justify-center lg:justify-start gap-6 text-xs text-[#735847]">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#176B68]" /> Verified Vrindavan Artisans
                </span>
                <span className="flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-[#C49A50]" /> Tailored for Size 0 to Size 12
                </span>
              </div>
            </div>

            {/* Right Central Visual: Laddu Gopal Ji in Temple Arch */}
            <div className="lg:col-span-6 animate-fade-up">
              <div className="relative mx-auto max-w-xl">
                <div className="rounded-[2.2rem] p-3 bg-gradient-to-br from-[#C49A50]/65 via-[#FCF8F1] to-[#702B38]/45 temple-arch-frame animate-gentle-glow">
                  <div className="relative rounded-[1.6rem] overflow-hidden border border-[#C49A50]/55">
                    <SacredImage
                      src="/images/hero-laddu-gopal.jpg"
                      alt="Laddu Gopal Ji seated on a decorated golden swing welcoming devotees to Shringarika"
                      className="w-full aspect-[4/3] object-cover object-center"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#493326]/92 via-[#493326]/40 to-transparent p-5 sm:p-6 text-[#F7F0E4]">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="font-devanagari text-sm text-[#DFC07D] font-medium">
                            श्री वृंदावन धाम से सीधा दिव्य श्रृंगार
                          </p>
                          <p className="text-xs sm:text-sm text-[#F7F0E4]/90 mt-0.5">
                            Hand-tailored Royal Maroon Zardozi Poshak • Kundan Mukut • Golden Bansuri
                          </p>
                        </div>
                        <BansuriAccent className="hidden sm:block w-24 h-4 shrink-0 opacity-90" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= 1. SHOP BY CATEGORY (ALL 15 CATEGORIES) ================= */}
      <section className="vrindavan-jaali-bg py-14 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <LotusDivider
            eyebrow="15 Curated Seva Collections"
            title={t('shopByCategory')}
            subtitle="Explore authentic devotional categories crafted for daily mangala seva, royal utsavs, and every Thakur Ji idol size."
          />
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-5">
            {loading
              ? Array.from({ length: 10 }).map((_, i) => (
                  <div key={i} className="rounded-2xl bg-[#FCF8F1] border border-[#C49A50]/25 overflow-hidden animate-pulse">
                    <div className="aspect-[4/3] bg-[#EDE2CF]" />
                    <div className="p-3 space-y-2">
                      <div className="h-4 w-3/4 mx-auto bg-[#EDE2CF] rounded" />
                      <div className="h-3 w-1/2 mx-auto bg-[#EDE2CF] rounded" />
                    </div>
                  </div>
                ))
              : categories.map((cat) => (
                  <Link
                    key={cat._id}
                    to={`/category/${cat.slug}`}
                    className="group rounded-2xl bg-[#FCF8F1] border border-[#C49A50]/35 hover:border-[#702B38] overflow-hidden shadow-sm hover:shadow-sacred transition-all duration-300 flex flex-col"
                  >
                    <div className="aspect-[4/3] overflow-hidden bg-[#EDE2CF]">
                      <SacredImage
                        src={cat.image}
                        alt={cat.name}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="p-3.5 text-center flex-1 flex flex-col justify-center">
                      <h3 className="font-display text-sm sm:text-base font-semibold text-[#702B38] group-hover:text-[#176B68] transition-colors">
                        {lang === 'hi' ? cat.nameHi : cat.name}
                      </h3>
                      <p className="text-[11px] font-devanagari text-[#735847] mt-0.5">
                        {lang === 'hi' ? cat.name : cat.nameHi}
                      </p>
                    </div>
                  </Link>
                ))}
          </div>
        </div>
      </section>

      {/* ================= 2. BESTSELLING POSHAK ================= */}
      <section className="bg-[#FCF8F1] border-y border-[#C49A50]/30 py-14 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <LotusDivider
            eyebrow="Devotee Favorites"
            title={t('bestsellingPoshak')}
            subtitle="Most loved by Krishna devotees across India for daily seva and grand darshan."
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {loading
              ? Array.from({ length: 4 }).map((_, idx) => <ProductCardSkeleton key={idx} />)
              : bestsellers.map((product) => <ProductCard key={product._id} product={product} />)}
          </div>
          <div className="text-center mt-10">
            <Link
              to="/shop?sort=popular"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-[#702B38] text-[#702B38] font-semibold text-sm hover:bg-[#702B38] hover:text-[#F7F0E4] transition"
            >
              View All Bestsellers <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ================= 3. DESIGN YOUR OWN KANHA BANNER ================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-20">
        <div className="rounded-3xl overflow-hidden bg-gradient-to-r from-[#702B38] via-[#5B212C] to-[#176B68] text-[#F7F0E4] border border-[#C49A50]/65 shadow-sacred">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
            <div className="lg:col-span-7 p-8 sm:p-12 space-y-5">
              <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#C49A50]/20 border border-[#C49A50]/60 text-[#DFC07D] text-xs font-semibold">
                <Palette className="w-4 h-4" /> Interactive Customization Studio
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold leading-tight">
                Design Your Own Kanha Shringar
              </h2>
              <p className="text-[#F7F0E4]/85 text-sm sm:text-base leading-relaxed max-w-xl">
                Choose your Thakur Ji’s exact idol size (Size 0 to 12 or custom inch measurements), select pure silk or velvet, pick zardozi or gota embroidery, match mukut, bansuri &amp; pichwai backdrop, preview live, and send directly to our Vrindavan karigars.
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs text-[#DFC07D] pt-1">
                <div className="rounded-xl bg-black/15 px-3 py-2.5 border border-[#C49A50]/30 text-center">
                  Size 0 – 12 &amp; Custom
                </div>
                <div className="rounded-xl bg-black/15 px-3 py-2.5 border border-[#C49A50]/30 text-center">
                  Live Visual Preview
                </div>
                <div className="rounded-xl bg-black/15 px-3 py-2.5 border border-[#C49A50]/30 text-center col-span-2 sm:col-span-1">
                  Dynamic Price Quote
                </div>
              </div>
              <div className="pt-2">
                <Link
                  to="/design-your-own"
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#C49A50] text-[#493326] font-bold text-sm hover:bg-[#DFC07D] transition shadow-gold"
                >
                  <Sparkles className="w-4 h-4" /> Open Customization Studio
                </Link>
              </div>
            </div>
            <div className="lg:col-span-5 h-full">
              <SacredImage
                src="/images/poshak-designer-peacock.jpg"
                alt="Custom Peacock Teal Kanha Poshak Studio"
                className="w-full h-72 lg:h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ================= 4. FESTIVAL SPECIAL COLLECTIONS ================= */}
      <section className="bg-[#EDE2CF]/60 border-y border-[#C49A50]/30 py-14 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <LotusDivider
            eyebrow="Sacred Calendar"
            title={t('festivalSpecial')}
            subtitle="Dedicated festival wardrobes from midnight Janmashtami darshan to Phoolon ki Holi."
          />
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {festivals.slice(0, 10).map((fest) => (
              <Link
                key={fest._id}
                to={`/festivals?slug=${fest.slug}`}
                className="group relative rounded-2xl overflow-hidden border border-[#C49A50]/45 aspect-[4/5] shadow-sm hover:shadow-sacred transition"
              >
                <SacredImage
                  src={fest.bannerImage}
                  alt={fest.name}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div
                  className="absolute inset-0 flex flex-col justify-end p-4 text-[#F7F0E4]"
                  style={{
                    background: `linear-gradient(to top, ${fest.themeColor}F0 18%, ${fest.themeColor}55 58%, transparent 100%)`,
                  }}
                >
                  <span className="text-[10px] uppercase tracking-wider text-[#DFC07D] font-semibold">
                    {fest.seasonOrMonth}
                  </span>
                  <h3 className="font-display text-base sm:text-lg font-bold leading-snug">
                    {lang === 'hi' ? fest.nameHi : fest.name}
                  </h3>
                  <p className="text-xs text-[#F7F0E4]/85 line-clamp-2 mt-0.5">{fest.subtitle}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ================= 5. COMPLETE SHRINGAR SETS ================= */}
      <section className="vrindavan-jaali-bg py-14 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <LotusDivider
            eyebrow="Coordinated Thalis"
            title={t('completeShringar')}
            subtitle="Matched Poshak, Mukut, Haar, Bansuri & Singhasan combos ready for effortless seva."
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {loading
              ? Array.from({ length: 4 }).map((_, idx) => <ProductCardSkeleton key={idx} />)
              : (completeSets.length > 0 ? completeSets : bestsellers).map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
          </div>
        </div>
      </section>

      {/* ================= 6. HANDMADE BY VRINDAVAN ARTISANS ================= */}
      <section className="bg-[#FCF8F1] border-y border-[#C49A50]/30 py-14 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center mb-12">
            <div className="lg:col-span-6 rounded-3xl overflow-hidden temple-arch-frame">
              <SacredImage
                src="/images/artisan-vrindavan.jpg"
                alt="Vrindavan artisan hand-embroidering gold zardozi on Krishna poshak"
                className="w-full aspect-video object-cover"
              />
            </div>
            <div className="lg:col-span-6 space-y-4">
              <span className="text-xs font-semibold uppercase tracking-widest text-[#176B68]">
                Heritage Karigari • वृंदावन शिल्प
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#702B38]">
                {t('vrindavanArtisans')}
              </h2>
              <p className="text-[#493326]/90 leading-relaxed">
                Every stitch on Shringarika carries generations of Brij devotion. From Loi Bazaar zardozi masters to Nathdwara Pichwai painters and Mathura kundan jewelers, our artisans craft each piece in pure, sattvic workshops.
              </p>
              <Link
                to="/shop?handmade=true"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#702B38] text-[#F7F0E4] text-sm font-semibold hover:bg-[#521D27] transition"
              >
                Explore Handmade Pieces <ArrowRight className="w-4 h-4 text-[#DFC07D]" />
              </Link>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {handmade.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* ================= 7. NEW ARRIVALS ================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-20">
        <LotusDivider
          eyebrow="Fresh From The Loom"
          title={t('newArrivals')}
          subtitle="Newly tailored poshak and ornament releases from Vrindavan & Mathura workshops."
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {newArrivals.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </section>

      {/* ================= 8. FEATURED SELLERS ================= */}
      <section className="bg-[#EDE2CF]/55 border-y border-[#C49A50]/30 py-14 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <LotusDivider
            eyebrow="Verified Karigar Partners"
            title={t('featuredSellers')}
            subtitle="Multi-vendor artisan studios upholding authenticity, fair pricing, and loving care."
          />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {sellers.map((seller) => (
              <Link
                key={seller._id}
                to={`/seller-store/${seller.slug}`}
                className="group rounded-2xl bg-[#FCF8F1] border border-[#C49A50]/40 hover:border-[#702B38] overflow-hidden shadow-sm hover:shadow-sacred transition p-5 flex flex-col"
              >
                <div className="flex items-center gap-4 mb-4">
                  <SacredImage
                    src={seller.logo}
                    fallbackSrc="/images/artisan-vrindavan.jpg"
                    alt={seller.storeName}
                    className="w-16 h-16 rounded-2xl object-cover border border-[#C49A50]/50"
                  />
                  <div className="min-w-0">
                    <h3 className="font-display text-lg font-bold text-[#702B38] group-hover:text-[#176B68] truncate">
                      {seller.storeName}
                    </h3>
                    <p className="text-xs text-[#735847] flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#176B68]" /> {seller.city}
                    </p>
                    <p className="text-xs font-semibold text-[#C49A50] flex items-center gap-1 mt-0.5">
                      <Star className="w-3.5 h-3.5 fill-[#C49A50]" /> {seller.ratingAverage.toFixed(1)} ({seller.ratingCount} reviews)
                    </p>
                  </div>
                </div>
                <p className="text-sm text-[#493326]/85 line-clamp-2 mb-4">{seller.tagline}</p>
                <div className="mt-auto flex flex-wrap gap-1.5">
                  {seller.specialties.slice(0, 3).map((sp) => (
                    <span
                      key={sp}
                      className="px-2.5 py-0.5 rounded-full bg-[#F7F0E4] border border-[#C49A50]/35 text-[11px] text-[#493326]"
                    >
                      {sp}
                    </span>
                  ))}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ================= 9. CUSTOMER REVIEWS ================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-20">
        <LotusDivider
          eyebrow="Devotee Testimonials"
          title={t('customerReviews')}
          subtitle="Words from devotees welcoming Shringarika into their home mandirs."
        />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {reviews.map((rev) => (
            <div
              key={rev._id}
              className="rounded-2xl bg-[#FCF8F1] border border-[#C49A50]/40 p-6 shadow-sm flex flex-col"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-0.5 text-[#C49A50]">
                  {Array.from({ length: rev.rating }).map((_, idx) => (
                    <Star key={idx} className="w-4 h-4 fill-[#C49A50]" />
                  ))}
                </div>
                <Quote className="w-5 h-5 text-[#C49A50]/55" />
              </div>
              {rev.title && (
                <h4 className="font-display font-semibold text-[#702B38] mb-1.5">{rev.title}</h4>
              )}
              <p className="text-sm text-[#493326]/90 leading-relaxed flex-1">“{rev.comment}”</p>
              <div className="mt-4 pt-3 border-t border-[#C49A50]/20 flex items-center justify-between text-xs">
                <span className="font-semibold text-[#493326]">{rev.user?.name || 'Krishna Devotee'}</span>
                {rev.verifiedPurchase && (
                  <span className="text-[#176B68] font-medium">Verified Devotee</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ================= 10. BECOME A SELLER BANNER ================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-16">
        <div className="rounded-3xl bg-[#176B68] text-[#F7F0E4] p-8 sm:p-12 border border-[#C49A50]/65 shadow-sacred flex flex-col lg:flex-row items-center justify-between gap-8">
          <div className="space-y-3 max-w-2xl text-center lg:text-left">
            <span className="text-xs uppercase tracking-widest text-[#DFC07D] font-semibold">
              Multi-Vendor Artisan Collective
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold">
              Craft Poshak or Shringar? Join Shringarika as a Verified Seller
            </h2>
            <p className="text-sm sm:text-base text-[#F7F0E4]/85">
              Reach thousands of devotees globally, manage sizes &amp; custom orders effortlessly, and track real-time payouts with transparent commission.
            </p>
          </div>
          <Link
            to="/become-seller"
            className="shrink-0 inline-flex items-center gap-2 px-7 py-4 rounded-full bg-[#C49A50] text-[#493326] font-bold text-sm hover:bg-[#DFC07D] transition shadow-gold"
          >
            <Store className="w-4 h-4" /> Register Your Atelier
          </Link>
        </div>
      </section>

      {/* ================= 11. ABOUT SHRINGARIKA ================= */}
      <section className="bg-[#FCF8F1] border-t border-[#C49A50]/30 py-14 sm:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center space-y-5">
          <LotusDivider title={t('aboutTitle')} />
          <BansuriAccent className="w-32 h-5 mx-auto opacity-85" />
          <p className="font-devanagari text-xl text-[#702B38] font-semibold">
            “हर श्रृंगार में भक्ति, हर रूप में प्रेम।”
          </p>
          <p className="text-base text-[#493326]/90 leading-relaxed">
            Shringarika was born from a simple prayer: dressing Laddu Gopal Ji should feel sacred, authentic, and joyful — never like browsing a generic mass-market catalog. We unite heritage karigars of Vrindavan, Mathura, Jaipur, and Nathdwara on one trusted platform, honoring traditional proportions (Size 0 to 12), natural fabrics, and festival traditions.
          </p>
        </div>
      </section>
    </div>
  );
};
