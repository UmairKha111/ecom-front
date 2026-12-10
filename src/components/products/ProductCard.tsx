
import { Bookmark, Eye, ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useWishlist } from '../../context/WishlistContext';
import type { Product } from '../../types/product';
import { formatINR } from '../../utils/format';
import { SafeImage } from '../common/SafeImage';

interface ProductCardProps {
  product: Product;
  onQuickView?: (product: Product) => void;
}

export function ProductCard({ product, onQuickView }: ProductCardProps) {
  const { isSaved, toggleSaved } = useWishlist();
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const images = (product.image || []).filter(Boolean).slice(0, 3);
  const totalImages = images.length;
  const currentImage = images[activeImageIndex] || '';

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const nowSaved = toggleSaved(product._id);

    toast.success(
      nowSaved
        ? 'Saved to your local shortlist on this device'
        : 'Removed from your local shortlist'
    );
  };

  const handleQuickView = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onQuickView?.(product);
  };

  const showPreviousImage = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    setActiveImageIndex((current) =>
      current === 0 ? totalImages - 1 : current - 1
    );
  };

  const showNextImage = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    setActiveImageIndex((current) =>
      current === totalImages - 1 ? 0 : current + 1
    );
  };

  const saved = isSaved(product._id);

  return (
    <article className="group flex flex-col">
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#EDF1F7] mb-3 sm:mb-4 transition-transform duration-200 group-hover:-translate-y-0.5">
        <Link to={`/product/${product._id}`} className="block w-full h-full">
          <SafeImage
            src={currentImage}
            alt={`${product.name} — view ${activeImageIndex + 1}`}
            fallbackTitle={product.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        </Link>

        {/* Image Navigation */}
        {totalImages > 1 && (
          <>
            <button
              type="button"
              onClick={showPreviousImage}
              aria-label="Previous product image"
              className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center bg-[#F7F9FC]/90 text-[#1A3763] border border-[#B8C7DC]/60 hover:bg-[#1A3763] hover:text-white transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={showNextImage}
              aria-label="Next product image"
              className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center bg-[#F7F9FC]/90 text-[#1A3763] border border-[#B8C7DC]/60 hover:bg-[#1A3763] hover:text-white transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            {/* Image Indicators */}
            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex items-center gap-1.5">
              {images.map((_, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setActiveImageIndex(index);
                  }}
                  aria-label={`Show image ${index + 1}`}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    activeImageIndex === index
                      ? 'w-5 bg-[#1A3763]'
                      : 'w-1.5 bg-white/90'
                  }`}
                />
              ))}
            </div>
          </>
        )}

        {/* Wishlist and Quick View */}
        <div className="absolute top-2 right-2 sm:top-3 sm:right-3 flex flex-col gap-1.5 sm:gap-2 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-200">
          <button
            type="button"
            onClick={handleToggleWishlist}
            aria-label={
              saved
                ? `Remove ${product.name} from saved pieces`
                : `Save ${product.name} locally`
            }
            title="Saved locally on this device"
            className="w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center bg-[#F7F9FC]/95 border border-[#B8C7DC]/60 text-[#1A3763] hover:bg-[#1A3763] hover:text-[#F7F9FC] transition-colors cursor-pointer"
          >
            <Bookmark
              className={`w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[1.5] ${
                saved ? 'fill-current' : ''
              }`}
            />
          </button>

          {onQuickView && (
            <button
              type="button"
              onClick={handleQuickView}
              aria-label={`Quick view ${product.name}`}
              className="w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center bg-[#F7F9FC]/95 border border-[#B8C7DC]/60 text-[#1A3763] hover:bg-[#1A3763] hover:text-[#F7F9FC] transition-colors cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[1.5]" />
            </button>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between gap-1.5 text-[11px] sm:text-xs text-[#5A6B84] mb-1">
        <span className="truncate">
          {product.category}
          {product.subCategory ? ` · ${product.subCategory}` : ''}
        </span>

        {product.bestseller && (
          <span className="text-[10px] sm:text-[11px] uppercase tracking-[0.1em] sm:tracking-[0.12em] text-[#1A3763] font-medium shrink-0">
            Best
            <span className="hidden sm:inline">seller</span>
          </span>
        )}
      </div>

      <Link
        to={`/product/${product._id}`}
        className="font-serif text-base sm:text-lg leading-snug text-[#1A3763] hover:text-[#5A6B84] transition-colors line-clamp-1 mb-1"
      >
        {product.name}
      </Link>

      <div className="flex items-center justify-between mt-auto pt-1">
        <span className="text-xs sm:text-sm font-medium text-[#1A3763] tabular-nums">
          {formatINR(product.price)}
        </span>

        <Link
          to={`/product/${product._id}`}
          className="hidden sm:inline-block text-xs tracking-wider uppercase text-[#5A6B84] hover:text-[#1A3763] border-b border-transparent hover:border-[#B8C7DC] transition-colors whitespace-nowrap"
        >
          View Piece
        </Link>
      </div>
    </article>
  );
}
