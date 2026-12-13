import { z } from "zod";

export const AgentItemSchema = z.object({
  headline: z.string().min(3),
  detail: z.string().min(10),
  kind: z.enum(["observation", "question", "risk", "opportunity"]),
  sourceIds: z.array(z.string()).min(1),
  reasoning: z.string().min(10),
});

export const AgentOutputSchema = z.object({
  items: z.array(AgentItemSchema).min(1).max(5),
});

export type AgentOutput = z.infer<typeof AgentOutputSchema>;

export const ExtractedMemorySchema = z.object({
  text: z.string().min(5),
  type: z
    .enum([
      "fact",
      "goal",
      "event",
      "preference",
      "decision",
      "signal",
      "open_loop",
      "professional_note",
    ])
    .catch("professional_note"),
  quote: z.string().min(3),
  confidence: z.number().min(0).max(1).catch(0.5),
  suggestedVisibility: z.enum(["share", "keep"]).catch("keep"),
});

export const ExtractionOutputSchema = z.object({
  items: z.array(ExtractedMemorySchema).max(12),
});

export type ExtractionOutput = z.infer<typeof ExtractionOutputSchema>;

export const PlanNarrativeSchema = z.object({
  headline: z.string().min(3).max(140),
  explanation: z.string().min(20).max(700),
  tradeoffs: z.array(z.string().max(180)).max(3),
  sourceIds: z.array(z.string()),
});

export type PlanNarrative = z.infer<typeof PlanNarrativeSchema>;
