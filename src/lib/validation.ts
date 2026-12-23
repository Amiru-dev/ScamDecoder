import { z } from "zod";

export const AnalyzeRequestSchema = z.object({
  message: z
    .string()
    .trim()
    .min(4, "Please enter at least 4 characters so there is something to analyze.")
    .max(5000, "That message is too long. Please keep it under 5,000 characters."),
  channel: z.enum(["sms", "whatsapp", "email", "call", "social", "other"]).optional(),
  language: z.enum(["en", "hi"]).optional(),
  context: z.string().trim().max(300, "Context must be 300 characters or fewer.").optional(),
  stream: z.boolean().optional(),
});

export type AnalyzeRequest = z.infer<typeof AnalyzeRequestSchema>;
