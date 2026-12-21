import { Request, Response, Router } from 'express';
import httpStatus from 'http-status';
import { z } from 'zod';
import { Banner } from '@/modules/cms/banner.model';
import { BlogPost } from '@/modules/cms/blog.model';
import { CustomRequest } from '@/modules/cms/customRequest.model';
import { Project } from '@/modules/cms/project.model';
import { StoreSettings } from '@/modules/cms/storeSettings.model';
import { Review } from '@/modules/reviews/review.model';
import { authenticate } from '@/shared/middleware/authenticate.middleware';
import { authorize } from '@/shared/middleware/authorize.middleware';
import { validate } from '@/shared/middleware/validate.middleware';
import { ApiError } from '@/shared/utils/ApiError';
import { catchAsync } from '@/shared/utils/catchAsync';

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const settingsUpdateSchema = {
  body: z.object({
    brandName: z.string().trim().min(2).optional(),
    tagline: z.string().trim().optional(),
    announcementMessages: z.array(z.string().trim().min(1)).max(8).optional(),
    promoCode: z.string().trim().max(40).optional(),
    freeShippingThreshold: z.coerce.number().min(0).optional(),
    phone: z.string().trim().optional(),
    whatsapp: z.string().trim().optional(),
    email: z.string().trim().email().optional(),
    hours: z.string().trim().optional(),
    address: z.string().trim().optional(),
    mapUrl: z.string().trim().optional(),
    instagramUrl: z.string().trim().optional(),
    facebookUrl: z.string().trim().optional(),
    youtubeUrl: z.string().trim().optional(),
    linkedinUrl: z.string().trim().optional(),
    twitterUrl: z.string().trim().optional(),
    copyrightText: z.string().trim().optional(),
    showrooms: z
      .array(
        z.object({
          name: z.string().trim().min(1),
          address: z.string().trim().min(1),
          phone: z.string().trim().min(1),
          hours: z.string().trim().min(1),
          mapUrl: z.string().trim().optional(),
        }),
      )
      .optional(),
    whyChooseUs: z
      .array(
        z.object({
          title: z.string().trim().min(1),
          desc: z.string().trim().min(1),
          icon: z.string().trim().optional().default('award'),
        }),
      )
      .optional(),
    marqueeItems: z.array(z.string().trim().min(1)).optional(),
    brandStory: z
      .object({
        eyebrow: z.string().trim().min(1),
        title: z.string().trim().min(1),
        highlight: z.string().trim().optional().default(''),
        paragraphs: z.array(z.string().trim().min(1)),
        stats: z.array(
          z.object({
            value: z.string().trim().min(1),
            label: z.string().trim().min(1),
          }),
        ),
      })
      .optional(),
    faqs: z
      .array(
        z.object({
          id: z.string().trim().min(1),
          question: z.string().trim().min(1),
          answer: z.string().trim().min(1),
        }),
      )
      .optional(),
    partners: z
      .array(
        z.object({
          name: z.string().trim().min(1),
          logoUrl: z.string().trim().optional().default(''),
          sector: z.string().trim().optional().default(''),
        }),
      )
      .optional(),
  }),
};

const projectSchema = {
  body: z.object({
    title: z.string().trim().min(2),
    slug: z.string().trim().optional(),
    sector: z
      .enum(['Hospitality', 'Commercial', 'Residential'])
      .optional()
      .default('Residential'),
    location: z.string().trim().min(2),
    client: z.string().trim().optional().default(''),
    description: z.string().trim().min(5),
    image: z.string().trim().min(1),
    featured: z.boolean().optional().default(false),
    sortOrder: z.coerce.number().int().min(0).optional().default(0),
    isActive: z.boolean().optional().default(true),
  }),
};

