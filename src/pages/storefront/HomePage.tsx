// import { CheckCircle2 } from 'lucide-react';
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
import { CATEGORY_SHOWCASE } from '../../config/site';
import type { Product } from '../../types/product';
import { extractErrorMessage } from '../../utils/format';

/* ---------- Editable settings ---------- */
const WHATSAPP_NUMBER = ''; // e.g. '919876543210'. Button stays hidden while empty.
const OFFER_TEXT = ''; // e.g. 'BUY 1 GET 1 FREE'. Add only if the offer is real.
const PRODUCTS_PER_CATEGORY = 6;
const SLIDE_MS = 4500;

const SLIDES = [
  {
    image: '/src/assets/images/hero_mehek_editorial_1796578011093.jpg',
    title: 'Party Wear Sets,',
    subtitle: 'Har Celebration Ko Banaye Khaas',
    to: '/shop',
  },
  {
    image: '/src/assets/images/story_mehek_craftsmanship_1796578010484.jpg',
    title: 'Daily Wear Jewellery,',
    subtitle: 'Jo Har Outfit Ke Saath Match Karein',
    to: '/shop',
  },
];

/* ---------- Helpers ---------- */
// "Bangles", "bangle" and "bangles" all match each other
const normalise = (value = '') =>
  value.toLowerCase().replace(/[^a-z0-9]/g, '').replace(/s$/, '');

const categoryOf = (product: Product) => {
  const raw = (product as unknown as {
    category?: string | { name?: string; slug?: string };
  }).category;
  return normalise(typeof raw === 'string' ? raw : raw?.name ?? raw?.slug);
};

const categoryKeys = (name: string, to: string) => {
  const param = new URLSearchParams(to.split('?')[1] ?? '').get('category');
  return [normalise(name), normalise(param ?? '')].filter(Boolean);
};

/* ---------- Hero slider ---------- */
function HeroSlider() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setTimeout(
      () => setActive((i) => (i + 1) % SLIDES.length),
      SLIDE_MS,
    );
    return () => window.clearTimeout(timer);
  }, [active]);

  return (
    <section className="relative h-[420px] sm:h-[520px] lg:h-[640px] overflow-hidden bg-[#5C0202]">
      {SLIDES.map((slide, i) => (
        <div
          key={slide.title}
          aria-hidden={i !== active}
          className={`absolute inset-0 transition-opacity duration-700 ${
            i === active ? 'opacity-100' : 'opacity-0 invisible'
          }`}
        >
          <SafeImage
            src={slide.image}
            alt=""
            fallbackTitle={slide.title}
            className="absolute inset-y-0 right-0 w-full lg:w-[65%] h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t lg:bg-gradient-to-r from-[#5C0202] via-[#5C0202]/70 lg:via-[36%] to-transparent lg:to-[65%]" />

          <div className="relative h-full flex flex-col justify-end lg:justify-center px-5 sm:px-10 lg:px-24 pb-14 lg:pb-0 text-white">
            <h2 className="font-serif text-4xl sm:text-6xl lg:text-7xl leading-tight">
              {slide.title}
            </h2>
            <p className="mt-2 text-lg sm:text-2xl lg:text-4xl max-w-xl">{slide.subtitle}</p>
            <Link
              to={slide.to}
              className="mt-6 lg:mt-10 self-start rounded-full border-2 border-[#E2BE82] px-8 lg:px-14 py-3 lg:py-5 text-sm lg:text-2xl tracking-[0.15em] text-[#F6DFB4] hover:bg-[#E2BE82] hover:text-[#5C0202] transition-colors"
            >
              {OFFER_TEXT || 'SHOP NOW'}
            </Link>
          </div>
        </div>
      ))}

      <div className="absolute bottom-3 right-4 sm:right-10 flex">
        {SLIDES.map((slide, i) => (
          <button
            key={slide.title}
            type="button"
            aria-label={`Show slide ${i + 1}`}
            onClick={() => setActive(i)}
            className="p-2 cursor-pointer"
          >
            <span
              className={`block w-2 h-2 rounded-full ${i === active ? 'bg-white' : 'bg-white/40'}`}
            />
          </button>
        ))}
      </div>
    </section>
  );
}

