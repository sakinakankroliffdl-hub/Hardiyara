import React, { useEffect, useState } from 'react';
import { doc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { Plus, Trash2, Upload, X } from 'lucide-react';
import { LuxuryImage } from '../../components/LuxuryImage';
import { GIFT_OCCASIONS } from '../../data/seedCatalog';
import { db, storage } from '../../lib/firebase';
import { handleFirestoreError, OperationType } from '../../lib/firestoreError';
import { slugify } from '../../lib/formatters';
import type { Category, Product, ProductVariation } from '../../types/ecommerce';

interface AdminProductEditorModalProps {
  product: Product | null;
  categories: Category[];
  onClose: () => void;
}

export function AdminProductEditorModal({
  product,
  categories,
  onClose,
}: AdminProductEditorModalProps) {
  const isEditing = Boolean(product);

  const [name, setName] = useState(product?.name || '');
  const [slug, setSlug] = useState(product?.slug || '');
  const [description, setDescription] = useState(product?.description || '');
  const [categoryId, setCategoryId] = useState(
    product?.categoryId || categories[0]?.id || 'cat-gift-boxes'
  );
  const [occasion, setOccasion] = useState(product?.occasion || GIFT_OCCASIONS[0]);
  const [giftReady, setGiftReady] = useState(product?.giftReady ?? true);
  const [price, setPrice] = useState(String(product?.price || 24500));
  const [discountPrice, setDiscountPrice] = useState(
    product?.discountPrice ? String(product.discountPrice) : ''
  );
  const [material, setMaterial] = useState(
    product?.material || 'Full-Grain Italian Calfskin · Rigid Hadiyara Keepsake Box'
  );
  const [dimensions, setDimensions] = useState(
    product?.dimensions || '28 cm W × 20 cm H × 10 cm D'
  );
  const [careInstructions, setCareInstructions] = useState(
    product?.careInstructions ||
      'Store inside the supplied cotton dust bag inside the keepsake box.'
  );
  const [isBestseller, setIsBestseller] = useState(product?.isBestseller ?? false);
  const [isFeatured, setIsFeatured] = useState(product?.isFeatured ?? false);
  const [isNewArrival, setIsNewArrival] = useState(product?.isNewArrival ?? true);
  const [isPublished, setIsPublished] = useState(product?.isPublished ?? true);

  const [variations, setVariations] = useState<ProductVariation[]>(
    product?.variations?.length
      ? product.variations.map((v) => ({ ...v, images: [...v.images] }))
      : [
          {
            variationId: `var_${Date.now().toString(36)}`,
            colorName: 'Terracotta Clay',
            colorCode: '#C7765E',
            images: ['/src/assets/images/gift_set_scarf_terracotta_1797352912962.jpg'],
            stock: 10,
            price: null,
          },
        ]
  );

  const [newImageInputs, setNewImageInputs] = useState<Record<string, string>>({});
  const [uploadingVarId, setUploadingVarId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isEditing && name) {
      setSlug(slugify(name));
    }
  }, [name, isEditing]);

  const handleVariationChange = (
    idx: number,
    field: keyof ProductVariation,
    value: unknown
  ) => {
    setVariations((prev) =>
      prev.map((v, i) => (i === idx ? { ...v, [field]: value } : v))
    );
  };

  const addVariation = () => {
    if (variations.length >= 12) return;
    setVariations((prev) => [
      ...prev,
      {
        variationId: `var_${Date.now().toString(36)}_${prev.length + 1}`,
        colorName: 'Peach Blush',
        colorCode: '#ECC8AE',
        images: [],
        stock: 8,
        price: null,
      },
    ]);
  };

  const removeVariation = (idx: number) => {
    if (variations.length <= 1) return;
    setVariations((prev) => prev.filter((_, i) => i !== idx));
  };

  const addImageUrlToVariation = (idx: number, varId: string) => {
    const url = (newImageInputs[varId] || '').trim();
    if (!url) return;
    setVariations((prev) =>
      prev.map((v, i) =>
        i === idx
          ? { ...v, images: [...v.images, url].slice(0, 8) }
          : v
      )
    );
    setNewImageInputs((prev) => ({ ...prev, [varId]: '' }));
  };

  const removeImageFromVariation = (varIdx: number, imgIdx: number) => {
    setVariations((prev) =>
      prev.map((v, i) =>
        i === varIdx
          ? { ...v, images: v.images.filter((_, j) => j !== imgIdx) }
          : v
      )
    );
  };

  const handleFileUpload = async (
    varIdx: number,
    varId: string,
    files: FileList | null
  ) => {
    if (!files || files.length === 0) return;
    setUploadingVarId(varId);
    setErrorMsg(null);
    const productKey = product?.id || `prod_${slugify(name || 'gift')}`;
    try {
      const uploadedUrls: string[] = [];
      for (const file of Array.from(files)) {
        const storageRef = ref(
          storage,
          `products/${productKey}/${varId}/${Date.now()}_${file.name}`
        );
        await uploadBytes(storageRef, file);
        const downloadUrl = await getDownloadURL(storageRef);
        uploadedUrls.push(downloadUrl);
      }
      setVariations((prev) =>
        prev.map((v, i) =>
          i === varIdx
            ? { ...v, images: [...v.images, ...uploadedUrls].slice(0, 8) }
            : v
        )
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? `Firebase Storage upload failed: ${err.message}. Ensure Firebase Storage is enabled in your Firebase Console, or paste an image URL below.`
          : 'Image upload failed. You can also paste an image URL directly.'
      );
    } finally {
      setUploadingVarId(null);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const parsedPrice = Number(price);
    const parsedDiscount = discountPrice.trim() ? Number(discountPrice) : null;
    if (!name.trim() || name.trim().length < 2) {
      setErrorMsg('Product name must be at least 2 characters.');
      return;
    }
    if (!description.trim() || description.trim().length < 10) {
      setErrorMsg('Description must be at least 10 characters.');
      return;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setErrorMsg('Please enter a valid regular price.');
      return;
    }
    if (
      parsedDiscount !== null &&
      (!Number.isFinite(parsedDiscount) || parsedDiscount < 0 || parsedDiscount > parsedPrice)
    ) {
      setErrorMsg('Discount price must be less than or equal to regular price.');
      return;
    }

    const sanitizedVariations = variations.map((v, i) => ({
      variationId: v.variationId || `var_${i + 1}`,
      colorName: v.colorName.trim() || `Shade ${i + 1}`,
      colorCode: v.colorCode || '#C7765E',
      images:
        v.images.length > 0
          ? v.images.slice(0, 8)
          : ['/src/assets/images/gift_set_scarf_terracotta_1797352912962.jpg'],
      stock: Math.max(0, Math.round(Number(v.stock) || 0)),
      price: v.price && Number(v.price) > 0 ? Number(v.price) : null,
    }));

    const totalStock = sanitizedVariations.reduce((sum, v) => sum + v.stock, 0);
    const selectedCategory =
      categories.find((c) => c.id === categoryId) || categories[0];

    const productId =
      product?.id || `prod_${slugify(name).slice(0, 60)}_${Date.now().toString(36)}`;
    const productSlug = (slug.trim() || slugify(name)).slice(0, 150);
    const path = `products/${productId}`;

    setSaving(true);
    try {
      const basePayload = {
        id: productId,
        name: name.trim().slice(0, 140),
        slug: productSlug,
        description: description.trim().slice(0, 3000),
        categoryId: selectedCategory?.id || categoryId,
        categoryName: selectedCategory?.name || 'Gift Boxes',
        occasion: occasion.trim() ? occasion.trim().slice(0, 60) : null,
        giftReady,
        price: parsedPrice,
        discountPrice: parsedDiscount,
        material: material.trim().slice(0, 300),
        dimensions: dimensions.trim().slice(0, 200),
        careInstructions: careInstructions.trim().slice(0, 600),
        isBestseller,
        isFeatured,
        isNewArrival,
        isPublished,
        variations: sanitizedVariations,
        totalStock,
        popularityScore: product?.popularityScore ?? 50,
        updatedAt: serverTimestamp(),
      };

      if (isEditing) {
        await updateDoc(doc(db, 'products', productId), basePayload);
      } else {
        await setDoc(doc(db, 'products', productId), {
          ...basePayload,
          createdAt: serverTimestamp(),
        });
      }
      onClose();
    } catch (err) {
      handleFirestoreError(
        err,
        isEditing ? OperationType.UPDATE : OperationType.CREATE,
        path
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-[#0A0A0A]/50 backdrop-blur-xs" onClick={onClose} />

      <div
        role="dialog"
        aria-modal="true"
        className="relative z-10 w-full max-w-4xl max-h-[92vh] overflow-y-auto bg-white border border-[#ECC8AE] shadow-2xl"
      >
        <div className="sticky top-0 z-10 bg-white px-6 py-4 border-b border-[#ECC8AE] flex items-center justify-between">
          <h2 className="font-serif text-2xl text-[#0A0A0A]">
            {isEditing ? `Edit ${product?.name}` : 'Add New Hadiyara Gift'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close editor"
            className="p-2 text-[#4A4A4A] hover:text-[#0A0A0A] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="p-6 space-y-7">
          {errorMsg && (
            <div className="p-3.5 bg-[#FDF4F2] border border-[#C7765E] text-xs text-[#8E2A1E]">
              {errorMsg}
            </div>
          )}

          {/* Core Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs uppercase tracking-wider text-[#4A4A4A] mb-1">
                Product Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full border border-[#ECC8AE] bg-white px-3 py-2 text-sm focus:outline-none focus:border-[#C7765E]"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-[#4A4A4A] mb-1">
                URL Slug *
              </label>
              <input
                type="text"
                required
                value={slug}
                onChange={(e) => setSlug(slugify(e.target.value))}
                className="w-full border border-[#ECC8AE] bg-white px-3 py-2 text-sm font-mono focus:outline-none focus:border-[#C7765E]"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-[#4A4A4A] mb-1">
                Category *
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full border border-[#ECC8AE] bg-white px-3 py-2 text-sm focus:outline-none focus:border-[#C7765E]"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-[#4A4A4A] mb-1">
                Gift Occasion
              </label>
              <select
                value={occasion}
                onChange={(e) => setOccasion(e.target.value)}
                className="w-full border border-[#ECC8AE] bg-white px-3 py-2 text-sm focus:outline-none focus:border-[#C7765E]"
              >
                <option value="">Any Occasion</option>
                {GIFT_OCCASIONS.map((occ) => (
                  <option key={occ} value={occ}>
                    {occ}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:col-span-2">
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#4A4A4A] mb-1">
                  Regular Price (₹) *
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="w-full border border-[#ECC8AE] bg-white px-3 py-2 text-sm tabular-nums focus:outline-none focus:border-[#C7765E]"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#4A4A4A] mb-1">
                  Discounted Price (₹)
                </label>
                <input
                  type="number"
                  min="0"
                  value={discountPrice}
                  onChange={(e) => setDiscountPrice(e.target.value)}
                  placeholder="Optional"
                  className="w-full border border-[#ECC8AE] bg-white px-3 py-2 text-sm tabular-nums focus:outline-none focus:border-[#C7765E]"
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs uppercase tracking-wider text-[#4A4A4A] mb-1">
                Editorial Description *
              </label>
              <textarea
                rows={3}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full border border-[#ECC8AE] bg-white px-3 py-2 text-sm focus:outline-none focus:border-[#C7765E]"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-[#4A4A4A] mb-1">
                Material & Keepsake Box *
              </label>
              <input
                type="text"
                required
                value={material}
                onChange={(e) => setMaterial(e.target.value)}
                className="w-full border border-[#ECC8AE] bg-white px-3 py-2 text-sm focus:outline-none focus:border-[#C7765E]"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-[#4A4A4A] mb-1">
                Dimensions *
              </label>
              <input
                type="text"
                required
                value={dimensions}
                onChange={(e) => setDimensions(e.target.value)}
                className="w-full border border-[#ECC8AE] bg-white px-3 py-2 text-sm focus:outline-none focus:border-[#C7765E]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs uppercase tracking-wider text-[#4A4A4A] mb-1">
                Care Instructions
              </label>
              <input
                type="text"
                value={careInstructions}
                onChange={(e) => setCareInstructions(e.target.value)}
                className="w-full border border-[#ECC8AE] bg-white px-3 py-2 text-sm focus:outline-none focus:border-[#C7765E]"
              />
            </div>
          </div>

          {/* Merchandising Flags */}
          <div className="flex flex-wrap gap-6 py-3 border-y border-[#ECC8AE] text-sm">
            {[
              { label: 'Published on Storefront', checked: isPublished, setter: setIsPublished },
              { label: 'Gift Box Ready', checked: giftReady, setter: setGiftReady },
              { label: 'Bestseller', checked: isBestseller, setter: setIsBestseller },
              { label: 'Featured', checked: isFeatured, setter: setIsFeatured },
              { label: 'New Arrival', checked: isNewArrival, setter: setIsNewArrival },
            ].map((flag) => (
              <label key={flag.label} className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={flag.checked}
                  onChange={(e) => flag.setter(e.target.checked)}
                  className="accent-[#C7765E] w-4 h-4"
                />
                <span>{flag.label}</span>
              </label>
            ))}
          </div>

          {/* Colour Variations Section */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-serif text-xl text-[#0A0A0A]">
                  Colour Variations & Per-Shade Imagery
                </h3>
                <p className="text-xs text-[#555555]">
                  Assign separate studio images, stock, and optional shade pricing for each colour.
                </p>
              </div>
              <button
                type="button"
                onClick={addVariation}
                className="px-3.5 py-2 border border-[#0A0A0A] text-xs uppercase tracking-wider inline-flex items-center gap-1.5 hover:bg-[#FDF6F0] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Colour
              </button>
            </div>

            <div className="space-y-5">
              {variations.map((variation, idx) => (
                <div
                  key={variation.variationId}
                  className="border border-[#ECC8AE] bg-[#FDF6F0] p-5 space-y-4"
                >
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-xs font-medium uppercase tracking-wider text-[#4A4A4A]">
                      Variation {idx + 1} · {variation.colorName || 'Untitled Shade'}
                    </span>
                    {variations.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeVariation(idx)}
                        className="text-xs text-[#B42318] inline-flex items-center gap-1 hover:underline cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Remove Shade
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                    <div>
                      <label className="block text-[11px] uppercase tracking-wider text-[#4A4A4A] mb-1">
                        Colour Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={variation.colorName}
                        onChange={(e) =>
                          handleVariationChange(idx, 'colorName', e.target.value)
                        }
                        className="w-full border border-[#ECC8AE] bg-white px-3 py-2 text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] uppercase tracking-wider text-[#4A4A4A] mb-1">
                        Swatch Colour
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={variation.colorCode}
                          onChange={(e) =>
                            handleVariationChange(idx, 'colorCode', e.target.value)
                          }
                          className="w-9 h-9 border border-[#ECC8AE] bg-white p-0.5 cursor-pointer"
                        />
                        <input
                          type="text"
                          value={variation.colorCode}
                          onChange={(e) =>
                            handleVariationChange(idx, 'colorCode', e.target.value)
                          }
                          className="flex-1 border border-[#ECC8AE] bg-white px-2.5 py-2 text-xs font-mono"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] uppercase tracking-wider text-[#4A4A4A] mb-1">
                        Stock Qty *
                      </label>
                      <input
                        type="number"
                        min="0"
                        required
                        value={variation.stock}
                        onChange={(e) =>
                          handleVariationChange(idx, 'stock', Number(e.target.value))
                        }
                        className="w-full border border-[#ECC8AE] bg-white px-3 py-2 text-sm tabular-nums"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] uppercase tracking-wider text-[#4A4A4A] mb-1">
                        Override Price (₹)
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={variation.price || ''}
                        onChange={(e) =>
                          handleVariationChange(
                            idx,
                            'price',
                            e.target.value ? Number(e.target.value) : null
                          )
                        }
                        placeholder="Use base"
                        className="w-full border border-[#ECC8AE] bg-white px-3 py-2 text-sm tabular-nums"
                      />
                    </div>
                  </div>

                  {/* Per-Colour Image Gallery */}
                  <div className="space-y-3 pt-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] uppercase tracking-wider text-[#4A4A4A]">
                        Images for {variation.colorName} ({variation.images.length}/8)
                      </span>

                      <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#0A0A0A] text-white text-xs cursor-pointer hover:bg-[#C7765E]">
                        <Upload className="w-3.5 h-3.5" />
                        {uploadingVarId === variation.variationId
                          ? 'Uploading...'
                          : 'Upload to Firebase Storage'}
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          className="hidden"
                          onChange={(e) =>
                            void handleFileUpload(
                              idx,
                              variation.variationId,
                              e.target.files
                            )
                          }
                        />
                      </label>
                    </div>

                    {variation.images.length > 0 && (
                      <div className="flex flex-wrap gap-3">
                        {variation.images.map((imgUrl, imgIdx) => (
                          <div
                            key={`${variation.variationId}-${imgIdx}`}
                            className="relative w-24 h-20 border border-[#ECC8AE] bg-white group"
                          >
                            <LuxuryImage
                              src={imgUrl}
                              alt={`${variation.colorName} preview ${imgIdx + 1}`}
                              className="w-full h-full object-cover"
                            />
                            <button
                              type="button"
                              onClick={() => removeImageFromVariation(idx, imgIdx)}
                              aria-label="Remove image"
                              className="absolute top-1 right-1 w-5 h-5 bg-[#0A0A0A] text-white flex items-center justify-center opacity-85 hover:opacity-100 cursor-pointer"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={newImageInputs[variation.variationId] || ''}
                        onChange={(e) =>
                          setNewImageInputs((prev) => ({
                            ...prev,
                            [variation.variationId]: e.target.value,
                          }))
                        }
                        placeholder="Paste image URL (https://... or /src/assets/images/...)"
                        className="flex-1 border border-[#ECC8AE] bg-white px-3 py-1.5 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          addImageUrlToVariation(idx, variation.variationId)
                        }
                        className="px-3.5 py-1.5 border border-[#0A0A0A] text-xs uppercase tracking-wider bg-white hover:bg-[#ECC8AE]/40 cursor-pointer"
                      >
                        Add URL
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-[#ECC8AE] flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 border border-[#ECC8AE] text-xs uppercase tracking-widest cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-7 py-3 bg-[#C7765E] text-white text-xs font-medium uppercase tracking-widest hover:bg-[#0A0A0A] cursor-pointer disabled:opacity-60"
            >
              {saving ? 'Saving Product...' : isEditing ? 'Save Changes' : 'Create Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
