import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { SafeImage } from '../../components/common/SafeImage';

type Slide = {
  design: 'left' | 'right' | 'center';
  image: string;
  title: string;
  subtitle: string;
  button: string;
  to: string;
  offer?: string; // e.g. 'BUY 1 GET 1 FREE' (only if real)
  priceFrom?: string; // e.g. '₹399' (only if real)
};

const SLIDES: Slide[] = [
  {
    design: 'left',
    image: '/src/assets/images/hero_mehek_editorial_1796578011093.jpg',
    title: 'Shaadi Ka Shringaar',
    subtitle: 'Kundan choker aur chandbali, har function ke liye',
    button: 'SHOP NECKLACES',
    to: '/shop?category=Necklaces',
  },
  {
    design: 'right',
    image: '/src/assets/images/story_mehek_craftsmanship_1796578010484.jpg',
    title: 'Roz Ki Chamak',
    subtitle: 'EVERYDAY BANGLES AND BRACELETS',
    button: 'SHOP BRACELETS',
    to: '/shop?category=Bracelets',
  },
  {
    design: 'center',
    image: '/src/assets/images/hero_mehek_editorial_1796578011093.jpg',
    title: 'Tyohaar Collection',
    subtitle: 'Har look ke saath match hone wale earrings',
    button: 'SHOP EARRINGS',
    to: '/shop?category=Earrings',
  },
];

const THEMES = {
  left: {
    bg: 'bg-[#5C0202]',
    shade: 'bg-gradient-to-t lg:bg-gradient-to-r from-[#5C0202] via-[#5C0202]/75 to-transparent lg:to-[70%]',
    box: 'justify-end lg:justify-center items-start text-left',
    button: 'border-2 border-[#E2BE82] text-[#F6DFB4] hover:bg-[#E2BE82] hover:text-[#5C0202]',
  },
  right: {
    bg: 'bg-[#4A0B1C]',
    shade: 'bg-gradient-to-t lg:bg-gradient-to-l from-[#4A0B1C] via-[#4A0B1C]/80 to-transparent lg:to-[70%]',
    box: 'justify-end lg:justify-center items-center lg:items-end text-center',
    button: 'bg-white text-[#4A0B1C] hover:bg-[#F6DFB4]',
  },
  center: {
    bg: 'bg-[#10243F]',
    shade: 'bg-[#10243F]/65',
    box: 'justify-center items-center text-center',
    button: 'bg-gradient-to-r from-[#B8862E] via-[#F3DC9B] to-[#B8862E] text-[#10243F] hover:brightness-110',
  },
};

export function HeroSlider() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setTimeout(() => setActive((i) => (i + 1) % SLIDES.length), 5500);
    return () => window.clearTimeout(timer);
  }, [active]);

  return (
    <section className="relative h-[460px] sm:h-[520px] lg:h-[600px] overflow-hidden">
      {SLIDES.map((slide, i) => {
        const theme = THEMES[slide.design];
        return (
          <div
            key={slide.title}
            className={`absolute inset-0 transition-opacity duration-700 ${theme.bg} ${
              i === active ? 'opacity-100' : 'opacity-0 invisible'
            }`}
          >
            <SafeImage
              src={slide.image}
              alt=""
              fallbackTitle={slide.title}
              className={`absolute inset-y-0 h-full w-full object-cover ${
                slide.design === 'left' ? 'right-0 lg:w-[65%]' : slide.design === 'right' ? 'left-0 lg:w-[65%]' : 'left-0'
              }`}
            />
            <div className={`absolute inset-0 ${theme.shade}`} />

            <div className={`relative h-full flex flex-col px-5 sm:px-10 lg:px-24 pt-6 pb-12 text-white ${theme.box}`}>
              <h2 className="font-serif text-4xl sm:text-5xl lg:text-7xl leading-tight">{slide.title}</h2>
              <p className="mt-3 max-w-lg text-base sm:text-xl lg:text-2xl">{slide.subtitle}</p>
              {slide.offer && (
                <p className="mt-4 font-serif text-3xl lg:text-5xl text-[#F3DC9B]">{slide.offer}</p>
              )}
              {slide.priceFrom && (
                <p className="mt-3 text-sm lg:text-lg tracking-widest">PRICE STARTING AT {slide.priceFrom}</p>
              )}
              <Link
                to={slide.to}
                className={`mt-6 lg:mt-9 rounded-full px-8 lg:px-12 py-3 lg:py-4 text-sm lg:text-lg font-medium tracking-[0.15em] transition ${theme.button}`}
              >
                {slide.button}
              </Link>
            </div>
          </div>
        );
      })}

      <div className="absolute bottom-3 inset-x-0 flex justify-center">
        {SLIDES.map((slide, i) => (
          <button
            key={slide.title}
            type="button"
            aria-label={`Show slide ${i + 1}`}
            onClick={() => setActive(i)}
            className="p-2 cursor-pointer"
          >
            <span className={`block w-2 h-2 rounded-full ${i === active ? 'bg-white' : 'bg-white/40'}`} />
          </button>
        ))}
      </div>
    </section>
  );
}
