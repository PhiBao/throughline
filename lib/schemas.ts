import { z } from "zod";

export const RoleSchema = z.enum(["advisor", "associate", "compliance", "client"]);
export const MemoryTypeSchema = z.enum([
  "fact",
  "goal",
  "event",
  "preference",
  "decision",
  "signal",
  "open_loop",
  "professional_note",
]);
export const MemoryStatusSchema = z.enum(["shared", "private", "retired", "proposed"]);
export const DatapackKindSchema = z.enum(["firm", "working", "shared"]);

export const DocumentRefSchema = z.object({
  id: z.string().min(3),
  filename: z.string().min(3),
  kind: z.enum(["statement", "notes", "policy", "plan", "research"]),
  content: z.string().min(20),
});

export const MemorySeedSchema = z.object({
  key: z.string().min(3),
  text: z.string().min(10),
  type: MemoryTypeSchema,
  quote: z.string().min(5),
  status: z.enum(["shared", "private"]),
});

export const MeetingSchema = z.object({
  id: z.string().min(3),
  clientId: z.string().min(3),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  kind: z.enum(["annual review", "planning session", "ad hoc call", "onboarding"]),
  title: z.string().min(3),
  notes: z.string().min(80),
  memories: z.array(MemorySeedSchema).min(3),
});

export const GoalSchema = z.object({
  name: z.string().min(2),
  amount: z.number().positive(),
  year: z.number().int().min(2026).max(2060),
  kind: z.enum(["retirement", "education", "home", "care", "emergency", "other"]),
});

export const PlanInputsSchema = z.object({
  currentAge: z.number().int().min(18).max(90),
  retireAge: z.number().int().min(40).max(80),
  assets: z.number().nonnegative(),
  annualContribution: z.number().nonnegative(),
  retirementExpenses: z.number().positive(),
  income: z.number().positive(),
  annualSavings: z.number(),
  goals: z.array(GoalSchema),
  assumptionReturn: z.number().min(0).max(0.12),
  assumptionInflation: z.number().min(0).max(0.08),
});

export const ClientSchema = z.object({
  id: z.string().min(2),
  name: z.string().min(2),
  household: z.string().min(2),
  age: z.number().int(),
  occupation: z.string().min(2),
  risk: z.string().min(2),
  summary: z.string().min(20),
  nextMeeting: z.object({
    at: z.string().datetime({ local: true }),
    purpose: z.string().min(5),
  }),
  plan: PlanInputsSchema,
  documents: z.array(DocumentRefSchema).min(1),
  meetings: z.array(MeetingSchema).min(1),
});

export const BriefItemSchema = z.object({
  id: z.string(),
  headline: z.string().min(3),
  detail: z.string().min(10),
  kind: z.enum(["observation", "question", "risk", "opportunity"]),
  memoryIds: z.array(z.string()),
  documentIds: z.array(z.string()),
  conversationIds: z.array(z.string()),
  reasoning: z.string().min(10),
});

export const BriefSectionSchema = z.object({
  agentId: z.string(),
  agentName: z.string(),
  remit: z.string(),
  items: z.array(BriefItemSchema),
  error: z.string().nullable(),
  tokens: z.object({ input: z.number(), output: z.number() }),
  conversationId: z.string().optional(),
  model: z.string().optional(),
});

export const BriefSchema = z.object({
  clientId: z.string(),
  preparedAt: z.string(),
  sections: z.array(BriefSectionSchema),
  sourceCount: z.number(),
  totalTokens: z.number(),
});

export const ProposalSchema = z.object({
  id: z.string(),
  text: z.string().min(5),
  type: MemoryTypeSchema,
  quote: z.string().min(3),
  confidence: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  suggestedVisibility: z.enum(["share", "keep"]),
  memoryId: z.string().optional(),
  meetingId: z.string().optional(),
});

export const AuditEntrySchema = z.object({
  id: z.string(),
  at: z.string(),
  actor: z.string(),
  action: z.enum(["proposed", "shared", "kept", "discarded", "retired", "reviewed"]),
  excerpt: z.string(),
  destination: z.enum(["collective memory", "private", "deleted", "superseded"]),
  targetMemoryId: z.string(),
});

export const DecisionSchema = z.object({
  proposalId: z.string(),
  action: z.enum(["share", "keep", "discard"]),
  text: z.string(),
});

export const LifeEventSchema = z.object({
  id: z.string(),
  label: z.string(),
  detail: z.string(),
  retireAgeDelta: z.number(),
  expenseDelta: z.number(),
  assetDelta: z.number().default(0),
  goal: GoalSchema.optional(),
});

export const ProjectionYearSchema = z.object({
  year: z.number(),
  age: z.number(),
  assets: z.number(),
  outflows: z.number(),
  net: z.number(),
});

export const ProjectionSchema = z.object({
  years: z.array(ProjectionYearSchema),
  fundedRatio: z.number(),
  firstShortfallYear: z.number().nullable(),
  retirementAssets: z.number(),
  requiredAssets: z.number(),
});
