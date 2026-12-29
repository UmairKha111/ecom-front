
import { CheckCircle2 } from 'lucide-react';
import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

import { subscribeNewsletter } from '../../api/newsletter.api';
import { listProducts } from '../../api/product.api';
import { ProductGridSkeleton } from '../../components/common/LoadingSkeleton';
import { StateBanner } from '../../components/common/StateBanner';
import { ProductCard } from '../../components/products/ProductCard';
import { QuickViewModal } from '../../components/products/QuickViewModal';
import { CATEGORY_SHOWCASE } from '../../config/site';
import type { Product } from '../../types/product';
import { extractErrorMessage } from '../../utils/format';
import { HeroSlider } from './HeroSlider';
import WhatsAppButton from '../../components/common/WhatsAppButton';

/* ---------- Editable Settings ---------- */
const PRODUCTS_PER_CATEGORY = 6;

/* ---------- Helpers ---------- */
const normalise = (value = '') =>
  value.toLowerCase().replace(/[^a-z0-9]/g, '').replace(/s$/, '');

const categoryOf = (product: Product) => {
  const raw = (
    product as unknown as {
      category?: string | { name?: string; slug?: string };
    }
  ).category;

  return normalise(
    typeof raw === 'string' ? raw : raw?.name ?? raw?.slug
  );
};

const categoryKeys = (name: string, to: string) => {
  const param = new URLSearchParams(
    to.split('?')[1] ?? ''
  ).get('category');

  return [
    normalise(name),
    normalise(param ?? ''),
  ].filter(Boolean);
};

/* ---------- Home Page ---------- */
export function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [quickViewProduct, setQuickViewProduct] =
    useState<Product | null>(null);

  const [email, setEmail] = useState('');
  const [joining, setJoining] = useState(false);
  const [subscribed, setSubscribed] = useState(false);

  /* ---------- Load Products ---------- */
  const loadCatalog = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      setProducts(await listProducts());
    } catch (err) {
      setError(
        extractErrorMessage(
          err,
          'Unable to load jewellery.'
        )
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCatalog();
  }, [loadCatalog]);

  /* ---------- Category Sections ---------- */
  const sections = useMemo(() => {
    const grouped = CATEGORY_SHOWCASE.map((cat) => {
      const keys = categoryKeys(
        cat.name,
        cat.to
      );

      return {
        name: cat.name as string,
        to: cat.to as string,
        items: products
          .filter((product) =>
            keys.includes(categoryOf(product))
          )
          .slice(0, PRODUCTS_PER_CATEGORY),
      };
    }).filter(
      (section) => section.items.length > 0
    );

    if (grouped.length === 0 && products.length > 0) {
      return [
        {
          name: 'Our Collection',
          to: '/shop',
          items: products.slice(
            0,
            PRODUCTS_PER_CATEGORY
          ),
        },
      ];
    }

    return grouped;
  }, [products]);

  /* ---------- Newsletter ---------- */
  const handleSubscribe = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    if (joining) return;

    setJoining(true);

    try {
      const res = await subscribeNewsletter(
        email.trim()
      );

      toast.success(
        res.message || 'Welcome to Mahek Jewellery.'
      );

      setSubscribed(true);
    } catch (err) {
      toast.error(
        extractErrorMessage(
          err,
          'Subscription could not be completed.'
        )
      );
    } finally {
      setJoining(false);
    }
  };

  return (
    <div className="w-full overflow-x-clip bg-[#EFEFEF]">

      {/* Hero Banner */}
      <HeroSlider />

      {/* Product Collections */}
      <div id="home-collections" className="scroll-mt-4">

        {loading ? (
          <div className="
            max-w-[1760px] mx-auto
            px-3 sm:px-6 lg:px-16
            pt-12 pb-16
          ">
            <ProductGridSkeleton count={3} />
          </div>
        ) : error ? (
          <div className="
            max-w-3xl mx-auto
            px-4 py-16
          ">
            <StateBanner
              variant="error"
              title="Store Catalog Unavailable"
              message={error}
              onRetry={() => void loadCatalog()}
            />
          </div>
        ) : sections.length === 0 ? (
          <div className="
            max-w-3xl mx-auto
            px-4 py-16
          ">
            <StateBanner
              title="New Pieces Arriving Shortly"
              message="Please check back soon."
            />
          </div>
        ) : (
          sections.map((section) => (
            <section
              key={section.name}
              className="
                w-full max-w-[1760px] mx-auto
                px-3 sm:px-8 lg:px-16
                pt-12 pb-10
                sm:py-14
                lg:py-16
              "
            >

              {/* Collection Heading */}
              <h2 className="
                text-center
                text-[26px] sm:text-3xl
                lg:text-[40px]
                font-semibold
                text-[#1F1F1F]
                mb-7 sm:mb-10 lg:mb-14
              ">
                {section.name}
              </h2>

              {/* Product Grid */}
              <div className="
                grid grid-cols-2
                lg:grid-cols-3
                gap-x-3
                gap-y-7
                sm:gap-x-8 sm:gap-y-10
                lg:gap-x-[72px] lg:gap-y-12
              ">
                {section.items.map((product) => (
                  <ProductCard
                    key={product._id}
                    product={product}
                    onQuickView={setQuickViewProduct}
                  />
                ))}
              </div>

              {/* View All */}
              <div className="
                text-center
                mt-9 sm:mt-12 lg:mt-14
              ">
                <Link
                  to={section.to}
                  className="
                    inline-block
                    bg-[#1D1D1D]
                    text-[#D4B26A]
                    px-9 sm:px-11
                    py-4 sm:py-5
                    text-sm sm:text-base lg:text-lg
                    font-medium
                    hover:bg-black
                    transition-colors
                  "
                >
                  VIEW ALL
                </Link>
              </div>

            </section>
          ))
        )}

      </div>

      {/* Newsletter */}
      <section className="
        bg-white
        px-4
        py-12 sm:py-14
        text-center
      ">

        <h2 className="
          text-2xl sm:text-3xl
          font-semibold
          text-[#1F1F1F]
          mb-6
        ">
          Get new designs in your inbox
        </h2>

        {subscribed ? (
          <p className="
            inline-flex items-center gap-2
            text-[#1F1F1F]
          ">
            <CheckCircle2 className="w-5 h-5" />
            You are subscribed.
          </p>
        ) : (
          <form
            onSubmit={handleSubscribe}
            className="
              flex flex-col sm:flex-row
              gap-3
              max-w-md
              mx-auto
            "
          >

            <input
              type="email"
              required
              aria-label="Email address"
              value={email}
              onChange={(e) =>
                setEmail(e.target.value)
              }
              placeholder="Enter your email address"
              className="
                w-full sm:flex-1
                min-w-0
                border border-neutral-300
                px-4 py-3
                text-sm
                focus:outline-none
                focus:border-black
              "
            />

            <button
              type="submit"
              disabled={joining}
              className="
                bg-[#1D1D1D]
                text-[#D4B26A]
                px-7 py-3
                text-sm font-medium
                disabled:opacity-60
                cursor-pointer
                transition-colors
              "
            >
              {joining ? 'Joining...' : 'SUBSCRIBE'}
            </button>

          </form>
        )}

      </section>

      {/* Floating WhatsApp Button */}
      <WhatsAppButton />

      {/* Quick View Modal */}
      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />

    </div>
  );
}
