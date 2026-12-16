import type { Product, Review } from '@/types';

export const FALLBACK_PRODUCTS: Product[] = [
  {
    id: 'om-101',
    name: 'ProBeam H7 LED Headlight Kit',
    price: 3499,
    category: 'Lighting',
    description:
      '12,000LM 6000K cool-white dual-chip LED bulbs with aviation aluminum cooling.',
    image: '/images/products/om-101.jpg',
    featured: true,
  },
  {
    id: 'om-102',
    name: 'Forged Carbon Trunk Spoiler',
    price: 6999,
    category: 'Exterior Accessories',
    description:
      'UV-protected glossy forged carbon fiber rear lip spoiler for sporty aerodynamics.',
    image: '/images/products/om-102.jpg',
    featured: true,
  },
  {
    id: 'om-103',
    name: 'Nappa Leather Seat Covers',
    price: 5499,
    category: 'Interior Accessories',
    description:
      'Quilted black Nappa leatherette seat covers with signature orange contrast stitching.',
    image: '/images/products/om-103.jpg',
    featured: true,
  },
  {
    id: 'om-104',
    name: '9-Inch Wireless CarPlay Display',
    price: 11999,
    category: 'Car Electronics',
    description:
      'HD IPS floating touchscreen with wireless Apple CarPlay, Android Auto & Bluetooth 5.3.',
    image: '/images/products/om-104.jpg',
    featured: true,
  },
  {
    id: 'om-105',
    name: '4K Dual-Channel Dash Cam',
    price: 7499,
    category: 'Car Electronics',
    description:
      'Ultra-HD front & rear recording with night vision, G-sensor, and parking monitor.',
    image: '/images/products/om-105.jpg',
    featured: false,
  },
  {
    id: 'om-106',
    name: 'Amber Fiber Ambient Light Kit',
    price: 2199,
    category: 'Lighting',
    description:
      '6-in-1 interior dashboard and door-trim LED fiber optic strips with app control.',
    image: '/images/products/om-106.jpg',
    featured: false,
  },
  {
    id: 'om-107',
    name: 'Cordless Digital Tire Inflator',
    price: 2799,
    category: 'Car Accessories',
    description:
      'Portable 150 PSI smart air compressor with auto shut-off and orange LED gauge.',
    image: '/images/products/om-107.jpg',
    featured: false,
  },
  {
    id: 'om-108',
    name: '3D All-Weather TPE Floor Mats',
    price: 3299,
    category: 'Interior Accessories',
    description:
      'Laser-measured heavy-duty waterproof floor liners with anti-slip backing.',
    image: '/images/products/om-108.jpg',
    featured: false,
  },
];

export const FALLBACK_REVIEWS: Review[] = [
  {
    id: 'rev-1',
    author: 'Rohan Desai',
    vehicle: 'Volkswagen Virtus GT',
    city: 'Surat',
    rating: 5,
    quote:
      'The ProBeam H7 LED kit completely transformed highway night driving on my Virtus. Zero glare for oncoming traffic and super clean plug-and-play install.',
  },
  {
    id: 'rev-2',
    author: 'Karan Mehta',
    vehicle: 'Hyundai Creta',
    city: 'Ahmedabad',
    rating: 5,
    quote:
      'Ordered the Nappa Leather Seat Covers with orange stitching and 3D floor mats. Packaging was solid and the cabin looks straight out of a factory sport trim.',
  },
  {
    id: 'rev-3',
    author: 'Vikram Joshi',
    vehicle: 'Honda City',
    city: 'Pune',
    rating: 5,
    quote:
      'The 9-inch Wireless CarPlay screen boots fast and connects automatically every morning. Easily the best value upgrade I have added to my car.',
  },
];
