import { Link } from 'react-router-dom';
import { ArrowRight, Gift, Ribbon, ShieldCheck, Star, Truck } from 'lucide-react';
import { LuxuryImage } from '../components/LuxuryImage';
import { ProductCard } from '../components/ProductCard';
import { useStore } from '../contexts/StoreContext';
import { TESTIMONIAL_ITEMS } from '../data/seedCatalog';

export function HomePage() {
  const { publishedProducts, categories, settings } = useStore();

  const bestsellers = publishedProducts
    .filter((p) => p.isBestseller)
    .slice(0, 6);
  const newArrivals = publishedProducts
    .filter((p) => p.isNewArrival)
    .slice(0, 3);

  const displayedBestsellers =
    bestsellers.length > 0 ? bestsellers : publishedProducts.slice(0, 3);
  const displayedNewArrivals =
    newArrivals.length > 0 ? newArrivals : publishedProducts.slice(0, 3);

  const heroTitle =
    settings.heroHeadline &&
    settings.heroHeadline.trim().toLowerCase() !== 'spread love with gifts'
      ? settings.heroHeadline
      : 'Crafted with Tradition & Modern Style';

  const heroIntro =
    settings.heroSubheadline &&
    !settings.heroSubheadline.startsWith('Curated gift-ready leather handbags')
      ? settings.heroSubheadline
      : "Hadiyara celebrates the beauty of Indian craftsmanship with a thoughtfully curated collection of stylish bags. From elegant ethnic bags and fashionable handbags to college companions, playful kids' bags and everyday essentials, every design brings together tradition, creativity and modern style.";

  return (
    <div>
      {/* B. Hero Banner — Split Editorial Layout */}
      <section className="border-b border-[#ECC8AE] bg-[#FDF6F0]">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-5 px-6 sm:px-10 lg:px-12 py-14 lg:py-24 flex flex-col justify-center">
            <p className="text-xs tracking-[0.22em] uppercase text-[#A65B45] font-semibold mb-4">
              Indian Craftsmanship &amp; Modern Style
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-[54px] leading-[1.08] font-medium text-[#0A0A0A] mb-5">
              {heroTitle}
            </h1>
            <p className="text-[15px] sm:text-base text-[#4A4A4A] leading-[1.75] mb-8 max-w-lg">
              {heroIntro}
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <Link
                to="/shop"
                className="px-7 py-3.5 bg-[#C7765E] text-white text-xs font-medium tracking-[0.16em] uppercase hover:bg-[#0A0A0A] transition-colors inline-flex items-center gap-2.5 whitespace-nowrap shrink-0"
              >
                SHOP NOW
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="#collections"
                className="px-6 py-3.5 border border-[#0A0A0A] text-[#0A0A0A] text-xs font-medium tracking-[0.16em] uppercase hover:bg-[#ECC8AE]/50 transition-colors whitespace-nowrap shrink-0"
              >
                EXPLORE MORE
              </a>
            </div>
          </div>

          <div className="lg:col-span-7 min-h-[360px] lg:min-h-[600px] bg-[#ECC8AE]/30 overflow-hidden">
            <LuxuryImage
              src={settings.heroImageUrl}
              alt="Hadiyara luxury handbags and keepsake gift boxes campaign"
              className="w-full h-full object-cover object-center"
            />
          </div>
        </div>
      </section>

      {/* C. Shopping & Gifting Benefits */}
      <section className="border-b border-[#ECC8AE] bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-9">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            {[
              {
                icon: Gift,
                title: 'Complimentary Gift Box',
                desc: 'Every order ships in our peach blush keepsake box with tissue',
              },
              {
                icon: Ribbon,
                title: 'Custom Ribbon & Note',
                desc: 'Choose satin ribbon shade and include a personal card',
              },
              {
                icon: Truck,
                title: 'Express Gift Delivery',
                desc: `Free insured shipping over ₹${settings.freeShippingThreshold.toLocaleString('en-IN')}`,
              },
              {
                icon: ShieldCheck,
                title: 'Heirloom Quality',
                desc: 'Full-grain leather handbags, silk scarves & brass charms',
              },
            ].map((benefit) => {
              const Icon = benefit.icon;
              return (
                <div key={benefit.title} className="flex items-start gap-3.5">
                  <div className="w-10 h-10 border border-[#ECC8AE] bg-[#FDF6F0] flex items-center justify-center shrink-0 text-[#C7765E]">
                    <Icon className="w-4 h-4 stroke-[1.6]" />
                  </div>
                  <div>
                    <h2 className="font-serif text-lg font-medium text-[#0A0A0A] leading-tight">
                      {benefit.title}
                    </h2>
                    <p className="text-xs text-[#555555] mt-1 leading-relaxed">
                      {benefit.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* D. Shop by Gift Categories */}
      <section id="collections" className="py-16 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs tracking-[0.18em] uppercase text-[#A65B45] font-medium mb-2">
              Curated Keepsakes
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#0A0A0A]">
              Shop by Gift Categories
            </h2>
          </div>
          <Link
            to="/shop"
            className="text-xs tracking-[0.16em] uppercase text-[#0A0A0A] border-b border-[#C7765E] pb-0.5 hover:text-[#A65B45] transition-colors self-start sm:self-auto"
          >
            View All Gifts
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-6 sm:gap-8">
          {categories.slice(0, 6).map((category) => (
            <Link
              key={category.id}
              to={`/shop?category=${category.slug}`}
              className="group flex flex-col items-center text-center"
            >
              <div className="w-32 h-32 sm:w-36 sm:h-36 rounded-full overflow-hidden border border-[#ECC8AE] bg-[#FDF6F0] p-1.5 transition-transform duration-300 group-hover:-translate-y-1 group-hover:border-[#C7765E]">
                <div className="w-full h-full rounded-full overflow-hidden">
                  <LuxuryImage
                    src={category.imageUrl}
                    alt={category.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
              </div>
              <span className="mt-4 font-serif text-lg text-[#0A0A0A] group-hover:text-[#A65B45] transition-colors">
                {category.name}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* E. Bestselling Gifts */}
      <section className="py-16 sm:py-20 bg-[#FDF6F0] border-y border-[#ECC8AE]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs tracking-[0.18em] uppercase text-[#A65B45] font-medium mb-2">
                Most Gifted
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#0A0A0A]">
                Bestselling Gifts & Handbags
              </h2>
            </div>
            <Link
              to="/shop?sort=popularity"
              className="text-xs tracking-[0.16em] uppercase text-[#0A0A0A] border-b border-[#C7765E] pb-0.5 hover:text-[#A65B45] transition-colors self-start sm:self-auto"
            >
              Shop Bestsellers
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {displayedBestsellers.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* F. Editorial Promotional Banner */}
      <section className="relative min-h-[420px] sm:min-h-[480px] flex items-center overflow-hidden bg-[#0A0A0A]">
        <LuxuryImage
          src={settings.promoImageUrl}
          alt={settings.promoHeadline}
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0A0A0A]/85 via-[#0A0A0A]/55 to-transparent" />
        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-16">
          <div className="max-w-xl text-white">
            <p className="text-xs tracking-[0.22em] uppercase text-[#ECC8AE] font-medium mb-3">
              Signature Hadiyara Presentation
            </p>
            <h2 className="font-serif text-4xl sm:text-5xl font-medium leading-[1.1] mb-4">
              {settings.promoHeadline}
            </h2>
            <p className="text-sm sm:text-base text-white/85 leading-relaxed mb-8">
              {settings.promoSubheadline}
            </p>
            <Link
              to="/shop?category=gift-boxes"
              className="inline-flex items-center gap-2.5 px-7 py-3.5 bg-[#C7765E] text-white text-xs font-medium tracking-[0.16em] uppercase hover:bg-white hover:text-[#0A0A0A] transition-colors"
            >
              Shop Gift Boxes
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* G. New Arrivals */}
      <section className="py-16 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs tracking-[0.18em] uppercase text-[#A65B45] font-medium mb-2">
              Fresh Gift Releases
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#0A0A0A]">
              New Arrivals
            </h2>
          </div>
          <Link
            to="/shop?sort=newest"
            className="text-xs tracking-[0.16em] uppercase text-[#0A0A0A] border-b border-[#C7765E] pb-0.5 hover:text-[#A65B45] transition-colors self-start sm:self-auto"
          >
            Explore New Arrivals
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {displayedNewArrivals.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* H. Customer Testimonials */}
      <section className="py-16 sm:py-20 bg-[#ECC8AE]/30 border-y border-[#ECC8AE]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-xs tracking-[0.18em] uppercase text-[#A65B45] font-medium mb-2">
              Gifting Stories
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#0A0A0A]">
              Spread Love with Every Box
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {TESTIMONIAL_ITEMS.map((item) => (
              <blockquote
                key={item.id}
                className="bg-white border border-[#ECC8AE] p-7 flex flex-col justify-between gap-6"
              >
                <div>
                  <div className="flex items-center gap-1 text-[#C7765E] mb-4" aria-label={`${item.rating} out of 5 stars`}>
                    {Array.from({ length: item.rating }).map((_, idx) => (
                      <Star key={idx} className="w-3.5 h-3.5 fill-current" />
                    ))}
                  </div>
                  <p className="text-sm text-[#333333] leading-relaxed">
                    "{item.quote}"
                  </p>
                </div>

                <div className="flex items-center gap-3.5 pt-4 border-t border-[#ECC8AE]/60">
                  <div className="w-11 h-11 rounded-full overflow-hidden border border-[#ECC8AE] shrink-0">
                    <LuxuryImage
                      src={item.avatar}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <p className="font-serif text-lg text-[#0A0A0A] leading-none">
                      {item.name}
                    </p>
                    <p className="text-xs text-[#666666] mt-1">{item.location}</p>
                  </div>
                </div>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* I. Brand Story */}
      <section className="py-16 sm:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-6 aspect-[4/3] bg-[#FDF6F0] border border-[#ECC8AE] overflow-hidden">
            <LuxuryImage
              src={settings.storyImageUrl}
              alt="Hadiyara signature gift wrapping and leather atelier"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-6">
            <p className="text-xs tracking-[0.18em] uppercase text-[#A65B45] font-medium mb-3">
              The Hadiyara Gifting Ritual
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#0A0A0A] mb-5">
              {settings.storyHeadline}
            </h2>
            <p className="text-[15px] text-[#4A4A4A] leading-relaxed mb-8">
              {settings.storyText}
            </p>
            <Link
              to="/about"
              className="inline-flex items-center gap-2.5 px-7 py-3.5 border border-[#0A0A0A] text-[#0A0A0A] text-xs font-medium tracking-[0.16em] uppercase hover:bg-[#C7765E] hover:border-[#C7765E] hover:text-white transition-colors"
            >
              Explore Our Story
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