const bannerSchema = {
  body: z.object({
    placement: z
      .enum(['hero', 'space-home', 'space-hospitality', 'space-commercial'])
      .optional()
      .default('hero'),
    eyebrow: z.string().trim().min(1),
    title: z.string().trim().min(2),
    highlight: z.string().trim().optional(),
    subtitle: z.string().trim().min(5),
    image: z.string().trim().min(1),
    ctaLabel: z.string().trim().min(1),
    ctaLink: z.string().trim().optional().default('/products'),
    category: z.string().trim().optional().default('All'),
    secondaryLabel: z.string().trim().optional(),
    secondaryLink: z.string().trim().optional(),
    sortOrder: z.coerce.number().int().min(0).optional().default(0),
    isActive: z.boolean().optional().default(true),
  }),
};

const blogSchema = {
  body: z.object({
    title: z.string().trim().min(3),
    slug: z.string().trim().optional(),
    category: z.string().trim().optional().default('Lighting Guide'),
    excerpt: z.string().trim().min(5),
    content: z.string().trim().min(10),
    coverImage: z.string().trim().optional().default('/images/products/sl-101.jpg'),
    author: z.string().trim().optional().default('Saturn Light Studio'),
    status: z.enum(['draft', 'published']).optional().default('published'),
    featured: z.boolean().optional().default(false),
  }),
};

const customRequestSchema = {
  body: z.object({
    name: z.string().trim().min(2),
    phone: z.string().trim().regex(/^\d{10}$/, 'Enter a valid 10-digit mobile number'),
    email: z.string().trim().email(),
    projectType: z.string().trim().min(2),
    spaceName: z.string().trim().optional(),
    dimensions: z.string().trim().optional(),
    preferredFinish: z.string().trim().optional(),
    budget: z.string().trim().optional(),
    message: z.string().trim().min(8),
  }),
};

const reviewCreateSchema = {
  body: z.object({
    productId: z.string().trim().optional(),
    author: z.string().trim().min(2),
    vehicle: z.string().trim().min(2).optional().default('Residential Lighting'),
    city: z.string().trim().min(2),
    rating: z.coerce.number().int().min(1).max(5).default(5),
    quote: z.string().trim().min(8),
  }),
};

export const publicCmsRouter = Router();

publicCmsRouter.get(
  '/settings',
  catchAsync(async (_req: Request, res: Response) => {
    let settings = await StoreSettings.findOne({ key: 'default' });
    if (!settings) {
      settings = await StoreSettings.create({ key: 'default' });
    }
    res.success(settings.toJSON());
  }),
);

publicCmsRouter.get(
  '/banners',
  catchAsync(async (req: Request, res: Response) => {
    const filter: Record<string, unknown> = { isActive: true };
    if (typeof req.query.placement === 'string' && req.query.placement) {
      filter.placement = req.query.placement;
    }
    const items = await Banner.find(filter).sort({ sortOrder: 1, createdAt: 1 });
    res.success(items.map((b) => b.toJSON()));
  }),
);

publicCmsRouter.get(
  '/projects',
  catchAsync(async (req: Request, res: Response) => {
    const filter: Record<string, unknown> = { isActive: true };
    if (typeof req.query.sector === 'string' && req.query.sector && req.query.sector !== 'All') {
      filter.sector = req.query.sector;
    }
    const items = await Project.find(filter).sort({ sortOrder: 1, createdAt: -1 });
    res.success(items.map((p) => p.toJSON()));
  }),
);

publicCmsRouter.get(
  '/blogs',
  catchAsync(async (_req: Request, res: Response) => {
    const items = await BlogPost.find({ status: 'published' }).sort({
      featured: -1,
      publishedAt: -1,
    });
    res.success(items.map((b) => b.toJSON()));
  }),
);

publicCmsRouter.get(
  '/blogs/:slug',
  catchAsync(async (req: Request, res: Response) => {
    const post = await BlogPost.findOne({
      slug: String(req.params.slug).toLowerCase(),
      status: 'published',
    });
    if (!post) {
      throw new ApiError(httpStatus.NOT_FOUND, 'Article not found');
    }
    res.success(post.toJSON());
  }),
);

publicCmsRouter.post(
  '/custom-requests',
  validate(customRequestSchema),
  catchAsync(async (req: Request, res: Response) => {
    const created = await CustomRequest.create(req.body);
    res.success(
      created.toJSON(),
      'Thank you! Our custom lighting studio will contact you within 24 hours.',
      httpStatus.CREATED,
    );
  }),
);

