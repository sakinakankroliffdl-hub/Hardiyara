import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Gift, Minus, Plus, ShoppingBag, Tag, Trash2, X } from 'lucide-react';
import { LuxuryImage } from '../components/LuxuryImage';
import { useStore } from '../contexts/StoreContext';
import { RIBBON_SHADES } from '../data/seedCatalog';
import { formatCurrency } from '../lib/formatters';

export function CartPage() {
  const navigate = useNavigate();
  const {
    cart,
    giftOptions,
    setGiftOptions,
    updateCartQuantity,
    removeFromCart,
    subtotal,
    discountAmount,
    shippingFee,
    totalAmount,
    appliedCoupon,
    couponError,
    applyCoupon,
    removeCoupon,
  } = useStore();

  const [couponInput, setCouponInput] = useState('');
  const [applying, setApplying] = useState(false);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setApplying(true);
    const ok = await applyCoupon(couponInput);
    if (ok) setCouponInput('');
    setApplying(false);
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center">
        <ShoppingBag className="w-12 h-12 stroke-[1.2] text-[#C7765E] mx-auto mb-5" />
        <h1 className="font-serif text-4xl text-[#0A0A0A] mb-3">
          Your Gift Bag is Empty
        </h1>
        <p className="text-sm text-[#555555] mb-8 max-w-md mx-auto">
          Discover curated handbag gift boxes, leather cardholder & charm duos, and evening clutches ready to celebrate every milestone.
        </p>
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 px-8 py-3.5 bg-[#C7765E] text-white text-xs font-medium tracking-[0.16em] uppercase hover:bg-[#0A0A0A]"
        >
          Explore Gifts
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="pb-6 border-b border-[#ECC8AE] flex items-end justify-between">
        <div>
          <p className="text-xs tracking-[0.18em] uppercase text-[#A65B45] font-medium mb-2">
            Order Review
          </p>
          <h1 className="font-serif text-4xl text-[#0A0A0A]">Your Gift Bag</h1>
        </div>
        <Link
          to="/shop"
          className="text-xs uppercase tracking-[0.16em] text-[#0A0A0A] border-b border-[#C7765E] pb-0.5 hover:text-[#A65B45]"
        >
          Continue Shopping
        </Link>
      </div>

      <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Cart Items + Gift Personalization */}
        <div className="lg:col-span-8 space-y-8">
          <div className="divide-y divide-[#ECC8AE] border-t border-b border-[#ECC8AE]">
            {cart.map((item) => (
              <div
                key={`${item.productId}-${item.variationId}`}
                className="py-6 flex flex-col sm:flex-row gap-5 sm:items-center"
              >
                <Link
                  to={`/product/${item.slug}`}
                  className="w-28 h-24 bg-[#FDF6F0] border border-[#ECC8AE] shrink-0 overflow-hidden"
                >
                  <LuxuryImage
                    src={item.imageUrl}
                    alt={`${item.productName} in ${item.colorName}`}
                    className="w-full h-full object-cover"
                  />
                </Link>

                <div className="flex-1 min-w-0">
                  <Link
                    to={`/product/${item.slug}`}
                    className="font-serif text-xl text-[#0A0A0A] hover:text-[#A65B45]"
                  >
                    {item.productName}
                  </Link>
                  <div className="mt-1.5 flex items-center gap-2 text-xs text-[#4A4A4A]">
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-[#0A0A0A]/25"
                      style={{ backgroundColor: item.colorCode }}
                    />
                    <span>Shade: {item.colorName}</span>
                  </div>
                  <p className="mt-1.5 text-sm text-[#555555] tabular-nums">
                    Unit Price: {formatCurrency(item.price)}
                  </p>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-6">
                  <div className="flex items-center border border-[#0A0A0A]/25">
                    <button
                      type="button"
                      onClick={() =>
                        updateCartQuantity(item.productId, item.variationId, item.quantity - 1)
                      }
                      className="w-9 h-9 flex items-center justify-center hover:bg-[#FDF6F0] cursor-pointer"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-10 text-center text-sm font-medium tabular-nums">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateCartQuantity(item.productId, item.variationId, item.quantity + 1)
                      }
                      className="w-9 h-9 flex items-center justify-center hover:bg-[#FDF6F0] cursor-pointer"
                      aria-label="Increase quantity"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <span className="text-base font-semibold text-[#0A0A0A] tabular-nums min-w-[90px] text-right">
                    {formatCurrency(item.price * item.quantity)}
                  </span>

                  <button
                    type="button"
                    onClick={() => removeFromCart(item.productId, item.variationId)}
                    aria-label="Remove item"
                    className="p-2 text-[#666666] hover:text-[#B42318] cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Gift Wrap & Note Editor */}
          <div className="p-6 bg-[#FDF6F0] border border-[#ECC8AE] space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl text-[#0A0A0A] flex items-center gap-2">
                <Gift className="w-5 h-5 text-[#C7765E]" />
                Gift Wrapping & Message Card
              </h2>
              <span className="text-xs uppercase tracking-wider text-[#A65B45] font-medium">
                Complimentary
              </span>
            </div>

            <label className="flex items-center gap-2.5 text-sm text-[#0A0A0A] cursor-pointer">
              <input
                type="checkbox"
                checked={giftOptions.isGiftWrapped}
                onChange={(e) => setGiftOptions({ isGiftWrapped: e.target.checked })}
                className="accent-[#C7765E] w-4 h-4"
              />
              <span>Include Hadiyara peach & white keepsake gift box with satin ribbon</span>
            </label>

            {giftOptions.isGiftWrapped && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
                <div>
                  <span className="block text-xs uppercase tracking-wider text-[#555555] mb-2">
                    Select Satin Ribbon Shade
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {RIBBON_SHADES.map((shade) => {
                      const active = giftOptions.ribbonColor === shade.name;
                      return (
                        <button
                          key={shade.name}
                          type="button"
                          onClick={() => setGiftOptions({ ribbonColor: shade.name })}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs border cursor-pointer ${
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
                  <label className="block text-xs uppercase tracking-wider text-[#555555] mb-1.5">
                    Personal Gift Card Note (Optional)
                  </label>
                  <textarea
                    rows={3}
                    maxLength={400}
                    value={giftOptions.giftMessage}
                    onChange={(e) => setGiftOptions({ giftMessage: e.target.value })}
                    placeholder="Write a warm note for your recipient..."
                    className="w-full border border-[#ECC8AE] bg-white px-3 py-2 text-sm text-[#0A0A0A] placeholder:text-[#777777] focus:outline-none focus:border-[#C7765E]"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Summary Panel */}
        <div className="lg:col-span-4 bg-[#FDF6F0] border border-[#ECC8AE] p-6 sm:p-7 space-y-5">
          <h2 className="font-serif text-2xl text-[#0A0A0A] pb-4 border-b border-[#ECC8AE]">
            Order Summary
          </h2>

          {/* Coupon Form */}
          <div className="space-y-2">
            <label className="text-xs uppercase tracking-wider text-[#4A4A4A] block">
              Promotional Code
            </label>
            {appliedCoupon ? (
              <div className="flex items-center justify-between px-3.5 py-2.5 bg-white border border-[#C7765E] text-xs">
                <span className="flex items-center gap-2 text-[#A65B45] font-medium">
                  <Tag className="w-3.5 h-3.5" />
                  {appliedCoupon.code} applied
                </span>
                <button
                  type="button"
                  onClick={removeCoupon}
                  className="text-[#555555] hover:text-[#0A0A0A] cursor-pointer"
                  aria-label="Remove coupon"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <form onSubmit={handleApplyCoupon} className="flex gap-2">
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="Try HADIYARA10"
                  className="flex-1 bg-white border border-[#ECC8AE] px-3 py-2 text-sm uppercase focus:outline-none focus:border-[#C7765E]"
                />
                <button
                  type="submit"
                  disabled={applying}
                  className="px-4 py-2 bg-[#0A0A0A] text-white text-xs uppercase tracking-wider hover:bg-[#C7765E] cursor-pointer disabled:opacity-50"
                >
                  Apply
                </button>
              </form>
            )}
            {couponError && <p className="text-xs text-[#B42318]">{couponError}</p>}
          </div>

          <div className="space-y-3 pt-2 border-t border-[#ECC8AE] text-sm">
            <div className="flex justify-between text-[#4A4A4A]">
              <span>Subtotal</span>
              <span className="tabular-nums text-[#0A0A0A] font-medium">
                {formatCurrency(subtotal)}
              </span>
            </div>
            <div className="flex justify-between text-[#4A4A4A]">
              <span>Signature Gift Box</span>
              <span className="text-[#A65B45] font-medium">
                {giftOptions.isGiftWrapped ? 'Complimentary' : 'Standard'}
              </span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-[#A65B45] font-medium">
                <span>Discount</span>
                <span className="tabular-nums">-{formatCurrency(discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between text-[#4A4A4A]">
              <span>Express Shipping</span>
              <span className="tabular-nums">
                {shippingFee === 0 ? 'Complimentary' : formatCurrency(shippingFee)}
              </span>
            </div>
            <div className="pt-3 border-t border-[#ECC8AE] flex justify-between text-base font-semibold text-[#0A0A0A]">
              <span>Total Payable</span>
              <span className="tabular-nums">{formatCurrency(totalAmount)}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate('/checkout')}
            className="w-full py-3.5 bg-[#C7765E] text-white text-xs font-medium tracking-[0.16em] uppercase hover:bg-[#0A0A0A] transition-colors cursor-pointer"
          >
            Proceed to Checkout
          </button>
        </div>
      </div>
    </div>
  );
}
