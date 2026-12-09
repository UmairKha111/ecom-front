import { Bookmark, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { StateBanner } from '../../components/common/StateBanner';
import { ProductCard } from '../../components/products/ProductCard';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';

export function WishlistPage() {
  const { savedIds, clearSaved } = useWishlist();
  const { productsById } = useCart();

  const savedProducts = savedIds
    .map((id) => productsById[id])
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <div>
      <div className="bg-[#1A3763] text-white border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-9 sm:py-12 lg:py-14 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[#B8C7DC] mb-1.5 sm:mb-2">
              Frontend Shortlist · Saved Locally on This Browser
            </p>
            <h1 className="font-serif text-3xl sm:text-5xl text-white">Saved Pieces</h1>
          </div>

          {savedIds.length > 0 && (
            <button
              type="button"
              onClick={clearSaved}
              className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-[#D6E0EE] hover:text-white cursor-pointer self-start sm:self-auto"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear Local List
            </button>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-16">

      {savedProducts.length === 0 ? (
        <StateBanner
          title="No Saved Pieces Yet"
          message="Bookmark any jewellery piece while browsing to keep a private shortlist on this device."
          action={
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#1A3763] text-[#F7F9FC] text-xs uppercase tracking-[0.14em]"
            >
              <Bookmark className="w-3.5 h-3.5" />
              Explore Collection
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-x-3.5 gap-y-7 sm:gap-8">
          {savedProducts.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
      </div>
    </div>
  );
}
