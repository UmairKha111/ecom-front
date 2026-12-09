import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { extractErrorMessage, formatINR, formatVariantLabel } from '../../utils/format';
import { SafeImage } from '../common/SafeImage';

export function CartDrawer() {
  const {
    hydratedItems,
    totalCount,
    subtotal,
    isDrawerOpen,
    setIsDrawerOpen,
    updateQuantity,
    removeItem,
    isSyncing,
  } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isDrawerOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsDrawerOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isDrawerOpen, setIsDrawerOpen]);

  if (!isDrawerOpen) return null;

  const handleCheckout = () => {
    setIsDrawerOpen(false);
    if (!isAuthenticated) {
      navigate('/login?redirect=/checkout');
      return;
    }
    navigate('/checkout');
  };

  const handleQuantityChange = async (itemId: string, size: string, nextQty: number) => {
    try {
      await updateQuantity(itemId, size, nextQty);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not update bag'));
    }
  };

  const handleRemove = async (itemId: string, size: string) => {
    try {
      await removeItem(itemId, size);
      toast.success('Piece removed from bag');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not remove item'));
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#1A3763]/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
      onClick={() => setIsDrawerOpen(false)}
    >
      <aside
        className="w-full max-w-md bg-[#F7F9FC] h-full flex flex-col border-l border-[#B8C7DC]/50"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-4 sm:px-6 py-4 sm:py-5 border-b border-[#E1E7F0] flex items-center justify-between">
          <div>
            <h2 className="font-serif text-2xl text-[#1A3763]">Shopping Bag</h2>
            <p className="text-xs text-[#5A6B84] tabular-nums">
              {totalCount} {totalCount === 1 ? 'piece' : 'pieces'}
              {!isAuthenticated && totalCount > 0 ? ' · Saved locally until sign-in' : ''}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsDrawerOpen(false)}
            aria-label="Close shopping bag"
            className="w-10 h-10 flex items-center justify-center text-[#5A6B84] hover:text-[#1A3763] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 sm:py-5 space-y-5">
          {hydratedItems.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <ShoppingBag className="w-8 h-8 stroke-[1.25] text-[#5A6B84] mb-4" />
              <p className="font-serif text-2xl text-[#1A3763] mb-2">Your bag is empty</p>
              <p className="text-sm text-[#5A6B84] mb-6 max-w-xs">
                Explore handcrafted earrings, Kundan chokers, rings, and heirloom sets.
              </p>
              <Link
                to="/shop"
                onClick={() => setIsDrawerOpen(false)}
                className="px-6 py-3 bg-[#1A3763] text-[#F7F9FC] text-xs uppercase tracking-[0.14em]"
              >
                Explore Collection
              </Link>
            </div>
          ) : (
            hydratedItems.map((line) => (
              <div
                key={`${line.itemId}-${line.size}`}
                className="flex gap-3.5 sm:gap-4 pb-5 border-b border-[#E1E7F0]"
              >
                <Link
                  to={`/product/${line.itemId}`}
                  onClick={() => setIsDrawerOpen(false)}
                  className="w-20 h-24 bg-[#EDF1F7] shrink-0 overflow-hidden"
                >
                  <SafeImage
                    src={line.product?.image?.[0]}
                    alt={line.product?.name || 'Jewellery piece'}
                    fallbackTitle={line.product?.name}
                    className="w-full h-full object-cover"
                  />
                </Link>
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        to={`/product/${line.itemId}`}
                        onClick={() => setIsDrawerOpen(false)}
                        className="font-serif text-base sm:text-lg text-[#1A3763] leading-snug hover:text-[#5A6B84] truncate"
                      >
                        {line.product?.name || 'Mahek Piece'}
                      </Link>
                      <button
                        type="button"
                        onClick={() => void handleRemove(line.itemId, line.size)}
                        disabled={isSyncing}
                        aria-label={`Remove ${line.product?.name || 'piece'}`}
                        className="text-[#5A6B84] hover:text-[#8B3A3A] p-1.5 -mr-1.5 cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
                      </button>
                    </div>
                    <p className="text-xs text-[#5A6B84] mt-0.5">
                      Variant: {formatVariantLabel(line.size)}
                    </p>
                  </div>

                  <div className="flex items-center justify-between mt-3">
                    <div className="inline-flex items-center border border-[#B8C7DC]/70 bg-white">
                      <button
                        type="button"
                        onClick={() =>
                          void handleQuantityChange(line.itemId, line.size, line.quantity - 1)
                        }
                        disabled={isSyncing}
                        aria-label="Decrease quantity"
                        className="w-8 h-8 flex items-center justify-center text-[#1A3763] hover:bg-[#E1E7F0]/60 cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-8 text-center text-xs tabular-nums text-[#1A3763]">
                        {line.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          void handleQuantityChange(line.itemId, line.size, line.quantity + 1)
                        }
                        disabled={isSyncing}
                        aria-label="Increase quantity"
                        className="w-8 h-8 flex items-center justify-center text-[#1A3763] hover:bg-[#E1E7F0]/60 cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <span className="text-sm font-medium text-[#1A3763] tabular-nums">
                      {line.product ? formatINR(line.lineTotal) : '—'}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {hydratedItems.length > 0 && (
          <div className="px-4 sm:px-6 py-4 sm:py-5 border-t border-[#E1E7F0] bg-white/80 space-y-3.5">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#5A6B84]">Subtotal</span>
              <span className="font-medium text-[#1A3763] text-base tabular-nums">
                {formatINR(subtotal)}
              </span>
            </div>
            <p className="text-xs text-[#5A6B84]">
              Shipping calculated at checkout based on store delivery terms.
            </p>
            <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
              <Link
                to="/cart"
                onClick={() => setIsDrawerOpen(false)}
                className="py-3 px-3 sm:px-4 text-center border border-[#1A3763]/30 text-[11px] sm:text-xs uppercase tracking-[0.1em] sm:tracking-[0.12em] text-[#1A3763] hover:border-[#1A3763] transition-colors flex items-center justify-center whitespace-nowrap"
              >
                View Bag
              </Link>
              <button
                type="button"
                onClick={handleCheckout}
                className="py-3 px-3 sm:px-4 bg-[#1A3763] text-[#F7F9FC] text-[11px] sm:text-xs uppercase tracking-[0.1em] sm:tracking-[0.12em] hover:bg-[#1A3763]/90 transition-colors cursor-pointer whitespace-nowrap"
              >
                {isAuthenticated ? 'Checkout' : 'Sign In'}
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
