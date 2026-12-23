import { createAuthClient } from 'better-auth/react';

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:3000'
).replace(/\/+$/, '');

export const authClient = createAuthClient({
  baseURL: API_BASE_URL,
  basePath: '/api/auth',
});