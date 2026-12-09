import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { SafeImage } from '../../components/common/SafeImage';
import { StateBanner } from '../../components/common/StateBanner';
import { DELIVERY_CHARGE } from '../../config/site';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { extractErrorMessage, formatINR, formatVariantLabel } from '../../utils/format';

export function CartPage() {
  const {
    hydratedItems,
    totalCount,
    subtotal,
    isLoading,
    isSyncing,
    updateQuantity,
    removeItem,
  } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleQty = async (itemId: string, size: string, nextQty: number) => {
    try {
      await updateQuantity(itemId, size, nextQty);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Unable to update item quantity.'));
    }
  };

  const handleRemove = async (itemId: string, size: string) => {
    try {
      await removeItem(itemId, size);
      toast.success('Piece removed from bag');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Unable to remove piece.'));
    }
  };

  const handleCheckout = () => {
    if (!isAuthenticated) {
      navigate('/login?redirect=/checkout');
      return;
    }
    navigate('/checkout');
  };

  return (
    <div>
      <div className="bg-[#1A3763] text-white border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-9 sm:py-12 lg:py-14 flex flex-col sm:flex-row sm:items-end justify-between gap-2 sm:gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[#B8C7DC] mb-1.5 sm:mb-2">
              Your Selection
            </p>
            <h1 className="font-serif text-3xl sm:text-5xl text-white">Shopping Bag</h1>
          </div>
          <p className="text-xs sm:text-sm text-[#D6E0EE] tabular-nums">
            {totalCount} {totalCount === 1 ? 'piece' : 'pieces'}
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-16">

      {!isAuthenticated && totalCount > 0 && (
        <div className="mb-8 p-4 bg-white border border-[#B8C7DC] text-sm text-[#1A3763] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p>
            Your bag is saved locally on this browser. Sign in to sync your selection and
            proceed to checkout.
          </p>
          <Link
            to="/login?redirect=/cart"
            className="text-xs uppercase tracking-wider underline underline-offset-4 whitespace-nowrap shrink-0"
          >
            Sign In Now
          </Link>
        </div>
      )}

      {isLoading ? (
        <div className="py-12 text-center text-sm text-[#5A6B84]">Loading your shopping bag...</div>
      ) : hydratedItems.length === 0 ? (
        <StateBanner
          title="Your Shopping Bag is Empty"
          message="Discover handcrafted earrings, Kundan necklaces, statement rings, and heirloom sets."
          action={
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#1A3763] text-[#F7F9FC] text-xs uppercase tracking-[0.16em]"
            >
              <ShoppingBag className="w-4 h-4" />
              Continue Shopping
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
          {/* Cart Items Table/List */}
          <div className="lg:col-span-8 divide-y divide-[#E1E7F0] border-t border-b border-[#E1E7F0]">
            {hydratedItems.map((line) => (
              <div
                key={`${line.itemId}-${line.size}`}
                className="py-5 sm:py-6 flex flex-col sm:flex-row gap-4 sm:gap-5 sm:items-center justify-between"
              >
                <div className="flex gap-4 sm:gap-5 items-center min-w-0">
                  <Link
                    to={`/product/${line.itemId}`}
                    className="w-20 h-24 sm:w-24 sm:h-28 bg-[#EDF1F7] shrink-0 overflow-hidden border border-[#E1E7F0]"
                  >
                    <SafeImage
                      src={line.product?.image?.[0]}
                      alt={line.product?.name || 'Jewellery piece'}
                      fallbackTitle={line.product?.name}
                      className="w-full h-full object-cover"
                    />
                  </Link>
                  <div className="min-w-0">
                    <Link
                      to={`/product/${line.itemId}`}
                      className="font-serif text-lg sm:text-xl text-[#1A3763] hover:text-[#5A6B84] transition-colors block truncate"
                    >
                      {line.product?.name || 'Mahek Jewellery Piece'}
                    </Link>
                    <p className="text-xs text-[#5A6B84] mt-1">
                      Variant: {formatVariantLabel(line.size)}
                    </p>
                    <p className="text-xs sm:text-sm text-[#1A3763] tabular-nums mt-1.5 sm:mt-2">
                      {line.product ? `${formatINR(line.product.price)} each` : 'Price unavailable'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4 sm:gap-6">
                  <div className="inline-flex items-center border border-[#B8C7DC] bg-white">
                    <button
                      type="button"
                      onClick={() => void handleQty(line.itemId, line.size, line.quantity - 1)}
                      disabled={isSyncing}
                      aria-label="Decrease quantity"
                      className="w-10 h-10 sm:w-9 sm:h-9 flex items-center justify-center text-[#1A3763] hover:bg-[#E1E7F0]/60 cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-10 text-center text-sm tabular-nums text-[#1A3763]">
                      {line.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => void handleQty(line.itemId, line.size, line.quantity + 1)}
                      disabled={isSyncing}
                      aria-label="Increase quantity"
                      className="w-10 h-10 sm:w-9 sm:h-9 flex items-center justify-center text-[#1A3763] hover:bg-[#E1E7F0]/60 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <span className="text-sm sm:text-base font-medium text-[#1A3763] tabular-nums min-w-[76px] sm:min-w-[90px] text-right">
                    {line.product ? formatINR(line.lineTotal) : '—'}
                  </span>

                  <button
                    type="button"
                    onClick={() => void handleRemove(line.itemId, line.size)}
                    disabled={isSyncing}
                    aria-label={`Remove ${line.product?.name || 'item'}`}
                    className="w-9 h-9 flex items-center justify-center text-[#5A6B84] hover:text-[#8B3A3A] transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Summary Panel */}
          <aside className="lg:col-span-4 bg-white border border-[#E1E7F0] p-5 sm:p-7 space-y-5">
            <h2 className="font-serif text-2xl text-[#1A3763] pb-3 border-b border-[#E1E7F0]">
              Order Summary
            </h2>

            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-[#5A6B84]">Subtotal</span>
                <span className="text-[#1A3763] tabular-nums">{formatINR(subtotal)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#5A6B84]">Delivery Fee</span>
                <span className="text-[#1A3763] tabular-nums">
                  {DELIVERY_CHARGE === 0 ? 'Complimentary' : formatINR(DELIVERY_CHARGE)}
                </span>
              </div>
              <div className="pt-3 border-t border-[#E1E7F0] flex items-center justify-between font-medium text-base">
                <span className="text-[#1A3763]">Estimated Total</span>
                <span className="text-[#1A3763] tabular-nums">
                  {formatINR(subtotal + DELIVERY_CHARGE)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCheckout}
              className="w-full py-3.5 px-6 bg-[#1A3763] text-[#F7F9FC] text-xs uppercase tracking-[0.16em] hover:bg-[#1A3763]/90 transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>{isAuthenticated ? 'Proceed to Checkout' : 'Sign In to Checkout'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <Link
              to="/shop"
              className="block w-full py-3 text-center border border-[#B8C7DC] text-xs uppercase tracking-[0.14em] text-[#1A3763] hover:border-[#1A3763] transition-colors"
            >
              Continue Shopping
            </Link>
          </aside>
        </div>
      )}
      </div>
    </div>
  );
}
