import { Link, useParams } from 'react-router-dom';

const POLICY_CONTENT: Record<string, { title: string; subtitle: string; sections: { heading: string; body: string }[] }> = {
  shipping: {
    title: 'Pan India Shipping & Jewellery Care',
    subtitle: 'Dispatch timelines from Surat, Gujarat and long-term care for luxury imitation jewellery',
    sections: [
      {
        heading: 'Pan India Dispatch & Delivery',
        body: 'Orders are carefully inspected, velvet-packed, and dispatched from Surat, Gujarat (395004) within 2–3 business days with Pan India shipping. Cash on Delivery and verified Razorpay online payments are supported.',
      },
      {
        heading: 'Jewellery Care Guide',
        body: 'Keep your Mahek luxury imitation jewellery radiant by wearing it last after applying fragrance or skincare. Wipe gently with a soft dry cloth after wear and store individually in the provided keepsake pouch.',
      },
    ],
  },
  returns: {
    title: 'Returns & Exchanges',
    subtitle: 'Our commitment to quality and transparent resolution',
    sections: [
      {
        heading: 'Damaged or Incorrect Pieces',
        body: 'If an order arrives damaged in transit or differs from your selection, please reach out within 48 hours of delivery with your order ID and photographs so our concierge can arrange a prompt replacement.',
      },
      {
        heading: 'Hygiene & Earrings',
        body: 'For hygiene reasons, pierced earrings cannot be returned once unsealed unless received damaged or defective.',
      },
    ],
  },
  privacy: {
    title: 'Privacy & Terms',
    subtitle: 'Respecting your personal details and secure checkout',
    sections: [
      {
        heading: 'Personal Information',
        body: 'We collect only the contact and shipping details required to fulfil your order and communicate updates. Customer sessions use secure HTTP-only cookies, and online payments are processed securely via Razorpay.',
      },
      {
        heading: 'Atelier Inquiries',
        body: 'Questions regarding your data or orders may be directed to mahekjewellery0@gmail.com at any time.',
      },
    ],
  },
};

export function PolicyPage() {
  const { slug } = useParams<{ slug: string }>();
  const policy = POLICY_CONTENT[slug || 'shipping'] || POLICY_CONTENT.shipping;

  return (
    <div>
      <div className="bg-[#1A3763] text-white border-b border-white/10">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-12 lg:py-16">
          <p className="text-xs uppercase tracking-[0.2em] text-[#B8C7DC] mb-2">
            Mahek Jewellery Policies
          </p>
          <h1 className="font-serif text-3xl sm:text-5xl text-white mb-2.5 sm:mb-3">{policy.title}</h1>
          <p className="text-sm text-[#D6E0EE]">
            {policy.subtitle}
          </p>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-12 lg:py-16">
        <div className="space-y-8">
          {policy.sections.map((sec) => (
            <section key={sec.heading}>
              <h2 className="font-serif text-2xl text-[#1A3763] mb-2">{sec.heading}</h2>
              <p className="text-sm text-[#5A6B84] leading-relaxed">{sec.body}</p>
            </section>
          ))}
        </div>

        <div className="mt-12 pt-8 border-t border-[#E1E7F0]">
          <Link
            to="/shop"
            className="text-xs uppercase tracking-[0.16em] text-[#1A3763] border-b border-[#B8C7DC] pb-1"
          >
            Return to Collection
          </Link>
        </div>
      </div>
    </div>
  );
}