publicCmsRouter.post(
  '/reviews',
  validate(reviewCreateSchema),
  catchAsync(async (req: Request, res: Response) => {
    const created = await Review.create({
      ...req.body,
      verified: false,
      status: 'approved',
    });
    res.success(
      created.toJSON(),
      'Thank you for sharing your review with Saturn Light!',
      httpStatus.CREATED,
    );
  }),
);

export const adminCmsRouter = Router();
adminCmsRouter.use(authenticate, authorize('admin'));

// Settings
adminCmsRouter.get(
  '/settings',
  catchAsync(async (_req: Request, res: Response) => {
    let settings = await StoreSettings.findOne({ key: 'default' });
    if (!settings) settings = await StoreSettings.create({ key: 'default' });
    res.success(settings.toJSON());
  }),
);

adminCmsRouter.put(
  '/settings',
  validate(settingsUpdateSchema),
  catchAsync(async (req: Request, res: Response) => {
    const settings = await StoreSettings.findOneAndUpdate(
      { key: 'default' },
      { $set: req.body },
      { new: true, upsert: true },
    );
    res.success(settings!.toJSON(), 'Store settings updated successfully');
  }),
);

// Banners
adminCmsRouter.get(
  '/banners',
  catchAsync(async (_req: Request, res: Response) => {
    const items = await Banner.find().sort({ placement: 1, sortOrder: 1 });
    res.success(items.map((b) => b.toJSON()));
  }),
);

adminCmsRouter.post(
  '/banners',
  validate(bannerSchema),
  catchAsync(async (req: Request, res: Response) => {
    const item = await Banner.create(req.body);
    res.success(item.toJSON(), 'Banner created', httpStatus.CREATED);
  }),
);

adminCmsRouter.patch(
  '/banners/:id',
  catchAsync(async (req: Request, res: Response) => {
    const item = await Banner.findByIdAndUpdate(
      String(req.params.id),
      { $set: req.body },
      { new: true },
    );
    if (!item) throw new ApiError(httpStatus.NOT_FOUND, 'Banner not found');
    res.success(item.toJSON(), 'Banner updated');
  }),
);

adminCmsRouter.delete(
  '/banners/:id',
  catchAsync(async (req: Request, res: Response) => {
    const item = await Banner.findByIdAndDelete(String(req.params.id));
    if (!item) throw new ApiError(httpStatus.NOT_FOUND, 'Banner not found');
    res.success({ id: String(req.params.id) }, 'Banner deleted');
  }),
);

// Blogs
adminCmsRouter.get(
  '/blogs',
  catchAsync(async (_req: Request, res: Response) => {
    const items = await BlogPost.find().sort({ createdAt: -1 });
    res.success(items.map((b) => b.toJSON()));
  }),
);

adminCmsRouter.post(
  '/blogs',
  validate(blogSchema),
  catchAsync(async (req: Request, res: Response) => {
    const slug = slugify(req.body.slug || req.body.title);
    const exists = await BlogPost.findOne({ slug });
    const finalSlug = exists ? `${slug}-${Date.now().toString().slice(-4)}` : slug;
    const item = await BlogPost.create({
      ...req.body,
      slug: finalSlug,
      publishedAt: req.body.status === 'published' ? new Date() : undefined,
    });
    res.success(item.toJSON(), 'Article created', httpStatus.CREATED);
  }),
);

adminCmsRouter.patch(
  '/blogs/:id',
  catchAsync(async (req: Request, res: Response) => {
    const update = { ...req.body };
    if (update.title && !update.slug) update.slug = slugify(update.title);
    if (update.status === 'published' && !update.publishedAt) {
      update.publishedAt = new Date();
    }
    const item = await BlogPost.findByIdAndUpdate(
      String(req.params.id),
      { $set: update },
      { new: true },
    );
    if (!item) throw new ApiError(httpStatus.NOT_FOUND, 'Article not found');
    res.success(item.toJSON(), 'Article updated');
  }),
);

