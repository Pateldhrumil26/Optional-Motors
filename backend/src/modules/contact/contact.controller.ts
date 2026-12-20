import { Request, Response } from 'express';
import httpStatus from 'http-status';
import * as contactService from '@/modules/contact/contact.service';
import { catchAsync } from '@/shared/utils/catchAsync';

export const submitMessage = catchAsync(async (req: Request, res: Response) => {
  const contact = await contactService.submitContact(req.body);
  res.success(
    { id: String(contact._id) },
    'Thanks for reaching out! Our Saturn Light concierge team will reply shortly.',
    httpStatus.CREATED,
  );
});

export const listAdminMessages = catchAsync(
  async (req: Request, res: Response) => {
    const search =
      typeof req.query.search === 'string' ? req.query.search : undefined;
    const messages = await contactService.listAdminContacts(search);
    res.success(messages);
  },
);

export const deleteAdminMessage = catchAsync(
  async (req: Request, res: Response) => {
    const result = await contactService.deleteAdminContact(
      String(req.params.id),
    );
    res.success(result, 'Contact message deleted');
  },
);
