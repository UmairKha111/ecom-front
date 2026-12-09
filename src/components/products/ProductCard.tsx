import { Bookmark, Eye } from 'lucide-react';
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
  const saved = isSaved(product._id);
  const primaryImage = product.image?.[0];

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

  return (
    <article className="group flex flex-col">
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#EDF1F7] mb-3 sm:mb-4 transition-transform duration-200 group-hover:-translate-y-0.5">
        <Link to={`/product/${product._id}`} className="block w-full h-full">
          <SafeImage
            src={primaryImage}
            alt={product.name}
            fallbackTitle={product.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        </Link>

        <div className="absolute top-2 right-2 sm:top-3 sm:right-3 flex flex-col gap-1.5 sm:gap-2 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-200">
          <button
            type="button"
            onClick={handleToggleWishlist}
            aria-label={saved ? `Remove ${product.name} from saved pieces` : `Save ${product.name} locally`}
            title="Saved locally on this device"
            className="w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center bg-[#F7F9FC]/95 border border-[#B8C7DC]/60 text-[#1A3763] hover:bg-[#1A3763] hover:text-[#F7F9FC] transition-colors cursor-pointer"
          >
            <Bookmark className={`w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[1.5] ${saved ? 'fill-current' : ''}`} />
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
