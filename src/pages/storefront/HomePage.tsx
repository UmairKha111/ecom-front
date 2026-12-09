import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { motion } from 'motion/react';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { subscribeNewsletter } from '../../api/newsletter.api';
import { listProducts } from '../../api/product.api';
import { ProductGridSkeleton } from '../../components/common/LoadingSkeleton';
import { SafeImage } from '../../components/common/SafeImage';
import { StateBanner } from '../../components/common/StateBanner';
import { ProductCard } from '../../components/products/ProductCard';
import { QuickViewModal } from '../../components/products/QuickViewModal';
import {
  BRAND_CONTACT,
  CATEGORY_SHOWCASE,
  EDITORIAL_GALLERY,
} from '../../config/site';
import type { Product } from '../../types/product';
import { extractErrorMessage } from '../../utils/format';

export function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterLoading, setNewsletterLoading] = useState(false);
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);

  const loadCatalog = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await listProducts();
      setProducts(data);
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to load curated jewellery pieces.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCatalog();
  }, [loadCatalog]);

  const bestsellers = useMemo(() => {
    return products.filter((p) => Boolean(p.bestseller)).slice(0, 6);
  }, [products]);

  const featuredProducts = useMemo(() => {
    const nonBestsellers = products.filter((p) => !p.bestseller);
    return (nonBestsellers.length >= 3 ? nonBestsellers : products).slice(0, 6);
  }, [products]);

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newsletterEmail.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      toast.error('Please enter a valid email address');
      return;
    }

    setNewsletterLoading(true);
    try {
      const res = await subscribeNewsletter(trimmed);
      toast.success(res.message || 'Welcome to the Mahek Jewellery journal.');
      setNewsletterSubscribed(true);
      setNewsletterEmail('');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Subscription could not be completed.'));
    } finally {
      setNewsletterLoading(false);
    }
  };

  return (
    <div>
      {/* 1. Split Editorial Hero */}
      <section className="border-b border-white/10 bg-[#1A3763] text-white">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-5 px-4 sm:px-8 lg:px-12 py-10 sm:py-14 lg:py-24 flex flex-col justify-center">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            >
              <p className="text-[11px] sm:text-xs uppercase tracking-[0.2em] sm:tracking-[0.22em] text-[#B8C7DC] mb-3.5 sm:mb-5">
                Luxury Imitation Jewellery · Surat, Gujarat
              </p>
              <h1 className="font-serif text-[34px] sm:text-5xl lg:text-[56px] leading-[1.08] text-white mb-4 sm:mb-6 text-balance font-normal">
                Elegance That Speaks Without Words
              </h1>
              <p className="text-sm sm:text-base text-[#D6E0EE] leading-relaxed mb-7 sm:mb-9 max-w-md">
                Mahek Jewellery curates luxury imitation jewellery designed for both party wear
                and everyday wear—delivered with Pan India shipping from Surat, Gujarat.
              </p>
              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-4">
                <Link
                  to="/shop"
                  className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 bg-white text-[#1A3763] font-medium text-xs uppercase tracking-[0.16em] hover:bg-[#EDF1F7] transition-colors whitespace-nowrap"
                >
                  Shop Collection
                  <ArrowRight className="w-4 h-4 stroke-[1.5]" />
                </Link>
                <Link
                  to="/about"
                  className="inline-flex items-center justify-center px-6 py-3.5 border border-[#B8C7DC]/60 text-white text-xs uppercase tracking-[0.16em] hover:border-white transition-colors whitespace-nowrap"
                >
                  Our Craft
                </Link>
              </div>
            </motion.div>
          </div>

          <div className="lg:col-span-7 relative aspect-[4/3] sm:aspect-[16/10] lg:aspect-auto lg:min-h-[600px] bg-[#132B4F] overflow-hidden">
            <SafeImage
              src="/src/assets/images/hero_mehek_editorial_1796578011093.jpg"
              alt="Mahek Jewellery signature Kundan choker and chandbali earrings on travertine stone"
              fallbackTitle="Mahek Jewellery Signature Collection"
              className="w-full h-full object-cover lg:h-full"
            />
          </div>
        </div>
      </section>

      {/* 2. Shop by Category */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20 border-b border-[#E1E7F0]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4 mb-7 sm:mb-10">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[#5A6B84] mb-1.5 sm:mb-2">
              Curated Silhouettes
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#1A3763]">
              Shop by Category
            </h2>
          </div>
          <Link
            to="/shop"
            className="text-xs uppercase tracking-[0.16em] text-[#1A3763] border-b border-[#B8C7DC] pb-1 hover:border-[#1A3763] transition-colors self-start sm:self-auto whitespace-nowrap"
          >
            View All Pieces
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5 sm:gap-6">
          {CATEGORY_SHOWCASE.map((cat, idx) => (
            <Link
              key={cat.name}
              to={cat.to}
              className={`group block border border-[#1A3763]/20 bg-[#1A3763] text-white hover:border-[#1A3763] transition-colors ${
                idx === CATEGORY_SHOWCASE.length - 1 ? 'col-span-2 lg:col-span-1' : ''
              }`}
            >
              <div
                className={`overflow-hidden bg-[#EDF1F7] ${
                  idx === CATEGORY_SHOWCASE.length - 1
                    ? 'aspect-[16/9] sm:aspect-[4/3]'
                    : 'aspect-[4/3]'
                }`}
              >
                <SafeImage
                  src={cat.image}
                  alt={cat.name}
                  fallbackTitle={cat.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                />
              </div>
              <div className="p-3 sm:p-4">
                <h3 className="font-serif text-lg sm:text-xl text-white mb-0.5">{cat.name}</h3>
                <p className="text-[11px] sm:text-xs text-[#D6E0EE] line-clamp-1">{cat.subtitle}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. Bestsellers */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20 border-b border-[#E1E7F0]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4 mb-7 sm:mb-10">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[#5A6B84] mb-1.5 sm:mb-2">
              Most Loved Designs
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#1A3763]">Bestsellers</h2>
          </div>
          <Link
            to="/shop?bestseller=true"
            className="text-xs uppercase tracking-[0.16em] text-[#1A3763] border-b border-[#B8C7DC] pb-1 hover:border-[#1A3763] transition-colors self-start sm:self-auto whitespace-nowrap"
          >
            Explore Bestsellers
          </Link>
        </div>

        {loading ? (
          <ProductGridSkeleton count={3} />
        ) : error ? (
          <StateBanner
            variant="error"
            title="Store Catalog Unavailable"
            message={error}
            onRetry={() => void loadCatalog()}
          />
        ) : bestsellers.length === 0 ? (
          <StateBanner
            title="Bestsellers Curating Soon"
            message="No pieces are currently marked as bestsellers in the catalog. Explore the full collection to discover our latest designs."
            action={
              <Link
                to="/shop"
                className="px-6 py-2.5 bg-[#1A3763] text-[#F7F9FC] text-xs uppercase tracking-wider"
              >
                Browse All Jewellery
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-x-3.5 gap-y-7 sm:gap-8">
            {bestsellers.map((product) => (
              <ProductCard
                key={product._id}
                product={product}
                onQuickView={setQuickViewProduct}
              />
            ))}
          </div>
        )}
      </section>

      {/* 4. Brand Story */}
      <section className="bg-[#1A3763] text-white border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-16 items-center">
          <div className="lg:col-span-5">
            <div className="aspect-[4/3] sm:aspect-[3/4] bg-[#132B4F] overflow-hidden border border-[#B8C7DC]/30">
              <SafeImage
                src="/src/assets/images/story_mehek_craftsmanship_1796578010484.jpg"
                alt="Mahek Jewellery artisan workbench with handcrafted gold-toned bangles and pearls"
                fallbackTitle="Mahek Atelier Craftsmanship"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-7 max-w-xl">
            <p className="text-xs uppercase tracking-[0.22em] text-[#B8C7DC] mb-2.5 sm:mb-3">
              The House of Mahek
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-white leading-tight mb-4 sm:mb-6 text-balance">
              Rooted in Indian Heritage, Refined for Today
            </h2>
            <p className="text-sm sm:text-base text-[#D6E0EE] leading-relaxed mb-4 sm:mb-5">
              Based in Surat, Gujarat, Mahek Jewellery brings together statement party-wear
              glamour and refined everyday wear in fine imitation jewellery designed for comfort.
            </p>
            <p className="text-sm sm:text-base text-[#D6E0EE] leading-relaxed mb-7 sm:mb-8">
              From sculptural chandbalis and Kundan chokers to minimal daily rings and cuffs,
              every piece is carefully inspected and shipped across India.
            </p>
            <Link
              to="/about"
              className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-white border-b border-[#B8C7DC] pb-1.5 hover:border-white transition-colors"
            >
              Read Our Story
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* 5. Featured Collection */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20 border-b border-[#E1E7F0]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4 mb-7 sm:mb-10">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[#5A6B84] mb-1.5 sm:mb-2">
              Atelier Selection
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#1A3763]">
              Featured Collection
            </h2>
          </div>
          <Link
            to="/shop"
            className="text-xs uppercase tracking-[0.16em] text-[#1A3763] border-b border-[#B8C7DC] pb-1 hover:border-[#1A3763] transition-colors self-start sm:self-auto whitespace-nowrap"
          >
            Shop Full Catalog
          </Link>
        </div>

        {loading ? (
          <ProductGridSkeleton count={3} />
        ) : error ? (
          <StateBanner
            variant="error"
            title="Unable to Load Featured Pieces"
            message={error}
            onRetry={() => void loadCatalog()}
          />
        ) : featuredProducts.length === 0 ? (
          <StateBanner
            title="New Pieces Arriving Shortly"
            message="The featured edit will appear once products are published in the atelier catalog."
          />
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-x-3.5 gap-y-7 sm:gap-8">
            {featuredProducts.map((product) => (
              <ProductCard
                key={product._id}
                product={product}
                onQuickView={setQuickViewProduct}
              />
            ))}
          </div>
        )}
      </section>

      {/* 6. Editorial Visual Gallery */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20 border-b border-[#E1E7F0]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4 mb-7 sm:mb-10">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[#5A6B84] mb-1.5 sm:mb-2">
              Curated Lookbook · {BRAND_CONTACT.instagramHandle}
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#1A3763]">
              Styled by Mahek
            </h2>
          </div>
          <a
            href={BRAND_CONTACT.instagramUrl}
            target="_blank"
            rel="noreferrer"
            className="text-xs uppercase tracking-[0.16em] text-[#1A3763] border-b border-[#B8C7DC] pb-1 hover:border-[#1A3763] transition-colors self-start sm:self-auto whitespace-nowrap"
          >
            Follow {BRAND_CONTACT.instagramHandle}
          </a>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-6">
          {EDITORIAL_GALLERY.map((item) => (
            <Link
              key={item.id}
              to={item.link}
              className="group block border border-[#E1E7F0] bg-white overflow-hidden"
            >
              <div className="aspect-[4/3] bg-[#EDF1F7] overflow-hidden">
                <SafeImage
                  src={item.image}
                  alt={item.title}
                  fallbackTitle={item.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                />
              </div>
              <div className="p-3 sm:p-4">
                <h3 className="font-serif text-base sm:text-lg text-[#1A3763] mb-0.5 sm:mb-1 line-clamp-1">{item.title}</h3>
                <p className="text-[11px] sm:text-xs text-[#5A6B84] line-clamp-2">{item.caption}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 7. Newsletter Subscription */}
      <section className="bg-[#1A3763] text-white border-b border-white/15">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 py-14 sm:py-20 text-center">
          <p className="text-xs uppercase tracking-[0.22em] text-[#B8C7DC] mb-2.5 sm:mb-3">
            Private Invitations
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl text-white mb-3.5 sm:mb-4 text-balance">
            Receive Early Access to Limited Atelier Drops
          </h2>
          <p className="text-sm text-[#D6E0EE] leading-relaxed mb-7 sm:mb-8">
            Join our correspondence for new party-wear and everyday edits, restock alerts, and
            dispatch updates from our Surat, Gujarat studio.
          </p>

          {newsletterSubscribed ? (
            <div className="inline-flex items-center gap-2 px-5 py-3 bg-white text-sm text-[#1A3763]">
              <CheckCircle2 className="w-4 h-4 text-[#1A3763] shrink-0" />
              <span>You are subscribed to the Mahek Jewellery journal.</span>
            </div>
          ) : (
            <form
              onSubmit={handleNewsletterSubmit}
              className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto"
            >
              <label htmlFor="home-newsletter-email" className="sr-only">
                Email address
              </label>
              <input
                id="home-newsletter-email"
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="Enter your email address"
                className="flex-1 bg-white border border-white/40 px-4 py-3 text-sm text-[#1A3763] placeholder:text-[#5A6B84] focus:outline-none focus:border-white"
              />
              <button
                type="submit"
                disabled={newsletterLoading}
                className="px-7 py-3 bg-white text-[#1A3763] font-medium text-xs uppercase tracking-[0.16em] hover:bg-[#EDF1F7] transition-colors disabled:opacity-60 whitespace-nowrap cursor-pointer"
              >
                {newsletterLoading ? 'Joining...' : 'Subscribe'}
              </button>
            </form>
          )}
        </div>
      </section>

      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </div>
  );
}
