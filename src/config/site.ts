
const configuredApiUrl = (
  import.meta.env.VITE_API_BASE_URL as string | undefined
)?.replace(/\/+$/, '');

export const API_BASE_URL = import.meta.env.PROD
  ? ''
  : configuredApiUrl || 'http://localhost:3000';


export const DELIVERY_CHARGE = Number(import.meta.env.VITE_DELIVERY_CHARGE ?? 0) || 0;

export const RAZORPAY_PUBLIC_KEY =
  (import.meta.env.VITE_RAZORPAY_KEY_ID as string | undefined) || '';

export const BRAND_LOGO_URL =
  '/assets/aistudio/image_216ba9db.png';

export const ANNOUNCEMENT_CONFIG = {
  enabled: true,
  text: 'Luxury Imitation Jewellery · Party Wear & Everyday Wear · Pan India Shipping',
  linkText: 'Explore the Collection',
  linkTo: '/shop',
};

export const BRAND_CONTACT = {
  email: 'mahekjewellery0@gmail.com',
  phone: '+91 96649 91007',
  whatsappDisplay: '+91 96649 91007',
  whatsappUrl: 'https://wa.me/919664991007',
  address: 'Surat, Gujarat 395004, India',
  city: 'Surat, Gujarat',
  pinCode: '395004',
  shippingLabel: 'Pan India Shipping',
  hours: 'Monday – Saturday, 10:00 AM – 7:30 PM IST',
  instagramHandle: '@mahekjewellery',
  instagramUrl: 'https://www.instagram.com/mahekjewellery/',
  pinterestUrl: 'https://pinterest.com',
};

export const JEWELLERY_CATEGORIES = [
  'Earrings',
  'Necklaces',
  'Rings',
  'Bracelets',
  'Jewellery Sets',
] as const;

export const DEFAULT_SUBCATEGORIES = [
  'Jhumkas',
  'Chandbalis',
  'Chokers',
  'Layered Necklaces',
  'Statement Rings',
  'Cuffs & Bangles',
  'Bridal Sets',
  'Minimalist Daily',
] as const;

export const DEFAULT_JEWELLERY_VARIANTS = [
  'Default',
  'Adjustable',
  '18 Inch',
  '16 Inch',
  '20 Inch',
  '2.4 Bangle',
  '2.6 Bangle',
] as const;

export const CATEGORY_SHOWCASE = [
  {
    name: 'Earrings',
    subtitle: 'Sculptural Jhumkas & Chandbalis',
    image: '/src/assets/images/cat_earrings_jhumka_1796578011393.jpg',
    to: '/shop?category=Earrings',
  },
  {
    name: 'Necklaces',
    subtitle: 'Kundan Collars & Layered Pearls',
    image: '/src/assets/images/cat_necklaces_choker_1796578012311.jpg',
    to: '/shop?category=Necklaces',
  },
  {
    name: 'Rings',
    subtitle: 'Uncut Stone & Filigree Bands',
    image: '/src/assets/images/cat_rings_bracelets_1796578012394.jpg',
    to: '/shop?category=Rings',
  },
  {
    name: 'Bracelets',
    subtitle: 'Hammered Brass & Polki Cuffs',
    image: '/src/assets/images/story_mehek_craftsmanship_1796578010484.jpg',
    to: '/shop?category=Bracelets',
  },
  {
    name: 'Jewellery Sets',
    subtitle: 'Coordinated Heirloom Silhouettes',
    image: '/src/assets/images/cat_jewellery_sets_1796578012862.jpg',
    to: '/shop?category=Jewellery%20Sets',
  },
] as const;

export const EDITORIAL_GALLERY = [
  {
    id: 'gal-1',
    title: 'Kundan & Pearl Choker Pairing',
    caption: 'Hand-set glass kundan with freshwater pearl drops',
    image: '/src/assets/images/hero_mehek_editorial_1796578011093.jpg',
    link: '/shop?category=Necklaces',
  },
  {
    id: 'gal-2',
    title: 'The Artisanal Workbench',
    caption: 'Brass filigree and uncut stone setting in our atelier',
    image: '/src/assets/images/story_mehek_craftsmanship_1796578010484.jpg',
    link: '/about',
  },
  {
    id: 'gal-3',
    title: 'Heirloom Pearl Jhumkas',
    caption: 'Lightweight sculptural drops balanced for all-day wear',
    image: '/src/assets/images/cat_earrings_jhumka_1796578011393.jpg',
    link: '/shop?category=Earrings',
  },
  {
    id: 'gal-4',
    title: 'Sculpted Cuffs & Organic Stones',
    caption: 'Textured gold-toned cuffs paired with raw quartz rings',
    image: '/src/assets/images/cat_rings_bracelets_1796578012394.jpg',
    link: '/shop?category=Bracelets',
  },
] as const;

export const ORDER_STATUS_OPTIONS = [
  'Order Placed',
  'Packing',
  'Shipped',
  'Out for delivery',
  'Delivered',
  'Cancelled',
] as const;
