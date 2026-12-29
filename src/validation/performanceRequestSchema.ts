import { z } from "zod";

export const performanceRequestSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "name"),

  email: z
    .string()
    .trim()
    .email("email"),

  phone: z.string().trim().optional(),

  message: z.string().trim().optional(),
});

export type PerformanceRequestInput = z.infer<
  typeof performanceRequestSchema
>;

const nameWithoutControlCharacters = /^[^\p{Cc}]*$/u;

export const performanceRequestApiSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2)
    .max(100)
    .regex(nameWithoutControlCharacters),

  email: z.string().trim().email().max(254),

  phone: z
    .string()
    .trim()
    .max(40)
    .refine((value) => value.length === 0 || value.length >= 8)
    .optional(),

  message: z.string().trim().max(4000).optional(),
});
