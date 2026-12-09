import { Bookmark, ChevronRight, Minus, Plus, ShieldCheck, Sparkles } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { getProductById, listProducts } from '../../api/product.api';
import { SafeImage } from '../../components/common/SafeImage';
import { StateBanner } from '../../components/common/StateBanner';
import { ProductCard } from '../../components/products/ProductCard';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import type { Product } from '../../types/product';
import { extractErrorMessage, formatINR, formatVariantLabel } from '../../utils/format';

export function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { addItem, setIsDrawerOpen } = useCart();
  const { isSaved, toggleSaved } = useWishlist();

  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState('Default');
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);

  const loadProduct = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    setActiveImageIndex(0);
    setQuantity(1);
    try {
      const item = await getProductById(id);
      setProduct(item);
      setSelectedVariant(item.sizes?.[0] || 'Default');

      try {
        const all = await listProducts();
        const sameCategory = all.filter(
          (p) => p._id !== item._id && p.category === item.category
        );
        const fallback = all.filter((p) => p._id !== item._id);
        setRelated((sameCategory.length > 0 ? sameCategory : fallback).slice(0, 3));
      } catch {
        setRelated([]);
      }
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to load product details.'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void loadProduct();
  }, [loadProduct]);

  const variants = useMemo(() => {
    if (!product?.sizes || product.sizes.length === 0) return ['Default'];
    return product.sizes;
  }, [product]);

  const handleAddToCart = async () => {
    if (!product) return;
    setAdding(true);
    try {
      await addItem(product._id, selectedVariant, quantity);
      toast.success(`${product.name} added to your shopping bag`);
      setIsDrawerOpen(true);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not add piece to your bag.'));
    } finally {
      setAdding(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 animate-pulse">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-7 aspect-[4/5] bg-[#E1E7F0]" />
          <div className="lg:col-span-5 space-y-5 pt-4">
            <div className="h-4 w-32 bg-[#E1E7F0]" />
            <div className="h-10 w-3/4 bg-[#E1E7F0]" />
            <div className="h-6 w-24 bg-[#E1E7F0]" />
            <div className="h-28 w-full bg-[#E1E7F0]" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <StateBanner
          variant="error"
          title="Piece Unavailable"
          message={error || 'This jewellery piece could not be found.'}
          onRetry={() => void loadProduct()}
          action={
            <Link
              to="/shop"
              className="px-6 py-2.5 border border-[#1A3763] text-xs uppercase tracking-wider text-[#1A3763]"
            >
              Return to Shop
            </Link>
          }
        />
      </div>
    );
  }

  const images = product.image?.length ? product.image : [''];
  const saved = isSaved(product._id);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 lg:py-16">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 sm:gap-2 text-xs text-[#5A6B84] mb-5 sm:mb-8 overflow-x-auto no-scrollbar whitespace-nowrap">
        <Link to="/" className="hover:text-[#1A3763] transition-colors shrink-0">
          Home
        </Link>
        <ChevronRight className="w-3.5 h-3.5 shrink-0" />
        <Link
          to={`/shop?category=${encodeURIComponent(product.category)}`}
          className="hover:text-[#1A3763] transition-colors shrink-0"
        >
          {product.category}
        </Link>
        <ChevronRight className="w-3.5 h-3.5 shrink-0" />
        <span className="text-[#1A3763] truncate">{product.name}</span>
      </nav>

      {/* Main Product Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 sm:gap-10 lg:gap-16 items-start">
        {/* Left: Gallery */}
        <div className="lg:col-span-7 space-y-3 sm:space-y-4">
          <div className="aspect-[4/5] bg-[#EDF1F7] overflow-hidden border border-[#E1E7F0]">
            <SafeImage
              src={images[activeImageIndex]}
              alt={`${product.name} — view ${activeImageIndex + 1}`}
              fallbackTitle={product.name}
              className="w-full h-full object-cover"
            />
          </div>

          {images.length > 1 && (
            <div className="grid grid-cols-4 gap-2 sm:gap-3">
              {images.map((imgUrl, idx) => (
                <button
                  key={`${imgUrl}-${idx}`}
                  type="button"
                  onClick={() => setActiveImageIndex(idx)}
                  aria-label={`View image ${idx + 1} of ${product.name}`}
                  className={`aspect-square bg-[#EDF1F7] overflow-hidden border transition-colors cursor-pointer ${
                    idx === activeImageIndex
                      ? 'border-[#1A3763]'
                      : 'border-[#E1E7F0] hover:border-[#B8C7DC]'
                  }`}
                >
                  <SafeImage
                    src={imgUrl}
                    alt={`${product.name} thumbnail ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Contiguous Purchase Module */}
        <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-6">
          <div className="pb-6 border-b border-[#E1E7F0]">
            <div className="flex items-center gap-2 text-xs text-[#5A6B84] mb-2">
              <span>{product.category}</span>
              {product.subCategory && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{product.subCategory}</span>
                </>
              )}
              {product.bestseller && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="uppercase tracking-[0.12em] text-[#1A3763] font-medium">
                    Bestseller
                  </span>
                </>
              )}
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl text-[#1A3763] leading-tight mb-3 text-balance">
              {product.name}
            </h1>

            <p className="text-2xl font-medium text-[#1A3763] tabular-nums">
              {formatINR(product.price)}
            </p>
            <p className="text-xs text-[#5A6B84] mt-1">Inclusive of curated gift packaging</p>
          </div>

          <div>
            <p className="text-sm text-[#1A3763]/85 leading-relaxed whitespace-pre-line">
              {product.description}
            </p>
          </div>

          {/* Jewellery Variant Selector */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-xs uppercase tracking-[0.14em] text-[#5A6B84]">
                Select Variant
              </span>
              <span className="text-xs text-[#1A3763]">
                {formatVariantLabel(selectedVariant)}
              </span>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {variants.map((variant) => {
                const active = selectedVariant === variant;
                return (
                  <button
                    key={variant}
                    type="button"
                    onClick={() => setSelectedVariant(variant)}
                    className={`px-4 py-2.5 text-xs border transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#1A3763] text-[#F7F9FC] border-[#1A3763]'
                        : 'bg-white text-[#1A3763] border-[#B8C7DC]/80 hover:border-[#1A3763]'
                    }`}
                  >
                    {formatVariantLabel(variant)}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quantity & Actions */}
          <div className="space-y-3 pt-2">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="inline-flex items-center justify-between sm:justify-start border border-[#B8C7DC] bg-white h-12">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="w-12 h-full flex items-center justify-center text-[#1A3763] hover:bg-[#E1E7F0]/50 cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-12 sm:w-10 text-center text-sm tabular-nums text-[#1A3763]">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label="Increase quantity"
                  className="w-12 h-full flex items-center justify-center text-[#1A3763] hover:bg-[#E1E7F0]/50 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAddToCart}
                disabled={adding}
                className="flex-1 min-h-[48px] h-12 px-6 bg-[#1A3763] text-[#F7F9FC] text-xs uppercase tracking-[0.16em] hover:bg-[#1A3763]/90 transition-colors disabled:opacity-60 cursor-pointer whitespace-nowrap"
              >
                {adding ? 'Adding...' : 'Add to Shopping Bag'}
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                const nowSaved = toggleSaved(product._id);
                toast.success(
                  nowSaved
                    ? 'Saved to your local shortlist on this device'
                    : 'Removed from your local shortlist'
                );
              }}
              className="w-full h-11 px-4 border border-[#B8C7DC] bg-white text-xs uppercase tracking-[0.14em] text-[#1A3763] hover:border-[#1A3763] transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <Bookmark className={`w-3.5 h-3.5 ${saved ? 'fill-current' : ''}`} />
              <span>{saved ? 'Saved Locally on Device' : 'Save to Local Shortlist'}</span>
            </button>
          </div>

          {/* Craft & Care Notes */}
          <div className="pt-6 border-t border-[#E1E7F0] space-y-3 text-xs text-[#5A6B84]">
            <div className="flex items-start gap-2.5">
              <Sparkles className="w-4 h-4 text-[#1A3763] shrink-0 mt-0.5 stroke-[1.5]" />
              <p>
                Store in your complimentary Mahek pouch away from moisture, perfume, and direct
                sunlight to preserve the champagne-gold plating.
              </p>
            </div>
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-[#1A3763] shrink-0 mt-0.5 stroke-[1.5]" />
              <p>
                Pan India shipping from Surat, Gujarat · Cash on Delivery and verified Razorpay
                checkout available.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-14 sm:mt-24 pt-10 sm:pt-16 border-t border-[#E1E7F0]">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7 sm:mb-10">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-[#5A6B84] mb-1.5 sm:mb-2">
                Pair With
              </p>
              <h2 className="font-serif text-3xl text-[#1A3763]">Related Pieces</h2>
            </div>
            <Link
              to={`/shop?category=${encodeURIComponent(product.category)}`}
              className="text-xs uppercase tracking-[0.14em] text-[#1A3763] border-b border-[#B8C7DC] pb-1 self-start sm:self-auto whitespace-nowrap"
            >
              More in {product.category}
            </Link>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-3 gap-x-3.5 gap-y-7 sm:gap-8">
            {related.map((item) => (
              <ProductCard key={item._id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
