import mongoose, { Document, Schema } from 'mongoose';

export interface IShowroom {
  name: string;
  address: string;
  phone: string;
  hours: string;
  mapUrl?: string;
}

export interface IPillarItem {
  title: string;
  desc: string;
  icon: string;
}

export interface IBrandStat {
  value: string;
  label: string;
}

export interface IBrandStory {
  eyebrow: string;
  title: string;
  highlight: string;
  paragraphs: string[];
  stats: IBrandStat[];
}

export interface IFaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface IPartnerItem {
  name: string;
  logoUrl?: string;
  sector?: string;
}

export interface IStoreSettings extends Document {
  key: string;
  brandName: string;
  tagline: string;
  announcementMessages: string[];
  promoCode: string;
  freeShippingThreshold: number;
  phone: string;
  whatsapp: string;
  email: string;
  hours: string;
  address: string;
  mapUrl: string;
  instagramUrl: string;
  facebookUrl: string;
  youtubeUrl: string;
  linkedinUrl: string;
  twitterUrl: string;
  copyrightText: string;
  showrooms: IShowroom[];
  whyChooseUs: IPillarItem[];
  marqueeItems: string[];
  brandStory: IBrandStory;
  faqs: IFaqItem[];
  partners: IPartnerItem[];
  updatedAt: Date;
}

const showroomSchema = new Schema<IShowroom>(
  {
    name: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    hours: { type: String, required: true, trim: true },
    mapUrl: { type: String, trim: true, default: '' },
  },
  { _id: false },
);

