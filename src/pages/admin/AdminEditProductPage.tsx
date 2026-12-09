import { Info } from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { getProductById, updateProduct } from '../../api/product.api';
import { SafeImage } from '../../components/common/SafeImage';
import { StateBanner } from '../../components/common/StateBanner';
import { JEWELLERY_CATEGORIES } from '../../config/site';
import type { Product } from '../../types/product';
import { extractErrorMessage } from '../../utils/format';

export function AdminEditProductPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [subCategory, setSubCategory] = useState('');
  const [price, setPrice] = useState('');
  const [saving, setSaving] = useState(false);

  const loadProduct = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const data = await getProductById(id);
      setProduct(data);
      setName(data.name);
      setCategory(data.category);
      setSubCategory(data.subCategory || '');
      setPrice(String(data.price));
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to load product details.'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void loadProduct();
  }, [loadProduct]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;

    const numericPrice = Number(price);
    if (!name.trim() || !category.trim() || !Number.isFinite(numericPrice) || numericPrice <= 0) {
      toast.error('Please enter valid values for name, category, and price.');
      return;
    }

    setSaving(true);
    try {
      const res = await updateProduct(id, {
        name: name.trim(),
        category: category.trim(),
        subCategory: subCategory.trim(),
        price: numericPrice,
      });
      toast.success(res.message || 'Product details updated');
      navigate('/admin/products');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to update product.'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="p-8 bg-white border border-[#E1E7F0] text-sm text-[#5A6B84]">
        Loading piece details...
      </div>
    );
  }

  if (error || !product) {
    return (
      <StateBanner
        variant="error"
        title="Piece Not Found"
        message={error || 'Could not load this product.'}
        onRetry={() => void loadProduct()}
      />
    );
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div className="min-w-0">
          <h1 className="font-serif text-3xl sm:text-4xl text-[#1A3763]">
            Edit Jewellery Piece
          </h1>
          <p className="font-mono text-xs text-[#5A6B84] mt-1 break-all">ID: {product._id}</p>
        </div>
        <Link
          to="/admin/products"
          className="text-xs uppercase tracking-wider text-[#5A6B84] hover:text-[#1A3763] self-start sm:self-auto"
        >
          Back to Catalog
        </Link>
      </div>

      {/* Explicit Backend Limitation Notice */}
      <div className="p-4 bg-white border border-[#B8C7DC] flex items-start gap-3 text-xs text-[#1A3763]">
        <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#1A3763]" />
        <p className="leading-relaxed">
          <span className="font-medium">Backend Update Scope:</span> The existing{' '}
          <span className="font-mono">PATCH /api/product/update/:id</span> endpoint only
          supports updating <span className="font-medium">name, category, subCategory,</span>{' '}
          and <span className="font-medium">price</span>. Description, photographs, variants,
          and bestseller status are shown below for reference only.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white border border-[#E1E7F0] p-4 sm:p-8 space-y-5">
        <div>
          <label htmlFor="edit-name" className="block text-xs uppercase tracking-wider text-[#5A6B84] mb-2">
            Piece Name *
          </label>
          <input
            id="edit-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full border border-[#B8C7DC] bg-[#F7F9FC]/40 px-4 py-3 text-sm text-[#1A3763] focus:outline-none focus:border-[#1A3763]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div>
            <label htmlFor="edit-cat" className="block text-xs uppercase tracking-wider text-[#5A6B84] mb-2">
              Category *
            </label>
            <select
              id="edit-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full border border-[#B8C7DC] bg-[#F7F9FC]/40 px-4 py-3 text-sm text-[#1A3763] focus:outline-none focus:border-[#1A3763]"
            >
              {Array.from(new Set([...JEWELLERY_CATEGORIES, product.category])).map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="edit-sub" className="block text-xs uppercase tracking-wider text-[#5A6B84] mb-2">
              Subcategory
            </label>
            <input
              id="edit-sub"
              type="text"
              value={subCategory}
              onChange={(e) => setSubCategory(e.target.value)}
              className="w-full border border-[#B8C7DC] bg-[#F7F9FC]/40 px-4 py-3 text-sm text-[#1A3763] focus:outline-none focus:border-[#1A3763]"
            />
          </div>

          <div>
            <label htmlFor="edit-price" className="block text-xs uppercase tracking-wider text-[#5A6B84] mb-2">
              Price (INR ₹) *
            </label>
            <input
              id="edit-price"
              type="number"
              required
              min="1"
              step="1"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="w-full border border-[#B8C7DC] bg-[#F7F9FC]/40 px-4 py-3 text-sm text-[#1A3763] tabular-nums focus:outline-none focus:border-[#1A3763]"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-[#E1E7F0] flex flex-col-reverse sm:flex-row sm:items-center justify-end gap-3">
          <Link
            to="/admin/products"
            className="w-full sm:w-auto text-center px-6 py-3 border border-[#B8C7DC] text-xs uppercase tracking-wider text-[#1A3763]"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={saving}
            className="w-full sm:w-auto px-7 py-3 bg-[#1A3763] text-[#F7F9FC] text-xs uppercase tracking-[0.14em] hover:bg-[#1A3763]/90 disabled:opacity-60 cursor-pointer"
          >
            {saving ? 'Saving...' : 'Save Supported Fields'}
          </button>
        </div>
      </form>

      {/* Read-only Reference Snapshot */}
      <div className="bg-white border border-[#E1E7F0] p-4 sm:p-8 space-y-4">
        <h2 className="font-serif text-xl text-[#1A3763]">
          Read-Only Record Snapshot
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {product.image?.map((img, idx) => (
            <div key={idx} className="aspect-square bg-[#EDF1F7] border border-[#E1E7F0] overflow-hidden">
              <SafeImage src={img} alt={`${product.name} ${idx + 1}`} className="w-full h-full object-cover" />
            </div>
          ))}
        </div>
        <div className="text-xs text-[#5A6B84] space-y-1.5">
          <p>
            <span className="text-[#1A3763] font-medium">Description:</span> {product.description}
          </p>
          <p>
            <span className="text-[#1A3763] font-medium">Variants:</span>{' '}
            {product.sizes?.join(', ') || 'Default'}
          </p>
          <p>
            <span className="text-[#1A3763] font-medium">Bestseller:</span>{' '}
            {product.bestseller ? 'Yes' : 'No'}
          </p>
        </div>
      </div>
    </div>
  );
}
