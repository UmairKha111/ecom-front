
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import { SafeImage } from '../../components/common/SafeImage';

type Slide = {
  design: 'left' | 'right' | 'center';
  image: string;
  title: string;
  subtitle: string;
  button: string;
  to: string;
  offer?: string;
  priceFrom?: string;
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
    shade:
      'bg-gradient-to-t from-[#250000]/75 via-[#350000]/20 to-transparent lg:bg-gradient-to-r lg:from-[#5C0202] lg:via-[#5C0202]/75 lg:to-transparent',
    box: 'justify-end items-start text-left lg:justify-center',
    button:
      'border border-[#E2BE82] text-[#F6DFB4] hover:bg-[#E2BE82] hover:text-[#5C0202]',
  },

  right: {
    bg: 'bg-[#4A0B1C]',
    shade:
      'bg-gradient-to-t from-[#21000D]/75 via-[#30000F]/20 to-transparent lg:bg-gradient-to-l lg:from-[#4A0B1C] lg:via-[#4A0B1C]/80 lg:to-transparent',
    box: 'justify-end items-start text-left lg:justify-center lg:items-end lg:text-right',
    button:
      'bg-white text-[#4A0B1C] hover:bg-[#F6DFB4]',
  },

  center: {
    bg: 'bg-[#10243F]',
    shade:
      'bg-gradient-to-t from-[#10243F]/75 via-[#10243F]/25 to-transparent lg:bg-[#10243F]/65',
    box: 'justify-center items-center text-center',
    button:
      'bg-gradient-to-r from-[#B8862E] via-[#F3DC9B] to-[#B8862E] text-[#10243F] hover:brightness-110',
  },
};

export function HeroSlider() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const timer = window.setTimeout(() => {
      setActive((current) => (current + 1) % SLIDES.length);
    }, 5500);

    return () => window.clearTimeout(timer);
  }, [active]);

  const scrollToCollection = () => {
    document.getElementById('home-collections')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  return (
    <section
      className="
        relative z-10 w-full
        h-[min(133.333vw,720px)]
        min-h-[420px]
        sm:h-[520px] sm:min-h-0
        lg:h-[600px]
        overflow-visible
        mb-6 sm:mb-7
      "
      aria-label="Featured jewellery collections"
    >
      {/* Slides */}
      <div className="absolute inset-0 overflow-hidden">
        {SLIDES.map((slide, index) => {
          const theme = THEMES[slide.design];

          return (
            <div
              key={slide.title}
              aria-hidden={index !== active}
              className={`
                absolute inset-0
                transition-opacity duration-700 ease-in-out
                ${theme.bg}
                ${
                  index === active
                    ? 'opacity-100 visible z-10'
                    : 'opacity-0 invisible z-0'
                }
              `}
            >
              {/* Hero Image */}
              <SafeImage
                src={slide.image}
                alt={slide.title}
                fallbackTitle={slide.title}
                className={`
                  absolute inset-0
                  w-full h-full
                  object-cover
                  ${
                    slide.design === 'left'
                      ? 'object-center lg:w-[65%] lg:left-auto lg:right-0'
                      : slide.design === 'right'
                        ? 'object-center lg:w-[65%] lg:left-0'
                        : 'object-center'
                  }
                `}
              />

              {/* Image Overlay */}
              <div className={`absolute inset-0 ${theme.shade}`} />

              {/* Content */}
              <div
                className={`
                  relative z-10
                  w-full h-full
                  flex flex-col
                  px-6 sm:px-10 lg:px-24
                  pt-6 sm:pt-10 lg:pt-6
                  pb-20 lg:pb-12
                  text-white
                  ${theme.box}
                `}
              >
                <div className="
                  w-full max-w-[340px]
                  sm:max-w-lg
                  lg:max-w-2xl
                ">
                  <h2 className="
                    font-serif
                    text-[32px]
                    leading-[1.12]
                    sm:text-5xl
                    lg:text-7xl
                    lg:leading-tight
                  ">
                    {slide.title}
                  </h2>

                  <p className="
                    mt-3
                    text-sm
                    leading-relaxed
                    sm:text-xl
                    lg:text-2xl
                  ">
                    {slide.subtitle}
                  </p>

                  {slide.offer && (
                    <p className="
                      mt-4 font-serif
                      text-3xl sm:text-4xl lg:text-5xl
                      text-[#F3DC9B]
                    ">
                      {slide.offer}
                    </p>
                  )}

                  {slide.priceFrom && (
                    <p className="
                      mt-3 text-xs sm:text-sm lg:text-lg
                      tracking-widest
                    ">
                      PRICE STARTING AT {slide.priceFrom}
                    </p>
                  )}

                  <Link
                    to={slide.to}
                    tabIndex={index === active ? 0 : -1}
                    className={`
                      inline-flex items-center justify-center
                      mt-6 lg:mt-9
                      px-6 sm:px-8 lg:px-12
                      py-3 lg:py-4
                      rounded-full
                      text-[10px] sm:text-sm lg:text-lg
                      font-medium tracking-[0.12em]
                      transition-all duration-300
                      ${theme.button}
                    `}
                  >
                    {slide.button}
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Slider Indicators */}
      <div className="
        absolute z-20
        bottom-5 sm:bottom-4
        inset-x-0
        flex items-center justify-center gap-1
      ">
        {SLIDES.map((slide, index) => (
          <button
            key={slide.title}
            type="button"
            aria-label={`Show slide ${index + 1}`}
            aria-current={index === active ? 'true' : undefined}
            onClick={() => setActive(index)}
            className="p-2 cursor-pointer"
          >
            <span
              className={`
                block rounded-full transition-all duration-300
                ${
                  index === active
                    ? 'w-6 h-2 bg-white'
                    : 'w-2 h-2 bg-white/50'
                }
              `}
            />
          </button>
        ))}
      </div>

      {/* Visible Scroll Button */}
      <button
        type="button"
        onClick={scrollToCollection}
        aria-label="Scroll to jewellery collections"
        className="
          absolute z-50
          left-1/2 -translate-x-1/2
          -bottom-6
          w-12 h-12 sm:w-14 sm:h-14
          rounded-full
          flex items-center justify-center
          bg-[#D4B26A]
          text-[#1D1D1D]
          shadow-xl
          border-2 border-white
          hover:bg-[#E2C47E]
          hover:scale-105
          active:scale-95
          transition-all duration-300
          cursor-pointer
        "
      >
        <ChevronDown size={25} strokeWidth={1.5} />
      </button>
    </section>
  );
}