const storeSettingsSchema = new Schema<IStoreSettings>(
  {
    key: { type: String, required: true, unique: true, default: 'default' },
    brandName: { type: String, default: 'Saturn Light', trim: true },
    tagline: {
      type: String,
      default: 'Brightness For Today & Tomorrow',
      trim: true,
    },
    announcementMessages: {
      type: [String],
      default: [
        'Saturn Light — Brightness For Today & Tomorrow • Free Insured Delivery Over ₹2,999',
        'Luxury Chandeliers, 3CCT Pendants & 48V Magnetic Tracks • 2-Year LED Warranty',
        'Cash on Delivery & Verified Razorpay Checkout Available Nationwide',
      ],
    },
    promoCode: { type: String, default: 'SATURN10', trim: true },
    freeShippingThreshold: { type: Number, default: 2999, min: 0 },
    phone: { type: String, default: '+91 97261 52534', trim: true },
    whatsapp: { type: String, default: '919726152534', trim: true },
    email: { type: String, default: 'support@saturnlight.com', trim: true },
    hours: {
      type: String,
      default: 'Mon–Sat, 10:00 AM – 8:00 PM IST',
      trim: true,
    },
    address: {
      type: String,
      default:
        'VISHALA ESTATE, 36, EAST)-1, nr. Sardar Patel Ring Road, Kathwada GIDC, Odhav Industrial Estate, Odhav, Kathwada, Ahmedabad, Gujarat 382415',
      trim: true,
    },
    mapUrl: {
      type: String,
      default: 'https://maps.google.com/?q=Vishala+Estate+Kathwada+GIDC+Odhav+Ahmedabad+Gujarat+382415',
      trim: true,
    },
    instagramUrl: { type: String, default: '', trim: true },
    facebookUrl: { type: String, default: '', trim: true },
    youtubeUrl: { type: String, default: '', trim: true },
    linkedinUrl: { type: String, default: '', trim: true },
    twitterUrl: { type: String, default: '', trim: true },
    copyrightText: {
      type: String,
      default: '© 2026 Saturn Light. All rights reserved.',
      trim: true,
    },
    showrooms: { type: [showroomSchema], default: [] },
    whyChooseUs: {
      type: [
        new Schema(
          {
            title: { type: String, required: true, trim: true },
            desc: { type: String, required: true, trim: true },
            icon: { type: String, default: 'award', trim: true },
          },
          { _id: false },
        ),
      ],
      default: [
        {
          title: '2-Year LED Warranty',
          desc: 'Comprehensive warranty coverage on integrated LED arrays and flicker-free drivers across our collection.',
          icon: 'award',
        },
        {
          title: 'CRI 95+ Photometrics',
          desc: 'High color-rendering chips and anti-glare baffles engineered to enrich natural stone, wood, and textiles.',
          icon: 'shield',
        },
        {
          title: 'Lighting Design Advisory',
          desc: 'Architect & homeowner assistance with Kelvin temperature pairing, DIALux lux reports, and track layouts.',
          icon: 'compass',
        },
        {
          title: 'Crate-Safe Dispatch',
          desc: 'Multi-layer shock-insulated packaging shipped nationwide within 24–48 hours with transit replacement cover.',
          icon: 'truck',
        },
      ],
    },
    marqueeItems: {
      type: [String],
      default: [
        'K9 Crystal Ring Chandeliers',
        '3CCT Linear Dining Pendants',
        'Carved Spanish Alabaster Sconces',
        '48V Nanoslim Magnetic Tracks',
        'UGR < 16 Anti-Glare COB Downlights',
        'IP65 Architectural Facade Washers',
        'CRI 95+ True-Color Illumination',
      ],
    },
    brandStory: {
      type: new Schema(
        {
          eyebrow: { type: String, default: 'Saturn Light', trim: true },
          title: {
            type: String,
            default: 'Architectural Luminaires & Bespoke Decorative Lighting.',
            trim: true,
          },
          highlight: {
            type: String,
            default: 'Crafted For Modern Spaces.',
            trim: true,
          },
          paragraphs: {
            type: [String],
            default: [
              'We illuminate residences, duplex penthouses, boutique hotels, restaurants, and executive studios across India — from a single bedside alabaster sconce to a complete architectural lighting scheme.',
              'Every Saturn Light luminaire pairs timeless materials — solid brushed brass, hand-cut crystal, natural Spanish alabaster, and die-cast aluminum — with high-CRI flicker-free LED optics.',
            ],
          },
          stats: {
            type: [
              new Schema(
                {
                  value: { type: String, required: true, trim: true },
                  label: { type: String, required: true, trim: true },
                },
                { _id: false },
              ),
            ],
            default: [
              { value: '45+', label: 'Years Lighting Craft' },
              { value: '500+', label: 'Curated Luminaires' },
              { value: 'CRI 95+', label: 'True-Color Optics' },
              { value: '2-Year', label: 'LED & Driver Warranty' },
            ],
          },
        },
        { _id: false },
      ),
      default: () => ({}),
    },
    faqs: {
      type: [
        new Schema(
          {
            id: { type: String, required: true, trim: true },
            question: { type: String, required: true, trim: true },
            answer: { type: String, required: true, trim: true },
          },
          { _id: false },
        ),
      ],
      default: [
        {
          id: 'faq-cct',
          question: 'What is 3CCT lighting and can I adjust the color temperature?',
          answer:
            '3CCT luminaires let you switch seamlessly between Warm White (3000K), Neutral White (4000K), and Crisp Daylight (6000K) using your standard wall switch or included remote dimmer to suit any mood or time of day.',
        },
        {
          id: 'faq-shipping',
          question: 'How are crystal chandeliers and glass fixtures packed for pan-India shipping?',
          answer:
            'Every Saturn Light fixture is packed in custom high-density foam molds inside reinforced crates and dispatched within 24–48 hours. Orders above ₹2,999 receive complimentary insured shipping with full 48-hour transit damage replacement.',
        },
        {
          id: 'faq-warranty',
          question: 'What warranty and installation support comes with Saturn Light fixtures?',
          answer:
            'All integrated LED chandeliers, pendant lights, 48V magnetic track modules, COB downlights, and IP65 outdoor lights carry a 1-to-2 year warranty on LED chips and drivers, along with direct phone guidance for your electrician.',
        },
      ],
    },
    partners: {
      type: [
        new Schema(
          {
            name: { type: String, required: true, trim: true },
            logoUrl: { type: String, trim: true, default: '' },
            sector: { type: String, trim: true, default: '' },
          },
          { _id: false },
        ),
      ],
      default: [
        { name: 'Taj Hospitality', sector: 'Luxury Hotels' },
        { name: 'DLF Residences', sector: 'Real Estate' },
        { name: 'Oberoi Studios', sector: 'Hospitality' },
        { name: 'Studio Lotus', sector: 'Architecture' },
        { name: 'M3M Commercial', sector: 'Corporate' },
        { name: 'ITC Welcomhotel', sector: 'Hospitality' },
        { name: 'Godrej Design Lab', sector: 'Residential' },
        { name: 'Prestige Estates', sector: 'Commercial' },
      ],
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret: Record<string, unknown>) => {
        ret.id = String(ret._id);
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  },
);

export const StoreSettings =
  mongoose.models.StoreSettings ||
  mongoose.model<IStoreSettings>('StoreSettings', storeSettingsSchema);
