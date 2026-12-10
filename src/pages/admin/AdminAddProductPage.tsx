
import { ImagePlus, X } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { addProduct } from '../../api/product.api';
import {
  DEFAULT_JEWELLERY_VARIANTS,
  DEFAULT_SUBCATEGORIES,
  JEWELLERY_CATEGORIES,
} from '../../config/site';
import { extractErrorMessage } from '../../utils/format';

interface ImageSlot {
  file: File | null;
  previewUrl: string | null;
}

const MAX_PRODUCT_IMAGES = 3;

export function AdminAddProductPage() {
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState<string>(JEWELLERY_CATEGORIES[0]);
  const [subCategory, setSubCategory] = useState<string>(DEFAULT_SUBCATEGORIES[0]);
  const [customSubCategory, setCustomSubCategory] = useState('');
  const [bestseller, setBestseller] = useState(false);

  const [selectedVariants, setSelectedVariants] = useState<string[]>(['Default']);
  const [customVariant, setCustomVariant] = useState('');

  const [images, setImages] = useState<ImageSlot[]>(() =>
    Array.from({ length: MAX_PRODUCT_IMAGES }, () => ({
      file: null,
      previewUrl: null,
    }))
  );

  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    return () => {
      for (const slot of images) {
        if (slot.previewUrl) URL.revokeObjectURL(slot.previewUrl);
      }
    };
  }, [images]);

  const handleImageChange = (index: number, file: File | null) => {
    setImages((prev) =>
      prev.map((slot, idx) => {
        if (idx !== index) return slot;

        if (slot.previewUrl) URL.revokeObjectURL(slot.previewUrl);

        return {
          file,
          previewUrl: file ? URL.createObjectURL(file) : null,
        };
      })
    );
  };

  const toggleVariant = (variant: string) => {
    setSelectedVariants((prev) =>
      prev.includes(variant) ? prev.filter((v) => v !== variant) : [...prev, variant]
    );
  };

  const handleAddCustomVariant = () => {
    const trimmed = customVariant.trim();
    if (!trimmed) return;

    if (!selectedVariants.includes(trimmed)) {
      setSelectedVariants((prev) => [...prev, trimmed]);
    }

    setCustomVariant('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const numericPrice = Number(price);

    if (
      !name.trim() ||
      !description.trim() ||
      !Number.isFinite(numericPrice) ||
      numericPrice <= 0
    ) {
      toast.error('Please enter a valid product name, description, and price.');
      return;
    }

    const finalSubCategory = customSubCategory.trim() || subCategory;

    if (!finalSubCategory) {
      toast.error('Please select or enter a subcategory.');
      return;
    }

    const finalVariants = selectedVariants.length > 0 ? selectedVariants : ['Default'];

    const selectedImages = images.filter((slot) => slot.file !== null);

    if (selectedImages.length === 0) {
      toast.error('Please upload at least one product photograph.');
      return;
    }

    if (selectedImages.length > MAX_PRODUCT_IMAGES) {
      toast.error(`You can upload a maximum of ${MAX_PRODUCT_IMAGES} images.`);
      return;
    }

    const formData = new FormData();

    formData.append('name', name.trim());
    formData.append('description', description.trim());
    formData.append('price', String(numericPrice));
    formData.append('category', category);
    formData.append('subCategory', finalSubCategory);
    formData.append('bestseller', String(bestseller));
    formData.append('sizes', JSON.stringify(finalVariants));

    selectedImages.forEach((slot, idx) => {
      if (slot.file) {
        formData.append(`image${idx + 1}`, slot.file);
      }
    });

    setSubmitting(true);

    try {
      const res = await addProduct(formData);
      toast.success(res.message || 'Piece added to Mahek catalog');
      navigate('/admin/products');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to publish product.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl text-[#1A3763]">
            Add New Jewellery Piece
          </h1>
          <p className="text-xs text-[#5A6B84] mt-1">
            Upload up to 3 product images.
          </p>
        </div>

        <Link
          to="/admin/products"
          className="text-xs uppercase tracking-wider text-[#5A6B84] hover:text-[#1A3763] self-start sm:self-auto"
        >
          Back to Catalog
        </Link>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-[#E1E7F0] p-4 sm:p-8 space-y-6 sm:space-y-7"
      >
        {/* Image Upload Slots */}
        <div>
          <span className="block text-xs uppercase tracking-wider text-[#5A6B84] mb-3">
            Product Photographs (Up to 3) *
          </span>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {images.map((slot, idx) => (
              <div
                key={idx}
                className="relative aspect-[4/5] border border-dashed border-[#B8C7DC] bg-[#F7F9FC]/60 flex flex-col items-center justify-center overflow-hidden"
              >
                {slot.previewUrl ? (
                  <>
                    <img
                      src={slot.previewUrl}
                      alt={`Upload preview ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />

                    <button
                      type="button"
                      onClick={() => handleImageChange(idx, null)}
                      aria-label={`Remove image ${idx + 1}`}
                      className="absolute top-2 right-2 w-7 h-7 bg-[#1A3763] text-[#F7F9FC] flex items-center justify-center cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </>
                ) : (
                  <label className="w-full h-full flex flex-col items-center justify-center cursor-pointer p-3 text-center hover:bg-[#E1E7F0]/40 transition-colors">
                    <ImagePlus className="w-5 h-5 text-[#5A6B84] mb-2 stroke-[1.5]" />

                    <span className="text-xs text-[#5A6B84]">
                      Image {idx + 1}
                    </span>

                    <input
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={(e) => {
                        handleImageChange(idx, e.target.files?.[0] || null);
                        e.target.value = '';
                      }}
                    />
                  </label>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Name & Price */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="sm:col-span-2">
            <label htmlFor="prod-name" className="block text-xs uppercase tracking-wider text-[#5A6B84] mb-2">
              Piece Name *
            </label>

            <input
              id="prod-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Noor Pearl Chandbali Earrings"
              className="w-full border border-[#B8C7DC] bg-[#F7F9FC]/40 px-4 py-3 text-sm text-[#1A3763] focus:outline-none focus:border-[#1A3763]"
            />
          </div>

          <div>
            <label htmlFor="prod-price" className="block text-xs uppercase tracking-wider text-[#5A6B84] mb-2">
              Price (INR ₹) *
            </label>

            <input
              id="prod-price"
              type="number"
              required
              min="1"
              step="1"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="2450"
              className="w-full border border-[#B8C7DC] bg-[#F7F9FC]/40 px-4 py-3 text-sm text-[#1A3763] tabular-nums focus:outline-none focus:border-[#1A3763]"
            />
          </div>
        </div>

        {/* Description */}
        <div>
          <label htmlFor="prod-desc" className="block text-xs uppercase tracking-wider text-[#5A6B84] mb-2">
            Description *
          </label>

          <textarea
            id="prod-desc"
            required
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe finish, stones, weight feel, and styling notes..."
            className="w-full border border-[#B8C7DC] bg-[#F7F9FC]/40 px-4 py-3 text-sm text-[#1A3763] focus:outline-none focus:border-[#1A3763]"
          />
        </div>

        {/* Category & Subcategory */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div>
            <label htmlFor="prod-cat" className="block text-xs uppercase tracking-wider text-[#5A6B84] mb-2">
              Category *
            </label>

            <select
              id="prod-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full border border-[#B8C7DC] bg-[#F7F9FC]/40 px-4 py-3 text-sm text-[#1A3763] focus:outline-none focus:border-[#1A3763]"
            >
              {JEWELLERY_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="prod-sub" className="block text-xs uppercase tracking-wider text-[#5A6B84] mb-2">
              Select Subcategory
            </label>

            <select
              id="prod-sub"
              value={subCategory}
              onChange={(e) => setSubCategory(e.target.value)}
              className="w-full border border-[#B8C7DC] bg-[#F7F9FC]/40 px-4 py-3 text-sm text-[#1A3763] focus:outline-none focus:border-[#1A3763]"
            >
              {DEFAULT_SUBCATEGORIES.map((sub) => (
                <option key={sub} value={sub}>
                  {sub}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="prod-custom-sub" className="block text-xs uppercase tracking-wider text-[#5A6B84] mb-2">
              Or Custom Subcategory
            </label>

            <input
              id="prod-custom-sub"
              type="text"
              value={customSubCategory}
              onChange={(e) => setCustomSubCategory(e.target.value)}
              placeholder="Overrides dropdown if entered"
              className="w-full border border-[#B8C7DC] bg-[#F7F9FC]/40 px-4 py-3 text-sm text-[#1A3763] focus:outline-none focus:border-[#1A3763]"
            />
          </div>
        </div>

        {/* Jewellery Variants */}
        <div>
          <span className="block text-xs uppercase tracking-wider text-[#5A6B84] mb-2.5">
            Jewellery Variants (Stored in backend sizes array)
          </span>

          <div className="flex flex-wrap gap-2 mb-3">
            {Array.from(new Set([...DEFAULT_JEWELLERY_VARIANTS, ...selectedVariants])).map(
              (variant) => {
                const active = selectedVariants.includes(variant);

                return (
                  <button
                    key={variant}
                    type="button"
                    onClick={() => toggleVariant(variant)}
                    className={`px-3.5 py-2 text-xs border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#1A3763] text-[#F7F9FC] border-[#1A3763]'
                        : 'bg-white text-[#1A3763] border-[#B8C7DC]'
                    }`}
                  >
                    {variant}
                  </button>
                );
              }
            )}
          </div>

          <div className="flex gap-2 max-w-sm">
            <input
              type="text"
              value={customVariant}
              onChange={(e) => setCustomVariant(e.target.value)}
              placeholder="Add custom variant (e.g. 22 Inch)"
              className="min-w-0 flex-1 border border-[#B8C7DC] bg-[#F7F9FC]/40 px-3 py-2.5 text-xs text-[#1A3763] focus:outline-none focus:border-[#1A3763]"
            />

            <button
              type="button"
              onClick={handleAddCustomVariant}
              className="px-4 py-2.5 border border-[#1A3763] text-xs uppercase tracking-wider text-[#1A3763] cursor-pointer shrink-0"
            >
              Add
            </button>
          </div>
        </div>

        {/* Bestseller Checkbox */}
        <label className="inline-flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={bestseller}
            onChange={(e) => setBestseller(e.target.checked)}
            className="w-4 h-4 accent-[#1A3763]"
          />

          <span className="text-sm text-[#1A3763]">
            Feature in Storefront Bestsellers
          </span>
        </label>

        <div className="pt-4 border-t border-[#E1E7F0] flex flex-col-reverse sm:flex-row sm:items-center justify-end gap-3">
          <Link
            to="/admin/products"
            className="w-full sm:w-auto text-center px-6 py-3 border border-[#B8C7DC] text-xs uppercase tracking-wider text-[#1A3763]"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={submitting}
            className="w-full sm:w-auto px-7 py-3 bg-[#1A3763] text-[#F7F9FC] text-xs uppercase tracking-[0.14em] hover:bg-[#1A3763]/90 disabled:opacity-60 cursor-pointer"
          >
            {submitting ? 'Publishing...' : 'Publish Piece'}
          </button>
        </div>
      </form>
    </div>
  );
}
