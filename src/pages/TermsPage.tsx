import { Link } from 'react-router-dom';
import { useStore } from '../contexts/StoreContext';

export function TermsPage() {
  const { settings } = useStore();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
      <div className="mb-10 pb-8 border-b border-[#ECC8AE]">
        <p className="text-xs tracking-[0.2em] uppercase text-[#A65B45] font-medium mb-2">
          Hadiyara Policies
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl text-[#0A0A0A] mb-3">
          Terms &amp; Conditions
        </h1>
        <p className="text-sm text-[#4A4A4A]">
          Please read these Terms and Conditions carefully before using hadiyara.com or placing an order with Hadiyara.
        </p>
      </div>

      <div className="space-y-8 text-sm sm:text-[15px] text-[#333333] leading-relaxed">
        <section>
          <h2 className="font-serif text-2xl text-[#0A0A0A] mb-2">1. General Overview</h2>
          <p>
            This website (<strong>hadiyara.com</strong>) is operated by <strong>{settings.brandName}</strong>, located at{' '}
            {settings.atelierAddress || '52, Inside Hatipole, Near Bheru Ji Mandir, Udaipur, Rajasthan 313001'}. By
            accessing our storefront or purchasing our bags, you agree to be bound by these Terms &amp; Conditions.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-2xl text-[#0A0A0A] mb-2">2. Products, Materials &amp; Pricing</h2>
          <p>
            We take great care to display accurate product photographs, dimensions, and colour descriptions for all tote
            bags, handbags, shoulder bags, sling bags, clutches, and travel bags. Minor variations in grain, texture, or
            hardware tone may occur due to screen settings and the natural character of handcrafted materials. All
            prices are listed in Indian Rupees (INR) and are subject to change without prior notice.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-2xl text-[#0A0A0A] mb-2">3. Orders &amp; Payments</h2>
          <p>
            Orders can be placed online using UPI, debit/credit cards, net banking via Razorpay, or Cash on Delivery
            (where available). An order is confirmed only after payment authorization or Cash on Delivery verification.
            We reserve the right to cancel any order in case of stock unavailability, pricing errors, or suspected
            fraudulent activity, with a full refund issued for prepaid orders.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-2xl text-[#0A0A0A] mb-2">4. Shipping &amp; Delivery</h2>
          <p>
            In-stock bags are dispatched within 1–2 business days from Udaipur, Rajasthan. Standard delivery across India
            typically takes 3–6 business days depending on your pin code. Orders above ₹
            {settings.freeShippingThreshold.toLocaleString('en-IN')} qualify for complimentary insured shipping.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-2xl text-[#0A0A0A] mb-2">5. Returns, Exchanges &amp; Cancellations</h2>
          <p>
            Orders may be cancelled before dispatch by contacting us at{' '}
            <a href={`mailto:${settings.supportEmail}`} className="text-[#A65B45] underline">
              {settings.supportEmail}
            </a>{' '}
            or{' '}
            <a href="tel:+916377506704" className="text-[#A65B45] underline">
              {settings.supportPhone}
            </a>
            . Unused bags with original tags, dust bags, and packaging intact are eligible for return or exchange within
            14 days of delivery. Items showing signs of wear, damage after delivery, or missing original packaging are
            not eligible for return.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-2xl text-[#0A0A0A] mb-2">6. Intellectual Property</h2>
          <p>
            All brand names, logos, product designs, photographs, and written content on this website are the property
            of Hadiyara and may not be copied, reproduced, or used commercially without written permission.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-2xl text-[#0A0A0A] mb-2">7. Governing Law &amp; Jurisdiction</h2>
          <p>
            These Terms &amp; Conditions are governed by the laws of India. Any disputes arising from your use of this
            website or purchases made through it shall be subject to the exclusive jurisdiction of the courts in
            Udaipur, Rajasthan.
          </p>
        </section>

        <section className="border border-[#ECC8AE] bg-[#FDF6F0] p-6">
          <h2 className="font-serif text-2xl text-[#0A0A0A] mb-2">8. Contact Information</h2>
          <p>
            For questions regarding these Terms &amp; Conditions or your order, please reach out to us:
          </p>
          <ul className="mt-3 space-y-1 text-sm text-[#4A4A4A]">
            <li>
              <strong>Address:</strong>{' '}
              {settings.atelierAddress || '52, Inside Hatipole, Near Bheru Ji Mandir, Udaipur, Rajasthan 313001'}
            </li>
            <li>
              <strong>Email:</strong>{' '}
              <a href={`mailto:${settings.supportEmail}`} className="text-[#A65B45] underline">
                {settings.supportEmail}
              </a>
            </li>
            <li>
              <strong>Phone:</strong>{' '}
              <a href="tel:+916377506704" className="text-[#A65B45] underline">
                {settings.supportPhone || '+91 6377506704'}
              </a>
            </li>
            <li>
              <strong>Instagram:</strong>{' '}
              <a
                href="https://www.instagram.com/hadiyaraofficial"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#A65B45] underline"
              >
                @hadiyaraofficial
              </a>
            </li>
          </ul>
          <div className="mt-5">
            <Link
              to="/shop"
              className="inline-block px-6 py-2.5 bg-[#C7765E] text-white text-xs font-medium tracking-[0.16em] uppercase hover:bg-[#0A0A0A] transition-colors"
            >
              Browse All Bags
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