/* ---------- Page ---------- */
export function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [email, setEmail] = useState('');
  const [joining, setJoining] = useState(false);
  const [subscribed, setSubscribed] = useState(false);

  const loadCatalog = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setProducts(await listProducts());
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to load jewellery.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCatalog();
  }, [loadCatalog]);

  const sections = useMemo(() => {
    const grouped = CATEGORY_SHOWCASE.map((cat) => {
      const keys = categoryKeys(cat.name, cat.to);
      return {
        name: cat.name as string,
        to: cat.to as string,
        items: products
          .filter((p) => keys.includes(categoryOf(p)))
          .slice(0, PRODUCTS_PER_CATEGORY),
      };
    }).filter((section) => section.items.length > 0);

    // Keep the page filled if no product matches a category
    if (grouped.length === 0 && products.length > 0) {
      return [{ name: 'Our Collection', to: '/shop', items: products.slice(0, PRODUCTS_PER_CATEGORY) }];
    }
    return grouped;
  }, [products]);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    setJoining(true);
    try {
      const res = await subscribeNewsletter(email.trim());
      toast.success(res.message || 'Welcome to Mahek Jewellery.');
      setSubscribed(true);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Subscription could not be completed.'));
    } finally {
      setJoining(false);
    }
  };

  return (
    <div className="bg-[#EFEFEF]">
      <HeroSlider />

      {loading ? (
        <div className="max-w-[1760px] mx-auto px-4 lg:px-16 py-16">
          <ProductGridSkeleton count={3} />
        </div>
      ) : error ? (
        <div className="max-w-3xl mx-auto px-4 py-16">
          <StateBanner
            variant="error"
            title="Store Catalog Unavailable"
            message={error}
            onRetry={() => void loadCatalog()}
          />
        </div>
      ) : sections.length === 0 ? (
        <div className="max-w-3xl mx-auto px-4 py-16">
          <StateBanner title="New Pieces Arriving Shortly" message="Please check back soon." />
        </div>
      ) : (
        sections.map((section) => (
          <section key={section.name} className="max-w-[1760px] mx-auto px-3 sm:px-8 lg:px-16 py-10 lg:py-16">
            <h2 className="text-center text-3xl lg:text-[40px] font-semibold text-[#1F1F1F] mb-8 lg:mb-14">
              {section.name}
            </h2>
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-x-3 gap-y-8 sm:gap-x-8 lg:gap-x-[72px]">
              {section.items.map((product) => (
                <ProductCard key={product._id} product={product} onQuickView={setQuickViewProduct} />
              ))}
            </div>
            <div className="text-center mt-10 lg:mt-14">
              <Link
                to={section.to}
                className="inline-block bg-[#1D1D1D] text-[#D4B26A] px-11 py-5 text-base lg:text-lg font-medium hover:bg-black transition-colors"
              >
                VIEW ALL
              </Link>
            </div>
          </section>
        ))
      )}

      <section className="bg-white px-4 py-14 text-center">
        <h2 className="text-2xl sm:text-3xl font-semibold text-[#1F1F1F] mb-6">
          Get new designs in your inbox
        </h2>
        {subscribed ? (
          <p className="inline-flex items-center gap-2 text-[#1F1F1F]">
            <CheckCircle2 className="w-5 h-5" /> You are subscribed.
          </p>
        ) : (
          <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
            <input
              type="email"
              required
              aria-label="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              className="flex-1 border border-neutral-300 px-4 py-3 text-sm focus:outline-none focus:border-black"
            />
            <button
              type="submit"
              disabled={joining}
              className="bg-[#1D1D1D] text-[#D4B26A] px-7 py-3 text-sm font-medium disabled:opacity-60 cursor-pointer"
            >
              {joining ? 'Joining...' : 'SUBSCRIBE'}
            </button>
          </form>
        )}
      </section>

      {WHATSAPP_NUMBER && (
        <a
          href={`https://wa.me/${WHATSAPP_NUMBER}`}
          target="_blank"
          rel="noreferrer"
          aria-label="Chat on WhatsApp"
          className="fixed bottom-5 right-5 z-40 w-14 h-14 lg:w-[72px] lg:h-[72px] rounded-full bg-[#25D366] flex items-center justify-center shadow-lg"
        >
          <svg viewBox="0 0 24 24" className="w-8 h-8 fill-none stroke-white stroke-[1.8]" aria-hidden="true">
            <path d="M3 21l1.6-4.6A9 9 0 1 1 8 19.6L3 21z" />
            <path d="M9 8c-1 3 3.500 8 7 7l.5-1.800-2.500-1-1 1c-1.500-.5-2.500-1.800-3-3l1-1-1-2.200z" />
          </svg>
        </a>
      )}

      <QuickViewModal product={quickViewProduct} onClose={() => setQuickViewProduct(null)} />
    </div>
  );
}
