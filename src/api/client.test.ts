import { describe, expect, it } from 'vitest';
import { AxiosError } from 'axios';
import { getErrorMessage } from './client';

describe('getErrorMessage', () => {
  it('returns the fallback for unknown error shapes', () => {
    expect(getErrorMessage({}, 'fallback')).toBe('fallback');
  });

  it('unwraps a plain Error message', () => {
    expect(getErrorMessage(new Error('boom'))).toBe('boom');
  });

  it('prefers the API `message` field on axios errors', () => {
    const error = new AxiosError('Request failed');
    error.response = {
      data: { message: 'Invalid credentials' },
      status: 400,
      statusText: 'Bad Request',
      headers: {},
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      config: {} as any,
    };
    expect(getErrorMessage(error)).toBe('Invalid credentials');
  });

  it('joins field-level validation errors', () => {
    const error = new AxiosError('Request failed');
    error.response = {
      data: { errors: [{ msg: 'Name is required' }, { msg: 'Subject is required' }] },
      status: 422,
      statusText: 'Unprocessable Entity',
      headers: {},
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      config: {} as any,
    };
    expect(getErrorMessage(error)).toBe('Name is required, Subject is required');
  });
});
