import { storage } from './storage';

const BASE_URL = 'http://localhost:8000/api';

export const getStoredToken = async (): Promise<string | null> => {
  return await storage.getItem('yatra_token');
};

export const setStoredToken = async (token: string): Promise<void> => {
  await storage.setItem('yatra_token', token);
};

export const clearStoredToken = async (): Promise<void> => {
  await storage.removeItem('yatra_token');
  await storage.removeItem('yatra_user');
};

function isFormData(body: unknown): body is FormData {
  return typeof FormData !== 'undefined' && body instanceof FormData;
}

export async function apiRequest<T = any>(
  endpoint: string,
  method: string = 'GET',
  body?: unknown
): Promise<T> {
  const token = await getStoredToken();
  const multipartBody = isFormData(body);
  const headers: Record<string, string> = multipartBody
    ? {}
    : { 'Content-Type': 'application/json' };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    method,
    headers,
    body: body === undefined ? undefined : multipartBody ? body : JSON.stringify(body),
  });

  const responseText = await response.text();
  let data: any;
  if (responseText) {
    try {
      data = JSON.parse(responseText);
    } catch {
      if (!response.ok) {
        throw new Error(responseText);
      }
      throw new Error('The server returned an invalid response.');
    }
  }

  if (!response.ok) {
    throw new Error(data?.message || 'Something went wrong');
  }
  return data;
}
