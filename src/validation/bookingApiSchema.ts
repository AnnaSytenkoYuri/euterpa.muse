import { lessonFormatValues, vocalLevelValues } from "@/constants/formOptionsLabel";
import { z } from "zod";

const lessonTimeValues = [
  "09:00",
  "10:00",
  "11:00",
  "12:00",
  "13:00",
  "14:00",
] as const;

const nameWithoutControlCharacters = /^[^\p{Cc}]*$/u;

export const bookingApiSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2)
    .max(100)
    .regex(nameWithoutControlCharacters),

  email: z.email().max(254),

  phone: z.string().trim().min(8).max(40),

  lessonFormat: z.enum(lessonFormatValues),

  vocalLevel: z.enum(vocalLevelValues),

  lessonTime: z.enum(lessonTimeValues),

  date: z.coerce.date(),

  message: z.string().trim().max(500).optional(),
});

export type BookingApi = z.infer<typeof bookingApiSchema>;