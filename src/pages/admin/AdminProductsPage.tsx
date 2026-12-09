import { Edit3, Plus, Search, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { listProducts, removeProduct } from '../../api/product.api';
import { TableRowsSkeleton } from '../../components/common/LoadingSkeleton';
import { SafeImage } from '../../components/common/SafeImage';
import { StateBanner } from '../../components/common/StateBanner';
import { JEWELLERY_CATEGORIES } from '../../config/site';
import type { Product } from '../../types/product';
import { extractErrorMessage, formatINR } from '../../utils/format';

export function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [pendingDelete, setPendingDelete] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadCatalog = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await listProducts();
      setProducts(list);
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to load product catalog.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCatalog();
  }, [loadCatalog]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (categoryFilter !== 'All' && p.category !== categoryFilter) return false;
      if (q && !`${p.name} ${p.subCategory}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [products, search, categoryFilter]);

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await removeProduct(pendingDelete._id);
      setProducts((prev) => prev.filter((item) => item._id !== pendingDelete._id));
      toast.success(`Removed "${pendingDelete.name}"`);
      setPendingDelete(null);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not remove product.'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl text-[#1A3763]">
            Product Catalog
          </h1>
          <p className="text-xs text-[#5A6B84] mt-1 tabular-nums">
            {products.length} total pieces in store
          </p>
        </div>

        <Link
          to="/admin/products/add"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#1A3763] text-[#F7F9FC] text-xs uppercase tracking-wider hover:bg-[#1A3763]/90 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Add New Piece
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white border border-[#E1E7F0] p-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-[#5A6B84] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by product name..."
            className="w-full pl-9 pr-3 py-2 border border-[#B8C7DC]/80 text-sm text-[#1A3763] focus:outline-none focus:border-[#1A3763]"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          aria-label="Filter products by category"
          className="px-3.5 py-2 border border-[#B8C7DC]/80 bg-white text-xs uppercase tracking-wider text-[#1A3763] focus:outline-none"
        >
          <option value="All">All Categories</option>
          {JEWELLERY_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="bg-white border border-[#E1E7F0]">
          <TableRowsSkeleton rows={6} cols={5} />
        </div>
      ) : error ? (
        <StateBanner
          variant="error"
          title="Catalog Load Failed"
          message={error}
          onRetry={() => void loadCatalog()}
        />
      ) : filtered.length === 0 ? (
        <StateBanner
          title="No Products Found"
          message="No jewellery pieces match your current filter."
          action={
            <Link
              to="/admin/products/add"
              className="px-6 py-2.5 bg-[#1A3763] text-[#F7F9FC] text-xs uppercase tracking-wider"
            >
              Add First Product
            </Link>
          }
        />
      ) : (
        <div className="bg-white border border-[#E1E7F0]">
          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E1E7F0] text-xs uppercase tracking-wider text-[#5A6B84]">
                <tr>
                  <th className="py-3.5 px-6 font-medium">Piece</th>
                  <th className="py-3.5 px-4 font-medium">Category</th>
                  <th className="py-3.5 px-4 font-medium">Variants</th>
                  <th className="py-3.5 px-4 font-medium text-right">Price</th>
                  <th className="py-3.5 px-6 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E1E7F0]">
                {filtered.map((product) => (
                  <tr key={product._id} className="hover:bg-[#F7F9FC]/40">
                    <td className="py-3.5 px-6">
                      <div className="flex items-center gap-3.5">
                        <div className="w-12 h-14 bg-[#EDF1F7] shrink-0 overflow-hidden border border-[#E1E7F0]">
                          <SafeImage
                            src={product.image?.[0]}
                            alt={product.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-[#1A3763] truncate max-w-[240px]">
                            {product.name}
                          </p>
                          {product.bestseller && (
                            <span className="text-[11px] uppercase tracking-wider text-[#5A6B84]">
                              Bestseller
                            </span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#5A6B84]">
                      {product.category}
                      {product.subCategory ? ` · ${product.subCategory}` : ''}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#5A6B84]">
                      {product.sizes?.join(', ') || 'Default'}
                    </td>
                    <td className="py-3.5 px-4 text-right tabular-nums font-medium text-[#1A3763]">
                      {formatINR(product.price)}
                    </td>
                    <td className="py-3.5 px-6 text-right">
                      <div className="inline-flex items-center gap-2">
                        <Link
                          to={`/admin/products/${product._id}`}
                          aria-label={`Edit ${product.name}`}
                          className="p-2 border border-[#E1E7F0] text-[#1A3763] hover:border-[#1A3763] transition-colors"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => setPendingDelete(product)}
                          aria-label={`Delete ${product.name}`}
                          className="p-2 border border-[#E1E7F0] text-[#5A6B84] hover:text-[#8B3A3A] hover:border-[#8B3A3A] transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Card List */}
          <div className="md:hidden divide-y divide-[#E1E7F0]">
            {filtered.map((product) => (
              <div key={product._id} className="p-4 flex gap-4">
                <div className="w-16 h-20 bg-[#EDF1F7] shrink-0 overflow-hidden border border-[#E1E7F0]">
                  <SafeImage
                    src={product.image?.[0]}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-[#1A3763] truncate">{product.name}</p>
                  <p className="text-xs text-[#5A6B84] mt-0.5">
                    {product.category}
                    {product.subCategory ? ` · ${product.subCategory}` : ''}
                  </p>
                  <p className="text-sm font-medium text-[#1A3763] tabular-nums mt-1.5">
                    {formatINR(product.price)}
                  </p>
                  <div className="flex items-center gap-2.5 mt-3">
                    <Link
                      to={`/admin/products/${product._id}`}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#B8C7DC] text-xs uppercase tracking-wider text-[#1A3763]"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      Edit
                    </Link>
                    <button
                      type="button"
                      onClick={() => setPendingDelete(product)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#8B3A3A]/30 text-xs uppercase tracking-wider text-[#8B3A3A] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {pendingDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A3763]/50 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md bg-white border border-[#E1E7F0] p-5 sm:p-7">
            <h2 className="font-serif text-2xl text-[#1A3763] mb-2">Remove Product</h2>
            <p className="text-sm text-[#5A6B84] mb-6">
              Are you sure you want to permanently remove{' '}
              <span className="text-[#1A3763] font-medium">{pendingDelete.name}</span> from the
              Mahek Jewellery catalog?
            </p>
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setPendingDelete(null)}
                disabled={deleting}
                className="px-5 py-2.5 border border-[#B8C7DC] text-xs uppercase tracking-wider text-[#1A3763] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void handleConfirmDelete()}
                disabled={deleting}
                className="px-5 py-2.5 bg-[#8B3A3A] text-white text-xs uppercase tracking-wider hover:bg-[#8B3A3A]/90 disabled:opacity-60 cursor-pointer"
              >
                {deleting ? 'Removing...' : 'Delete Piece'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
