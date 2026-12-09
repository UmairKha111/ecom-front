import { Link } from 'react-router-dom';
import { SafeImage } from '../../components/common/SafeImage';

export function AboutPage() {
  return (
    <div>
      <div className="bg-[#1A3763] text-white border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 lg:py-16">
          <div className="max-w-3xl">
            <p className="text-xs uppercase tracking-[0.22em] text-[#B8C7DC] mb-2.5 sm:mb-3">
              Our Heritage &amp; Philosophy
            </p>
            <h1 className="font-serif text-3xl sm:text-5xl text-white leading-tight mb-4 sm:mb-5 text-balance">
              Crafted for Quiet Radiance and Modern Celebrations
            </h1>
            <p className="text-sm sm:text-base text-[#D6E0EE] leading-relaxed">
              Based in Surat, Gujarat, Mahek Jewellery specialises in luxury imitation jewellery
              crafted for both statement party wear and effortless everyday wear—bringing fine
              silhouettes and Pan India shipping directly to your wardrobe.
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 lg:py-20">

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-16 items-center pb-10 sm:pb-16 border-b border-[#E1E7F0]">
        <div className="lg:col-span-6 aspect-[4/3] sm:aspect-[3/4] bg-[#EDF1F7] border border-[#E1E7F0] overflow-hidden">
          <SafeImage
            src="/src/assets/images/story_mehek_craftsmanship_1796578010484.jpg"
            alt="Mahek Jewellery studio craftsmanship table"
            fallbackTitle="Mahek Jewellery Studio"
            className="w-full h-full object-cover"
          />
        </div>

        <div className="lg:col-span-6 space-y-6">
          <div>
            <h2 className="font-serif text-3xl text-[#1A3763] mb-3">
              01. Luxury Imitation Craft
            </h2>
            <p className="text-sm text-[#5A6B84] leading-relaxed">
              Every necklace, chandbali, and cuff is finished in small batches with luminous
              pearls, kundan settings, and rich gold-toned accents that elevate festive and
              evening looks.
            </p>
          </div>
          <div>
            <h2 className="font-serif text-3xl text-[#1A3763] mb-3">
              02. Party Wear &amp; Everyday Wear
            </h2>
            <p className="text-sm text-[#5A6B84] leading-relaxed">
              Whether dressing for wedding festivities or adding a refined touch to daily work
              and casual ensembles, our pieces balance visual impact with lightweight comfort.
            </p>
          </div>
          <div>
            <h2 className="font-serif text-3xl text-[#1A3763] mb-3">
              03. Pan India Shipping from Surat
            </h2>
            <p className="text-sm text-[#5A6B84] leading-relaxed">
              Every order is securely packed in Surat, Gujarat (395004) and dispatched across
              India, with dedicated WhatsApp support on +91 96649 91007.
            </p>
          </div>
          <div className="pt-2 sm:pt-4">
            <Link
              to="/shop"
              className="inline-block w-full sm:w-auto text-center px-7 py-3.5 bg-[#1A3763] text-[#F7F9FC] text-xs uppercase tracking-[0.16em] hover:bg-[#1A3763]/90 transition-colors"
            >
              Explore the Collection
            </Link>
          </div>
        </div>
      </div>
      </div>
    </div>
  );
}
