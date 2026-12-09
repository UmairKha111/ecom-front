import { X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useCart } from '../../context/CartContext';
import type { Product } from '../../types/product';
import { formatINR, formatVariantLabel } from '../../utils/format';
import { SafeImage } from '../common/SafeImage';

interface QuickViewModalProps {
  product: Product | null;
  onClose: () => void;
}

export function QuickViewModal({ product, onClose }: QuickViewModalProps) {
  const { addItem, setIsDrawerOpen } = useCart();
  const variants = product?.sizes?.length ? product.sizes : ['Default'];
  const [selectedVariant, setSelectedVariant] = useState(variants[0]);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    if (product) {
      setSelectedVariant(product.sizes?.[0] || 'Default');
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const handleAdd = async () => {
    setAdding(true);
    try {
      await addItem(product._id, selectedVariant, 1);
      toast.success(`${product.name} added to your bag`);
      onClose();
      setIsDrawerOpen(true);
    } catch {
      toast.error('Could not add piece to your bag');
    } finally {
      setAdding(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#1A3763]/50 p-0 sm:p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={`Quick view ${product.name}`}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl max-h-[92dvh] overflow-y-auto bg-[#F7F9FC] border border-[#B8C7DC]/60 grid grid-cols-1 md:grid-cols-2"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close quick view"
          className="absolute top-3 right-3 z-10 w-10 h-10 flex items-center justify-center bg-[#F7F9FC]/95 border border-[#E1E7F0] text-[#1A3763] hover:bg-[#1A3763] hover:text-[#F7F9FC] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="aspect-[4/3] sm:aspect-[4/5] max-h-64 sm:max-h-80 md:max-h-none bg-[#EDF1F7]">
          <SafeImage
            src={product.image?.[0]}
            alt={product.name}
            fallbackTitle={product.name}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="p-5 sm:p-6 md:p-8 flex flex-col justify-between">
          <div>
            <p className="text-xs text-[#5A6B84] mb-1.5">
              {product.category}
              {product.subCategory ? ` · ${product.subCategory}` : ''}
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl text-[#1A3763] leading-tight mb-2 sm:mb-3 text-balance">
              {product.name}
            </h2>
            <p className="text-lg font-medium text-[#1A3763] tabular-nums mb-3 sm:mb-4">
              {formatINR(product.price)}
            </p>
            <p className="text-sm text-[#5A6B84] leading-relaxed mb-5 line-clamp-3 sm:line-clamp-4">
              {product.description}
            </p>

            <div className="mb-5 sm:mb-6">
              <span className="block text-xs uppercase tracking-[0.12em] text-[#5A6B84] mb-2">
                Variant
              </span>
              <div className="flex flex-wrap gap-2">
                {variants.map((variant) => {
                  const active = selectedVariant === variant;
                  return (
                    <button
                      key={variant}
                      type="button"
                      onClick={() => setSelectedVariant(variant)}
                      className={`px-3.5 py-2 text-xs border transition-colors cursor-pointer whitespace-nowrap min-h-[38px] ${
                        active
                          ? 'bg-[#1A3763] text-[#F7F9FC] border-[#1A3763]'
                          : 'bg-white text-[#1A3763] border-[#B8C7DC]/70 hover:border-[#1A3763]'
                      }`}
                    >
                      {formatVariantLabel(variant)}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2.5 pt-4 border-t border-[#E1E7F0]">
            <button
              type="button"
              onClick={handleAdd}
              disabled={adding}
              className="w-full py-3.5 px-6 bg-[#1A3763] text-[#F7F9FC] text-xs uppercase tracking-[0.14em] hover:bg-[#1A3763]/90 transition-colors disabled:opacity-60 cursor-pointer"
            >
              {adding ? 'Adding to Bag...' : 'Add to Shopping Bag'}
            </button>
            <Link
              to={`/product/${product._id}`}
              onClick={onClose}
              className="w-full py-3 px-6 text-center border border-[#1A3763]/30 text-xs uppercase tracking-[0.14em] text-[#1A3763] hover:border-[#1A3763] transition-colors"
            >
              View Full Details
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
