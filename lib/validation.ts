import { z } from 'zod';

export const SocioeconomicMetricSchema = z.object({
  poverty_index: z.number().min(0).max(1),
  literacy_rate: z.number().min(0).max(100),
  health_access: z.number().min(0).max(100),
  employment_rate: z.number().min(0).max(100),
  housing_quality: z.number().min(0).max(100),
  water_sanitation_access: z.number().min(0).max(100),
  custom_fields: z.record(
    z.string().max(50),
    z.union([z.number().min(0).max(100), z.string().max(200)])
  ).optional(),
});

export const DataSubmissionSchema = z.object({
  location: z.string().min(3, 'Location must be at least 3 characters'),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  metrics: SocioeconomicMetricSchema,
  submission_type: z.enum(['form', 'csv', 'api']),
});

export const TaskCreationSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters').max(200),
  description: z.string().min(20, 'Description must be at least 20 characters'),
  location: z.string().min(3),
  priority: z.enum(['critical', 'high', 'medium', 'low']),
});

export const NGORegistrationSchema = z.object({
  name: z.string().min(3),
  email: z.string().email(),
  region: z.string().min(2),
  description: z.string().min(10),
});

export const TaskClaimSchema = z.object({
  task_id: z.string().uuid(),
  ngo_id: z.string().uuid(),
});

export const TaskProgressSchema = z.object({
  task_id: z.string().uuid(),
  status: z.enum(['in_progress', 'completed']),
  notes: z.string().optional(),
  proof_urls: z.array(z.string().url()).optional(),
});

export const VerificationSchema = z.object({
  task_id: z.string().uuid(),
  status: z.enum(['verified', 'rejected']),
  notes: z.string().optional(),
  proof_urls: z.array(z.string().url()).optional(),
});

// Type exports
export type SocioeconomicMetric = z.infer<typeof SocioeconomicMetricSchema>;
export type DataSubmission = z.infer<typeof DataSubmissionSchema>;
export type TaskCreation = z.infer<typeof TaskCreationSchema>;
export type NGORegistration = z.infer<typeof NGORegistrationSchema>;
export type TaskClaim = z.infer<typeof TaskClaimSchema>;
export type TaskProgress = z.infer<typeof TaskProgressSchema>;
export type Verification = z.infer<typeof VerificationSchema>;
