import { z } from 'zod'

const day = z.object({
  open: z.boolean(),
  from: z.string().max(5),
  to: z.string().max(5),
})

const short = z.string().max(400)

/** The form's JSON: types only; the rules live in the domain. */
export const siteSettingsSchema = z.object({
  whatsapp: short,
  contactEmail: short,
  city: short,
  notifyEmail: short,
  hoursVisible: z.boolean(),
  hours: z.object({ weekdays: day, saturday: day, sunday: day }),
  social: z.object({
    instagram: short,
    facebook: short,
    linkedin: short,
    tiktok: short,
    youtube: short,
  }),
  seoTitle: short,
  seoDescription: short,
  shareImageId: z.uuid().nullable(),
})
