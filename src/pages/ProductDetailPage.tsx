import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Check,
  ChevronRight,
  Gift,
  Heart,
  Minus,
  Plus,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from 'lucide-react';
import { LuxuryImage } from '../components/LuxuryImage';
import { ProductCard } from '../components/ProductCard';
import { useAuth } from '../contexts/AuthContext';
import { useStore } from '../contexts/StoreContext';
import { RIBBON_SHADES } from '../data/seedCatalog';
import { formatCurrency, getVariationEffectivePrice } from '../lib/formatters';

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { publishedProducts, addToCart, giftOptions, setGiftOptions, settings } = useStore();
  const { wishlistIds, toggleWishlist } = useAuth();

  const product = useMemo(
    () => publishedProducts.find((p) => p.slug === slug || p.id === slug),
    [publishedProducts, slug]
  );

  const [selectedVariationIdx, setSelectedVariationIdx] = useState(0);
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setSelectedVariationIdx(0);
    setSelectedImageIdx(0);
    setQuantity(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [slug]);

  if (!product) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-24 text-center">
        <h1 className="font-serif text-4xl text-[#0A0A0A] mb-3">
          Gift Piece Not Found
        </h1>
        <p className="text-sm text-[#555555] mb-8">
          This piece may have been archived or moved to a seasonal Hadiyara edit.
        </p>
        <Link
          to="/shop"
          className="px-7 py-3.5 bg-[#C7765E] text-white text-xs font-medium tracking-widest uppercase hover:bg-[#0A0A0A]"
        >
          Return to Shop
        </Link>
      </div>
    );
  }

  const variations = product.variations || [];
  const activeVariation = variations[selectedVariationIdx] || variations[0];
  const galleryImages =
    activeVariation?.images?.length > 0 ? activeVariation.images : [''];
  const mainImage = galleryImages[selectedImageIdx] || galleryImages[0] || '';
  const pricing = getVariationEffectivePrice(product, activeVariation);
  const stock = activeVariation?.stock ?? 0;
  const isWishlisted = wishlistIds.includes(product.id);

  const relatedProducts = publishedProducts
    .filter((p) => p.id !== product.id)
    .slice(0, 3);

  const handleVariationSelect = (idx: number) => {
    setSelectedVariationIdx(idx);
    setSelectedImageIdx(0);
    setQuantity(1);
  };

  const handleBuyNow = () => {
    if (!activeVariation || stock <= 0) return;
    addToCart(product, activeVariation, quantity);
    navigate('/checkout');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#666666] mb-8">
        <Link to="/" className="hover:text-[#0A0A0A]">Home</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link to="/shop" className="hover:text-[#0A0A0A]">Shop Gifts</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-[#0A0A0A] truncate">{product.name}</span>
      </nav>

      {/* Main Split Module */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        {/* Left: Variation-Driven Image Gallery */}
        <div className="lg:col-span-7 lg:sticky lg:top-28 space-y-4">
          <div className="aspect-[4/3] bg-[#FDF6F0] border border-[#ECC8AE] overflow-hidden">
            <LuxuryImage
              src={mainImage}
              alt={`${product.name} in ${activeVariation?.colorName || ''}`}
              fallbackTitle={product.name}
              className="w-full h-full object-cover"
            />
          </div>

          {galleryImages.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {galleryImages.map((imgUrl, idx) => (
                <button
                  key={`${activeVariation?.variationId}-img-${idx}`}
                  type="button"
                  onClick={() => setSelectedImageIdx(idx)}
                  className={`aspect-[4/3] bg-[#FDF6F0] border overflow-hidden cursor-pointer ${
                    idx === selectedImageIdx
                      ? 'border-[#C7765E] ring-1 ring-[#C7765E]'
                      : 'border-[#ECC8AE] opacity-75 hover:opacity-100'
                  }`}
                >
                  <LuxuryImage
                    src={imgUrl}
                    alt={`${product.name} ${activeVariation?.colorName} view ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Contiguous Purchase & Gifting Module */}
        <div className="lg:col-span-5 space-y-6">
          <div className="pb-6 border-b border-[#ECC8AE]">
            <div className="flex items-center justify-between gap-4 mb-2">
              <p className="text-xs tracking-[0.18em] uppercase text-[#A65B45] font-medium">
                {product.categoryName}
                {product.occasion ? ` · ${product.occasion}` : ''}
              </p>
              <button
                type="button"
                onClick={() => void toggleWishlist(product.id)}
                className="inline-flex items-center gap-1.5 text-xs text-[#4A4A4A] hover:text-[#C7765E] cursor-pointer"
              >
                <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-[#C7765E] text-[#C7765E]' : ''}`} />
                {isWishlisted ? 'Saved' : 'Save'}
              </button>
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#0A0A0A] leading-tight mb-3">
              {product.name}
            </h1>

            <div className="flex items-baseline gap-3 tabular-nums">
              <span className="text-2xl font-semibold text-[#0A0A0A]">
                {formatCurrency(pricing.active)}
              </span>
              {pricing.sale && (
                <>
                  <span className="text-base text-[#777777] line-through">
                    {formatCurrency(pricing.regular)}
                  </span>
                  <span className="text-xs text-[#A65B45] font-medium">
                    Save {formatCurrency(pricing.regular - pricing.sale)}
                  </span>
                </>
              )}
            </div>
            <p className="text-xs text-[#666666] mt-1">
              Inclusive of taxes & signature keepsake box presentation
            </p>
          </div>

          <p className="text-sm text-[#333333] leading-relaxed">
            {product.description}
          </p>

          {/* Colour Variation Selector */}
          <div className="py-5 border-y border-[#ECC8AE]">
            <div className="flex items-center justify-between text-xs mb-3">
              <span className="text-[#555555] uppercase tracking-wider">
                Selected Shade:{' '}
                <strong className="text-[#0A0A0A] font-semibold">
                  {activeVariation?.colorName}
                </strong>
              </span>
              <span
                className={`tabular-nums font-medium ${
                  stock === 0
                    ? 'text-[#B42318]'
                    : stock <= 5
                      ? 'text-[#A65B45]'
                      : 'text-[#0A0A0A]'
                }`}
              >
                {stock === 0
                  ? 'Out of Stock'
                  : stock <= 5
                    ? `Only ${stock} left`
                    : `In Stock (${stock} available)`}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {variations.map((variation, idx) => {
                const selected = idx === selectedVariationIdx;
                return (
                  <button
                    key={variation.variationId}
                    type="button"
                    onClick={() => handleVariationSelect(idx)}
                    aria-label={`Choose colour ${variation.colorName}`}
                    aria-pressed={selected}
                    className={`flex items-center gap-2.5 px-3.5 py-2 border text-xs transition-all cursor-pointer ${
                      selected
                        ? 'border-[#C7765E] bg-[#FDF6F0] text-[#0A0A0A] font-medium'
                        : 'border-[#ECC8AE] bg-white text-[#4A4A4A] hover:border-[#0A0A0A]'
                    }`}
                  >
                    <span
                      className="w-4 h-4 rounded-full border border-[#0A0A0A]/25"
                      style={{ backgroundColor: variation.colorCode }}
                    />
                    <span>{variation.colorName}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Gift Personalization Panel */}
          <div className="p-5 bg-[#FDF6F0] border border-[#ECC8AE] space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Gift className="w-4 h-4 text-[#C7765E]" />
                <span className="font-serif text-lg text-[#0A0A0A]">
                  Hadiyara Gift Personalization
                </span>
              </div>
              <span className="text-[11px] uppercase tracking-wider text-[#A65B45] font-medium">
                Complimentary
              </span>
            </div>

            <label className="flex items-center gap-2.5 text-xs text-[#0A0A0A] cursor-pointer">
              <input
                type="checkbox"
                checked={giftOptions.isGiftWrapped}
                onChange={(e) => setGiftOptions({ isGiftWrapped: e.target.checked })}
                className="accent-[#C7765E] w-4 h-4"
              />
              <span>Wrap inside Hadiyara peach & white keepsake gift box</span>
            </label>

            {giftOptions.isGiftWrapped && (
              <div className="space-y-3 pt-1">
                <div>
                  <span className="block text-[11px] uppercase tracking-wider text-[#555555] mb-2">
                    Satin Ribbon Shade: <strong className="text-[#0A0A0A]">{giftOptions.ribbonColor}</strong>
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {RIBBON_SHADES.map((shade) => {
                      const active = giftOptions.ribbonColor === shade.name;
                      return (
                        <button
                          key={shade.name}
                          type="button"
                          onClick={() => setGiftOptions({ ribbonColor: shade.name })}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs border cursor-pointer ${
                            active
                              ? 'border-[#0A0A0A] bg-white text-[#0A0A0A] font-medium'
                              : 'border-[#ECC8AE] bg-white/70 text-[#4A4A4A] hover:border-[#C7765E]'
                          }`}
                        >
                          <span
                            className="w-3 h-3 rounded-full border border-[#0A0A0A]/25"
                            style={{ backgroundColor: shade.hex }}
                          />
                          {shade.name}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#555555] mb-1.5">
                    Personal Gift Card Message (Optional)
                  </label>
                  <textarea
                    rows={2}
                    maxLength={400}
                    value={giftOptions.giftMessage}
                    onChange={(e) => setGiftOptions({ giftMessage: e.target.value })}
                    placeholder="Write a note to print on our gold-embossed Hadiyara card..."
                    className="w-full border border-[#ECC8AE] bg-white px-3 py-2 text-xs text-[#0A0A0A] placeholder:text-[#777777] focus:outline-none focus:border-[#C7765E]"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Quantity & Actions */}
          <div className="space-y-3">
            <div className="flex items-center gap-4">
              <span className="text-xs uppercase tracking-wider text-[#4A4A4A]">Quantity</span>
              <div className="flex items-center border border-[#0A0A0A]/25">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="w-10 h-10 flex items-center justify-center text-[#0A0A0A] hover:bg-[#FDF6F0] cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-12 text-center text-sm font-medium tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(Math.max(1, stock), q + 1))}
                  aria-label="Increase quantity"
                  className="w-10 h-10 flex items-center justify-center text-[#0A0A0A] hover:bg-[#FDF6F0] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                disabled={stock <= 0}
                onClick={() => {
                  if (activeVariation) {
                    addToCart(product, activeVariation, quantity);
                  }
                }}
                className="h-12 bg-[#C7765E] text-white text-xs font-medium tracking-[0.16em] uppercase hover:bg-[#0A0A0A] transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:bg-[#CCCCCC] disabled:text-[#666666] disabled:cursor-not-allowed"
              >
                <ShoppingBag className="w-4 h-4" />
                {stock > 0 ? 'Add Gift to Bag' : 'Sold Out'}
              </button>
              <button
                type="button"
                disabled={stock <= 0}
                onClick={handleBuyNow}
                className="h-12 border border-[#0A0A0A] text-[#0A0A0A] text-xs font-medium tracking-[0.16em] uppercase hover:bg-[#ECC8AE]/50 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Buy Now
              </button>
            </div>
          </div>

          {/* Specifications */}
          <div className="pt-4 space-y-4 border-t border-[#ECC8AE] text-sm">
            <div>
              <h2 className="font-serif text-lg text-[#0A0A0A] mb-1">
                Material & Presentation
              </h2>
              <p className="text-[#4A4A4A]">{product.material}</p>
            </div>
            <div>
              <h2 className="font-serif text-lg text-[#0A0A0A] mb-1">
                Dimensions
              </h2>
              <p className="text-[#4A4A4A] tabular-nums">{product.dimensions}</p>
            </div>
            {product.careInstructions && (
              <div>
                <h2 className="font-serif text-lg text-[#0A0A0A] mb-1">
                  Care Instructions
                </h2>
                <p className="text-[#4A4A4A]">{product.careInstructions}</p>
              </div>
            )}

            <div className="pt-4 border-t border-[#ECC8AE]/60 space-y-2.5 text-xs text-[#4A4A4A]">
              <p className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-[#C7765E]" />
                Free insured delivery above ₹{settings.freeShippingThreshold.toLocaleString('en-IN')}
              </p>
              <p className="flex items-center gap-2">
                <RefreshCw className="w-4 h-4 text-[#C7765E]" />
                14-day effortless returns in original Hadiyara keepsake box
              </p>
              <p className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#C7765E]" />
                2-year hardware and stitch craftsmanship warranty
              </p>
              <p className="flex items-center gap-2">
                <Check className="w-4 h-4 text-[#C7765E]" />
                Gift-ready in signature Hadiyara dust bag, box & satin ribbon
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-20 pt-14 border-t border-[#ECC8AE]">
          <div className="flex items-end justify-between mb-8">
            <div>
              <p className="text-xs tracking-[0.18em] uppercase text-[#A65B45] font-medium mb-2">
                Thoughtful Pairings
              </p>
              <h2 className="font-serif text-3xl text-[#0A0A0A]">
                More Gifts to Cherish
              </h2>
            </div>
            <Link
              to="/shop"
              className="text-xs tracking-[0.16em] uppercase text-[#0A0A0A] border-b border-[#C7765E] pb-0.5 hover:text-[#A65B45]"
            >
              View All
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
