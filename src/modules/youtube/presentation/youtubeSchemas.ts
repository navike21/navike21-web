import { z } from 'zod'

import {
  ACCEPTED_VIDEO_TYPES,
  VIDEO_CATEGORIES,
} from '../domain/scheduledVideo'

const checkbox = z
  .union([z.literal('on'), z.null()])
  .transform((value) => value === 'on')

/** The form's fields: types only; YouTube's rules live in the domain. */
export const scheduleVideoSchema = z.object({
  title: z.string().max(400),
  description: z.string().max(20_000),
  tags: z.string().max(2000),
  categoryId: z.enum(VIDEO_CATEGORIES),
  madeForKids: checkbox,
  containsSyntheticMedia: checkbox,
  publishAt: z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/),
  fileUrl: z.url(),
  filePathname: z.string().min(1).max(500),
  filename: z.string().min(1).max(300),
  contentType: z.enum(ACCEPTED_VIDEO_TYPES),
  sizeBytes: z.coerce.number().int().nonnegative(),
})

export const videoIdSchema = z.uuid()
