import { NewsletterSubscriber } from '@/modules/newsletter/newsletter.model';

export const subscribeEmail = async (email: string) => {
  const normalized = email.toLowerCase();
  const existing = await NewsletterSubscriber.findOne({ email: normalized });
  if (existing) {
    return { email: existing.email, alreadySubscribed: true };
  }
  const subscriber = await NewsletterSubscriber.create({ email: normalized });
  return { email: subscriber.email, alreadySubscribed: false };
};
