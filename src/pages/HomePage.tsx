import { Link } from 'react-router-dom';
import { ArrowRight, PackageCheck, RefreshCw, ShieldCheck, Star, Truck } from 'lucide-react';
import { HeroSlider } from '../components/HeroSlider';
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

  return (
    <div>
      {/* B. Hero Slider — 6 Editorial Promotional Slides */}
      <HeroSlider />

      {/* C. Shopping Benefits */}
      <section className="border-b border-[#ECC8AE] bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-9">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            {[
              {
                icon: ShieldCheck,
                title: 'Crafted Quality',
                desc: 'Durable full-grain leather, reinforced stitching & brass hardware',
              },
              {
                icon: PackageCheck,
                title: 'Dust Bag Included',
                desc: 'Every bag ships protected in a breathable cotton dust bag',
              },
              {
                icon: Truck,
                title: 'Express Delivery',
                desc: `Free insured shipping over ₹${settings.freeShippingThreshold.toLocaleString('en-IN')}`,
              },
              {
                icon: RefreshCw,
                title: '14-Day Easy Returns',
                desc: 'Hassle-free doorstep pickup for unused bags in original packaging',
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

      {/* D. Shop by Bag Category */}
      <section id="collections" className="py-16 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs tracking-[0.18em] uppercase text-[#A65B45] font-medium mb-2">
              Curated Silhouettes
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#0A0A0A]">
              Shop by Bag Category
            </h2>
          </div>
          <Link
            to="/shop"
            className="text-xs tracking-[0.16em] uppercase text-[#0A0A0A] border-b border-[#C7765E] pb-0.5 hover:text-[#A65B45] transition-colors self-start sm:self-auto"
          >
            View All Bags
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

      {/* E. Bestselling Bags */}
      <section className="py-16 sm:py-20 bg-[#FDF6F0] border-y border-[#ECC8AE]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs tracking-[0.18em] uppercase text-[#A65B45] font-medium mb-2">
                Most Popular
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#0A0A0A]">
                Bestselling Bags &amp; Handbags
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
              Hadiyara Everyday &amp; Travel Edit
            </p>
            <h2 className="font-serif text-4xl sm:text-5xl font-medium leading-[1.1] mb-4">
              {settings.promoHeadline}
            </h2>
            <p className="text-sm sm:text-base text-white/85 leading-relaxed mb-8">
              {settings.promoSubheadline}
            </p>
            <Link
              to="/shop?category=travel-bags"
              className="inline-flex items-center gap-2.5 px-7 py-3.5 bg-[#C7765E] text-white text-xs font-medium tracking-[0.16em] uppercase hover:bg-white hover:text-[#0A0A0A] transition-colors"
            >
              Shop Travel &amp; Tote Bags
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
              Latest Bag Releases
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
              Customer Reviews
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#0A0A0A]">
              Carried &amp; Loved Across India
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
              alt="Hadiyara handcrafted bags studio in Hatipole, Udaipur"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-6">
            <p className="text-xs tracking-[0.18em] uppercase text-[#A65B45] font-medium mb-3">
              Hatipole, Udaipur Craftsmanship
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
