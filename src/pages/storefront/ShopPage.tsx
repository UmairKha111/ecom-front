import { Search, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { listProducts } from '../../api/product.api';
import { ProductGridSkeleton } from '../../components/common/LoadingSkeleton';
import { StateBanner } from '../../components/common/StateBanner';
import { ProductCard } from '../../components/products/ProductCard';
import { QuickViewModal } from '../../components/products/QuickViewModal';
import { JEWELLERY_CATEGORIES } from '../../config/site';
import type { Product } from '../../types/product';
import { extractErrorMessage } from '../../utils/format';

type SortOption = 'newest' | 'price-asc' | 'price-desc';

export function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  const selectedCategory = searchParams.get('category') || 'All';
  const selectedSubCategory = searchParams.get('subCategory') || 'All';
  const onlyBestsellers = searchParams.get('bestseller') === 'true';
  const searchQuery = searchParams.get('q') || '';
  const sortBy = (searchParams.get('sort') as SortOption) || 'newest';

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await listProducts();
      setProducts(data);
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to load the Mahek Jewellery catalog.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadProducts();
  }, [loadProducts]);

  const updateParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'All' || value === 'false') {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    if (key === 'category') {
      next.delete('subCategory');
    }
    setSearchParams(next);
  };

  const clearAllFilters = () => {
    setSearchParams(new URLSearchParams());
  };

  const availableCategories = useMemo(() => {
    const set = new Set<string>(JEWELLERY_CATEGORIES);
    for (const p of products) {
      if (p.category) set.add(p.category);
    }
    return ['All', ...Array.from(set)];
  }, [products]);

  const availableSubCategories = useMemo(() => {
    const set = new Set<string>();
    for (const p of products) {
      if (selectedCategory !== 'All' && p.category !== selectedCategory) continue;
      if (p.subCategory) set.add(p.subCategory);
    }
    return ['All', ...Array.from(set)];
  }, [products, selectedCategory]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = products.filter((p) => {
      if (selectedCategory !== 'All' && p.category.toLowerCase() !== selectedCategory.toLowerCase()) {
        return false;
      }
      if (
        selectedSubCategory !== 'All' &&
        p.subCategory.toLowerCase() !== selectedSubCategory.toLowerCase()
      ) {
        return false;
      }
      if (onlyBestsellers && !p.bestseller) {
        return false;
      }
      if (q) {
        const haystack = `${p.name} ${p.category} ${p.subCategory}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...filtered];
    if (sortBy === 'price-asc') {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => b.price - a.price);
    } else {
      sorted.sort((a, b) => {
        const dateA = a.date ?? (a.createdAt ? new Date(a.createdAt).getTime() : 0);
        const dateB = b.date ?? (b.createdAt ? new Date(b.createdAt).getTime() : 0);
        return dateB - dateA;
      });
    }
    return sorted;
  }, [products, selectedCategory, selectedSubCategory, onlyBestsellers, searchQuery, sortBy]);

  const hasActiveFilters =
    selectedCategory !== 'All' ||
    selectedSubCategory !== 'All' ||
    onlyBestsellers ||
    Boolean(searchQuery.trim());

  return (
    <div>
      {/* Navy Page Header */}
      <div className="bg-[#1A3763] text-white border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-9 sm:py-12 lg:py-14">
          <p className="text-xs uppercase tracking-[0.2em] text-[#B8C7DC] mb-1.5 sm:mb-2">
            Mahek Collection
          </p>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 sm:gap-4">
            <h1 className="font-serif text-3xl sm:text-5xl text-white">
              {selectedCategory === 'All' ? 'All Jewellery' : selectedCategory}
            </h1>
            <p className="text-xs sm:text-sm text-[#D6E0EE] tabular-nums">
              {loading ? 'Loading pieces...' : `${filteredProducts.length} pieces`}
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 lg:py-12">
        {/* Mobile Swipeable Category Bar */}
        <div className="lg:hidden -mx-4 px-4 mb-5 overflow-x-auto no-scrollbar">
          <div className="flex items-center gap-2 min-w-max pb-1">
            {availableCategories.map((cat) => {
              const active = selectedCategory.toLowerCase() === cat.toLowerCase();
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => updateParam('category', cat)}
                  className={`px-3.5 py-2 text-xs uppercase tracking-[0.12em] border transition-colors cursor-pointer whitespace-nowrap min-h-[38px] ${
                    active
                      ? 'bg-[#1A3763] text-white border-[#1A3763]'
                      : 'bg-white text-[#1A3763] border-[#B8C7DC]/80'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Controls Bar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4 mb-6 sm:mb-8">
          <div className="hidden lg:flex items-center gap-1 flex-wrap">
            {availableCategories.map((cat) => {
              const active = selectedCategory.toLowerCase() === cat.toLowerCase();
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => updateParam('category', cat)}
                  className={`px-3.5 py-2 text-xs uppercase tracking-[0.12em] transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#1A3763] text-[#F7F9FC]'
                      : 'text-[#5A6B84] hover:text-[#1A3763] hover:bg-[#E1E7F0]/60'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-2 sm:flex sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3">
            {/* Search Input */}
            <div className="relative col-span-2 sm:col-span-1">
              <Search className="w-4 h-4 text-[#5A6B84] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => updateParam('q', e.target.value || null)}
                placeholder="Search by piece name..."
                aria-label="Search products by name"
                className="w-full sm:w-56 pl-9 pr-3 py-2.5 sm:py-2 bg-white border border-[#B8C7DC]/80 text-sm text-[#1A3763] placeholder:text-[#5A6B84] focus:outline-none focus:border-[#1A3763]"
              />
            </div>

            {/* Bestseller Toggle */}
            <button
              type="button"
              onClick={() => updateParam('bestseller', onlyBestsellers ? null : 'true')}
              className={`px-3 py-2.5 sm:py-2 text-[11px] sm:text-xs uppercase tracking-[0.1em] sm:tracking-[0.12em] border transition-colors cursor-pointer whitespace-nowrap text-center ${
                onlyBestsellers
                  ? 'bg-[#1A3763] text-[#F7F9FC] border-[#1A3763]'
                  : 'bg-white text-[#1A3763] border-[#B8C7DC]/80 hover:border-[#1A3763]'
              }`}
            >
              Bestsellers
            </button>

            {/* Sort Select */}
            <select
              value={sortBy}
              onChange={(e) => updateParam('sort', e.target.value)}
              aria-label="Sort products"
              className="px-3 py-2.5 sm:py-2 bg-white border border-[#B8C7DC]/80 text-[11px] sm:text-xs uppercase tracking-wider text-[#1A3763] focus:outline-none focus:border-[#1A3763]"
            >
              <option value="newest">Sort: Newest</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Subcategory Strip */}
        {(availableSubCategories.length > 1 || hasActiveFilters) && (
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar mb-6 sm:mb-8 pb-3 sm:pb-4 border-b border-[#E1E7F0]/70">
            {availableSubCategories.length > 1 && (
              <>
                <span className="text-xs text-[#5A6B84] mr-1 shrink-0">Subcategory:</span>
                {availableSubCategories.map((sub) => {
                  const active = selectedSubCategory.toLowerCase() === sub.toLowerCase();
                  return (
                    <button
                      key={sub}
                      type="button"
                      onClick={() => updateParam('subCategory', sub)}
                      className={`px-3 py-1.5 text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        active
                          ? 'text-[#1A3763] font-medium border-b border-[#1A3763]'
                          : 'text-[#5A6B84] hover:text-[#1A3763]'
                      }`}
                    >
                      {sub}
                    </button>
                  );
                })}
              </>
            )}
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="ml-auto inline-flex items-center gap-1 text-xs text-[#5A6B84] hover:text-[#1A3763] cursor-pointer shrink-0 pl-2"
              >
                <X className="w-3.5 h-3.5" />
                Reset
              </button>
            )}
          </div>
        )}

        {/* Results Grid */}
        {loading ? (
          <ProductGridSkeleton count={6} />
        ) : error ? (
          <StateBanner
            variant="error"
            title="Unable to Load Collection"
            message={error}
            onRetry={() => void loadProducts()}
          />
        ) : filteredProducts.length === 0 ? (
          <StateBanner
            title="No Matching Pieces"
            message={
              hasActiveFilters
                ? 'No jewellery pieces match your selected filters or search term.'
                : 'No products have been added to the catalog yet.'
            }
            action={
              hasActiveFilters ? (
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="px-6 py-2.5 bg-[#1A3763] text-[#F7F9FC] text-xs uppercase tracking-wider cursor-pointer"
                >
                  Clear All Filters
                </button>
              ) : undefined
            }
          />
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-x-3.5 gap-y-8 sm:gap-x-8 sm:gap-y-12">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product._id}
                product={product}
                onQuickView={setQuickViewProduct}
              />
            ))}
          </div>
        )}

        <QuickViewModal
          product={quickViewProduct}
          onClose={() => setQuickViewProduct(null)}
        />
      </div>
    </div>
  );
}
