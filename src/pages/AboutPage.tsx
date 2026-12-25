import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { LuxuryImage } from '../components/LuxuryImage';
import { useStore } from '../contexts/StoreContext';

export function AboutPage() {
  const { settings } = useStore();

  return (
    <div>
      <section className="border-b border-[#ECC8AE] bg-[#FDF6F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6">
            <p className="text-xs tracking-[0.2em] uppercase text-[#A65B45] font-medium mb-3">
              {settings.brandTagline || 'Crafted Bags for Everyday Style'}
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl text-[#0A0A0A] leading-tight mb-5">
              {settings.storyHeadline}
            </h1>
            <p className="text-base text-[#4A4A4A] leading-relaxed mb-8">
              {settings.storyText}
            </p>
            <Link
              to="/shop"
              className="inline-flex items-center gap-2.5 px-7 py-3.5 bg-[#C7765E] text-white text-xs font-medium tracking-[0.16em] uppercase hover:bg-[#0A0A0A]"
            >
              Shop Bag Collection
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="lg:col-span-6 aspect-[4/3] border border-[#ECC8AE] overflow-hidden">
            <LuxuryImage
              src={settings.storyImageUrl}
              alt="Hadiyara handcrafted bags studio in Hatipole, Udaipur"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      <section id="shipping" className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 space-y-10">
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-xs tracking-[0.18em] uppercase text-[#A65B45] font-medium mb-2">
            Hadiyara Promises
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl text-[#0A0A0A]">
            Craftsmanship, Quality &amp; Delivery
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="border border-[#ECC8AE] bg-white p-7">
            <h3 className="font-serif text-2xl text-[#0A0A0A] mb-3">
              Durable Everyday Craft
            </h3>
            <p className="text-sm text-[#4A4A4A] leading-relaxed">
              Every tote bag, handbag, shoulder bag, and travel duffel is made with reinforced stitching, smooth zippers, and protective cotton dust bags.
            </p>
          </div>

          <div className="border border-[#ECC8AE] bg-white p-7">
            <h3 className="font-serif text-2xl text-[#0A0A0A] mb-3">
              Insured Express Shipping
            </h3>
            <p className="text-sm text-[#4A4A4A] leading-relaxed">
              Orders above ₹{settings.freeShippingThreshold.toLocaleString('en-IN')} ship complimentary via insured courier across India within 3–6 business days.
            </p>
          </div>

          <div className="border border-[#ECC8AE] bg-white p-7">
            <h3 className="font-serif text-2xl text-[#0A0A0A] mb-3">
              14-Day Easy Returns
            </h3>
            <p className="text-sm text-[#4A4A4A] leading-relaxed">
              Unused bags in original packaging and dust bags are eligible for easy pickup and full refund or shade exchange within 14 days. See our{' '}
              <Link to="/terms" className="text-[#A65B45] underline">
                Terms &amp; Conditions
              </Link>.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
