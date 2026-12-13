import type { z } from "zod";
import type {
  AuditEntrySchema,
  BriefItemSchema,
  BriefSchema,
  BriefSectionSchema,
  ClientSchema,
  DatapackKindSchema,
  DecisionSchema,
  DocumentRefSchema,
  GoalSchema,
  LifeEventSchema,
  MeetingSchema,
  MemorySeedSchema,
  MemoryStatusSchema,
  MemoryTypeSchema,
  PlanInputsSchema,
  ProjectionSchema,
  ProjectionYearSchema,
  ProposalSchema,
  RoleSchema,
} from "./schemas";

export type Role = z.infer<typeof RoleSchema>;
export type MemoryType = z.infer<typeof MemoryTypeSchema>;
export type MemoryStatus = z.infer<typeof MemoryStatusSchema>;
export type DatapackKind = z.infer<typeof DatapackKindSchema>;
export type DocumentRef = z.infer<typeof DocumentRefSchema>;
export type MemorySeed = z.infer<typeof MemorySeedSchema>;
export type Meeting = z.infer<typeof MeetingSchema>;
export type Goal = z.infer<typeof GoalSchema>;
export type PlanInputs = z.infer<typeof PlanInputsSchema>;
export type Client = z.infer<typeof ClientSchema>;
export type BriefItem = z.infer<typeof BriefItemSchema>;
export type BriefSection = z.infer<typeof BriefSectionSchema>;
export type Brief = z.infer<typeof BriefSchema>;
export type Proposal = z.infer<typeof ProposalSchema>;
export type AuditEntry = z.infer<typeof AuditEntrySchema>;
export type Decision = z.infer<typeof DecisionSchema>;
export type LifeEvent = z.infer<typeof LifeEventSchema>;
export type Projection = z.infer<typeof ProjectionSchema>;
export type ProjectionYear = z.infer<typeof ProjectionYearSchema>;

export type StoredMemory = {
  id: string;
  memory: string;
  score?: number;
  raw_similarity_score?: number;
  created_at?: string;
  metadata?: Record<string, unknown>;
};
