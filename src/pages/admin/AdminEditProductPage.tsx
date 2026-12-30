// import { Info, Plus, Trash2 } from 'lucide-react';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { getProductById, updateProduct } from '../../api/product.api';
import { SafeImage } from '../../components/common/SafeImage';
import { StateBanner } from '../../components/common/StateBanner';
import { JEWELLERY_CATEGORIES } from '../../config/site';
import type { Product } from '../../types/product';
import { extractErrorMessage } from '../../utils/format';

const MAX_IMAGES = 5;

type ImageItem =
  | { type: 'existing'; url: string }
  | { type: 'new'; file: File; preview: string };

export function AdminEditProductPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const previewUrls = useRef<Set<string>>(new Set());

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [subCategory, setSubCategory] = useState('');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [selectedVariants, setSelectedVariants] = useState<string[]>(['Default']);
  const [customVariant, setCustomVariant] = useState('');
  const [bestseller, setBestseller] = useState(false);
  const [images, setImages] = useState<ImageItem[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    return () => {
      previewUrls.current.forEach((url) => URL.revokeObjectURL(url));
      previewUrls.current.clear();
    };
  }, []);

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
      setDescription(data.description || '');
      setSelectedVariants(
        Array.isArray(data.sizes) && data.sizes.length > 0
          ? data.sizes.map(String)
          : ['Default']
      );
      setBestseller(Boolean(data.bestseller));

      setImages(
        (data.image || [])
          .filter(Boolean)
          .map((url) => ({
            type: 'existing' as const,
            url,
          }))
      );
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to load product details.'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void loadProduct();
  }, [loadProduct]);

  const toggleVariant = (variant: string) => {
    setSelectedVariants((current) =>
      current.includes(variant)
        ? current.filter((item) => item !== variant)
        : [...current, variant]
    );
  };

  const addCustomVariant = () => {
    const value = customVariant.trim();
    if (!value) return;
    if (!selectedVariants.some((item) => item.toLowerCase() === value.toLowerCase())) {
      setSelectedVariants((current) => [...current, value]);
    }
    setCustomVariant('');
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files || []);
    e.target.value = '';

    if (!selectedFiles.length) return;

    const remainingSlots = MAX_IMAGES - images.length;

    if (remainingSlots <= 0) {
      toast.error('Maximum 5 images are allowed.');
      return;
    }

    const validFiles = selectedFiles.filter((file) => {
      if (!file.type.startsWith('image/')) {
        toast.error(`${file.name} is not a valid image.`);
        return false;
      }

      return true;
    });

    const filesToAdd = validFiles.slice(0, remainingSlots);

    if (validFiles.length > remainingSlots) {
      toast.error(`You can add only ${remainingSlots} more image(s).`);
    }

    const newItems: ImageItem[] = filesToAdd.map((file) => {
      const preview = URL.createObjectURL(file);
      previewUrls.current.add(preview);

      return {
        type: 'new',
        file,
        preview,
      };
    });

    setImages((current) => [...current, ...newItems]);
  };

  const removeImage = (index: number) => {
    const item = images[index];

    if (item?.type === 'new') {
      URL.revokeObjectURL(item.preview);
      previewUrls.current.delete(item.preview);
    }

    setImages((current) => current.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!id) return;

    const numericPrice = Number(price);

    if (
      !name.trim() ||
      !description.trim() ||
      !category.trim() ||
      !Number.isFinite(numericPrice) ||
      numericPrice <= 0
    ) {
      toast.error('Please enter valid values for name, description, category, and price.');
      return;
    }

    if (images.length === 0) {
      toast.error('Please keep at least one product image.');
      return;
    }

    if (images.length > MAX_IMAGES) {
     toast.error('Maximum 5 images are allowed.');
      return;
    }

    setSaving(true);

    try {
      const formData = new FormData();

      formData.append('name', name.trim());
      formData.append('category', category.trim());
      formData.append('subCategory', subCategory.trim());
      formData.append('price', String(numericPrice));
      formData.append('description', description.trim());
      formData.append('sizes', JSON.stringify(selectedVariants.length ? selectedVariants : ['Default']));
      formData.append('bestseller', String(bestseller));

      const existingImages = images
        .filter(
          (item): item is Extract<ImageItem, { type: 'existing' }> =>
            item.type === 'existing'
        )
        .map((item) => item.url);

      formData.append('existingImages', JSON.stringify(existingImages));

      const newImages = images.filter(
        (item): item is Extract<ImageItem, { type: 'new' }> =>
          item.type === 'new'
      );

      newImages.forEach((item, index) => {
        formData.append(`image${index + 1}`, item.file);
      });

      const res = await updateProduct(id, formData);

      toast.success(res.message || 'Product updated successfully.');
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
          <p className="font-mono text-xs text-[#5A6B84] mt-1 break-all">
            ID: {product._id}
          </p>
        </div>

        <Link
          to="/admin/products"
          className="text-xs uppercase tracking-wider text-[#5A6B84] hover:text-[#1A3763] self-start sm:self-auto"
        >
          Back to Catalog
        </Link>
      </div>

      <div className="p-4 bg-white border border-[#B8C7DC] flex items-start gap-3 text-xs text-[#1A3763]">
        <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#1A3763]" />
        <p className="leading-relaxed">
         You can update product details and manage up to 5 product images.
          Remove unwanted images, add new images, or replace existing ones.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-[#E1E7F0] p-4 sm:p-8 space-y-5"
      >
        <div>
          <label
            htmlFor="edit-name"
            className="block text-xs uppercase tracking-wider text-[#5A6B84] mb-2"
          >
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
            <label
              htmlFor="edit-cat"
              className="block text-xs uppercase tracking-wider text-[#5A6B84] mb-2"
            >
              Category *
            </label>

            <select
              id="edit-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full border border-[#B8C7DC] bg-[#F7F9FC]/40 px-4 py-3 text-sm text-[#1A3763] focus:outline-none focus:border-[#1A3763]"
            >
              {Array.from(
                new Set([...JEWELLERY_CATEGORIES, product.category])
              ).map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="edit-sub"
              className="block text-xs uppercase tracking-wider text-[#5A6B84] mb-2"
            >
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
            <label
              htmlFor="edit-price"
              className="block text-xs uppercase tracking-wider text-[#5A6B84] mb-2"
            >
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

        <div className="pt-5 border-t border-[#E1E7F0] space-y-5">
          <div>
            <label htmlFor="edit-description" className="block text-xs uppercase tracking-wider text-[#5A6B84] mb-2">
              Product Description *
            </label>
            <textarea
              id="edit-description"
              required
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the product..."
              className="w-full border border-[#B8C7DC] bg-[#F7F9FC]/40 px-4 py-3 text-sm text-[#1A3763] focus:outline-none focus:border-[#1A3763]"
            />
          </div>

          <div>
            <span className="block text-xs uppercase tracking-wider text-[#5A6B84] mb-2">Product Variants</span>
            <div className="flex flex-wrap gap-2 mb-3">
              {selectedVariants.map((variant) => (
                <button
                  key={variant}
                  type="button"
                  onClick={() => toggleVariant(variant)}
                  disabled={saving}
                  title={`Remove ${variant}`}
                  className="px-3 py-2 text-xs border border-[#1A3763] bg-[#1A3763] text-white hover:bg-red-700 disabled:opacity-50"
                >
                  {variant} ×
                </button>
              ))}
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={customVariant}
                onChange={(e) => setCustomVariant(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addCustomVariant(); } }}
                placeholder="Add a variant (e.g. 18 Inch)"
                className="flex-1 border border-[#B8C7DC] bg-[#F7F9FC]/40 px-4 py-3 text-sm text-[#1A3763] focus:outline-none focus:border-[#1A3763]"
              />
              <button type="button" onClick={addCustomVariant} disabled={saving || !customVariant.trim()} className="px-5 py-3 border border-[#1A3763] text-xs uppercase tracking-wider text-[#1A3763] disabled:opacity-50">
                Add Variant
              </button>
            </div>
            <p className="text-[11px] text-[#5A6B84] mt-2">Click an existing variant chip to remove it. Add your own variant above.</p>
          </div>

          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={bestseller}
              onChange={(e) => setBestseller(e.target.checked)}
              disabled={saving}
              className="w-4 h-4 accent-[#1A3763]"
            />
            <span className="text-xs uppercase tracking-wider text-[#1A3763]">Mark as Bestseller</span>
          </label>
        </div>

        <div className="pt-5 border-t border-[#E1E7F0] space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-serif text-xl text-[#1A3763]">
                Product Images
              </h2>
              <p className="text-xs text-[#5A6B84] mt-1">
                Add, replace or remove product photographs.
              </p>
            </div>

            <span className="text-xs text-[#5A6B84] tabular-nums">
              {images.length}/{MAX_IMAGES}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {images.map((item, index) => (
              <div
                key={
                  item.type === 'existing'
                    ? `${item.url}-${index}`
                    : item.preview
                }
                className="relative aspect-square bg-[#EDF1F7] border border-[#E1E7F0] overflow-hidden group"
              >
                {item.type === 'existing' ? (
                  <SafeImage
                    src={item.url}
                    alt={`${product.name} ${index + 1}`}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <img
                    src={item.preview}
                    alt={`New product image ${index + 1}`}
                    className="w-full h-full object-cover"
                  />
                )}

                <button
                  type="button"
                  onClick={() => removeImage(index)}
                  disabled={saving}
                  aria-label={`Remove image ${index + 1}`}
                  className="absolute top-2 right-2 w-8 h-8 flex items-center justify-center bg-white/95 text-red-600 border border-[#E1E7F0] hover:bg-red-600 hover:text-white disabled:opacity-50"
                >
                  <Trash2 className="w-4 h-4" />
                </button>

                <span className="absolute bottom-0 left-0 right-0 bg-black/55 text-white text-[10px] uppercase tracking-wider text-center py-1">
                  {item.type === 'existing' ? 'Existing Image' : 'New Image'}
                </span>
              </div>
            ))}

            {images.length < MAX_IMAGES && (
              <label className="aspect-square border-2 border-dashed border-[#B8C7DC] bg-[#F7F9FC]/40 flex flex-col items-center justify-center gap-2 text-[#5A6B84] hover:border-[#1A3763] hover:text-[#1A3763] cursor-pointer transition-colors">
                <Plus className="w-7 h-7" />

                <span className="text-xs uppercase tracking-wider">
                  Add Image
                </span>

                <span className="text-[10px]">
                  {MAX_IMAGES - images.length} slot(s) left
                </span>

                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImageChange}
                  disabled={saving}
                  className="hidden"
                />
              </label>
            )}
          </div>

          <p className="text-[11px] text-[#5A6B84]">
           Maximum 5 images per product. Keep at least 1 image.
          </p>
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
            {saving ? 'Saving...' : 'Save Product'}
          </button>
        </div>
      </form>


    </div>
  );
}
