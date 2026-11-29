import { describe, it, expect } from 'vitest';
import { saveRequestSchema } from '../../../forms/schemas/requestSchemas';

describe('saveRequestSchema', () => {
  it('accepts valid data', () => {
    const result = saveRequestSchema.safeParse({
      name: 'GET /users',
      locationId: 'collection:col-1',
    });
    expect(result.success).toBe(true);
  });

  it('accepts a folder location', () => {
    const result = saveRequestSchema.safeParse({
      name: 'GET /users',
      locationId: 'folder:folder-1',
    });
    expect(result.success).toBe(true);
  });

  it('accepts create-mode fields (request type and method)', () => {
    const result = saveRequestSchema.safeParse({
      name: 'Create User',
      locationId: 'collection:col-1',
      requestType: 'http',
      method: 'POST',
    });
    expect(result.success).toBe(true);
  });

  it('rejects invalid HTTP method', () => {
    const result = saveRequestSchema.safeParse({
      name: 'Test',
      locationId: 'collection:col-1',
      method: 'INVALID',
    });
    expect(result.success).toBe(false);
  });

  it('rejects empty name', () => {
    const result = saveRequestSchema.safeParse({
      name: '',
      locationId: 'collection:col-1',
    });
    expect(result.success).toBe(false);
  });

  it('rejects empty locationId', () => {
    const result = saveRequestSchema.safeParse({
      name: 'Test',
      locationId: '',
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('Please select a location');
    }
  });

  it('trims name whitespace', () => {
    const result = saveRequestSchema.safeParse({
      name: '  GET /users  ',
      locationId: 'collection:col-1',
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.name).toBe('GET /users');
    }
  });
});
