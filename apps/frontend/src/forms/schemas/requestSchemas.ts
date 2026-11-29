import { z } from 'zod';

export const saveRequestSchema = z.object({
  name: z.string().min(1, 'Request name is required').trim(),
  locationId: z.string().min(1, 'Please select a location'),
  requestType: z.enum(['http', 'graphql']).optional(),
  method: z.enum(['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS']).optional(),
});

export type SaveRequestFormValues = z.infer<typeof saveRequestSchema>;