adminCmsRouter.delete(
  '/blogs/:id',
  catchAsync(async (req: Request, res: Response) => {
    const item = await BlogPost.findByIdAndDelete(String(req.params.id));
    if (!item) throw new ApiError(httpStatus.NOT_FOUND, 'Article not found');
    res.success({ id: String(req.params.id) }, 'Article deleted');
  }),
);

// Custom Lighting Requests
adminCmsRouter.get(
  '/custom-requests',
  catchAsync(async (_req: Request, res: Response) => {
    const items = await CustomRequest.find().sort({ createdAt: -1 });
    res.success(items.map((r) => r.toJSON()));
  }),
);

adminCmsRouter.patch(
  '/custom-requests/:id',
  catchAsync(async (req: Request, res: Response) => {
    const item = await CustomRequest.findByIdAndUpdate(
      String(req.params.id),
      { $set: { status: req.body.status, adminNote: req.body.adminNote } },
      { new: true },
    );
    if (!item) throw new ApiError(httpStatus.NOT_FOUND, 'Request not found');
    res.success(item.toJSON(), 'Custom request updated');
  }),
);

adminCmsRouter.delete(
  '/custom-requests/:id',
  catchAsync(async (req: Request, res: Response) => {
    const item = await CustomRequest.findByIdAndDelete(String(req.params.id));
    if (!item) throw new ApiError(httpStatus.NOT_FOUND, 'Request not found');
    res.success({ id: String(req.params.id) }, 'Custom request deleted');
  }),
);

// Reviews moderation
adminCmsRouter.get(
  '/reviews',
  catchAsync(async (_req: Request, res: Response) => {
    const items = await Review.find().sort({ createdAt: -1 });
    res.success(items.map((r) => r.toJSON()));
  }),
);

adminCmsRouter.patch(
  '/reviews/:id',
  catchAsync(async (req: Request, res: Response) => {
    const item = await Review.findByIdAndUpdate(
      String(req.params.id),
      { $set: { status: req.body.status, verified: req.body.verified } },
      { new: true },
    );
    if (!item) throw new ApiError(httpStatus.NOT_FOUND, 'Review not found');
    res.success(item.toJSON(), 'Review updated');
  }),
);

adminCmsRouter.delete(
  '/reviews/:id',
  catchAsync(async (req: Request, res: Response) => {
    const item = await Review.findByIdAndDelete(String(req.params.id));
    if (!item) throw new ApiError(httpStatus.NOT_FOUND, 'Review not found');
    res.success({ id: String(req.params.id) }, 'Review deleted');
  }),
);

// Portfolio Projects
adminCmsRouter.get(
  '/projects',
  catchAsync(async (_req: Request, res: Response) => {
    const items = await Project.find().sort({ sortOrder: 1, createdAt: -1 });
    res.success(items.map((p) => p.toJSON()));
  }),
);

adminCmsRouter.post(
  '/projects',
  validate(projectSchema),
  catchAsync(async (req: Request, res: Response) => {
    const slug = slugify(req.body.slug || req.body.title);
    const exists = await Project.findOne({ slug });
    const finalSlug = exists ? `${slug}-${Date.now().toString().slice(-4)}` : slug;
    const item = await Project.create({ ...req.body, slug: finalSlug });
    res.success(item.toJSON(), 'Project created', httpStatus.CREATED);
  }),
);

adminCmsRouter.patch(
  '/projects/:id',
  catchAsync(async (req: Request, res: Response) => {
    const update = { ...req.body };
    if (update.title && !update.slug) update.slug = slugify(update.title);
    const item = await Project.findByIdAndUpdate(
      String(req.params.id),
      { $set: update },
      { new: true },
    );
    if (!item) throw new ApiError(httpStatus.NOT_FOUND, 'Project not found');
    res.success(item.toJSON(), 'Project updated');
  }),
);

adminCmsRouter.delete(
  '/projects/:id',
  catchAsync(async (req: Request, res: Response) => {
    const item = await Project.findByIdAndDelete(String(req.params.id));
    if (!item) throw new ApiError(httpStatus.NOT_FOUND, 'Project not found');
    res.success({ id: String(req.params.id) }, 'Project deleted');
  }),
);
