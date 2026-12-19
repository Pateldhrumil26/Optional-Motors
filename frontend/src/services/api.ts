import { API_BASE_URL, ENDPOINTS } from '@/services/endpoints';
import type { ApiResponse, AuthResponse } from '@/types';

export class ApiClientError extends Error {
  status: number;
  details?: Record<string, string[]>;

  constructor(
    message: string,
    status: number,
    details?: Record<string, string[]>,
  ) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

const AUTH_STORAGE_KEY = 'optional_motors_auth_v1';

interface StoredAuthState {
  accessToken: string | null;
  refreshToken: string | null;
  user: unknown;
}

export function readStoredTokens(): {
  accessToken: string | null;
  refreshToken: string | null;
} {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return { accessToken: null, refreshToken: null };
    const parsed = JSON.parse(raw) as StoredAuthState;
    return {
      accessToken: parsed.accessToken || null,
      refreshToken: parsed.refreshToken || null,
    };
  } catch {
    return { accessToken: null, refreshToken: null };
  }
}

let refreshPromise: Promise<string | null> | null = null;
let onAuthUpdated: ((auth: AuthResponse) => void) | null = null;
let onAuthCleared: (() => void) | null = null;

export function registerAuthBridge(handlers: {
  onUpdated: (auth: AuthResponse) => void;
  onCleared: () => void;
}) {
  onAuthUpdated = handlers.onUpdated;
  onAuthCleared = handlers.onCleared;
}

async function tryRefreshAccessToken(): Promise<string | null> {
  if (refreshPromise) return refreshPromise;

  refreshPromise = (async () => {
    try {
      const { refreshToken } = readStoredTokens();
      const response = await fetch(`${API_BASE_URL}${ENDPOINTS.AUTH_REFRESH}`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(refreshToken ? { refreshToken } : {}),
      });

      const payload = (await response.json().catch(() => null)) as
        | ApiResponse<AuthResponse>
        | null;

      if (!response.ok || !payload?.success || !payload.data?.accessToken) {
        onAuthCleared?.();
        return null;
      }

      onAuthUpdated?.(payload.data);
      return payload.data.accessToken;
    } catch {
      onAuthCleared?.();
      return null;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

function extractDetailSummary(details?: Record<string, string[]>): string | null {
  if (!details || typeof details !== 'object') return null;
  const messages: string[] = [];
  for (const fieldErrors of Object.values(details)) {
    if (Array.isArray(fieldErrors)) {
      for (const msg of fieldErrors) {
        if (typeof msg === 'string' && msg.trim()) {
          messages.push(msg.trim());
        }
      }
    }
  }
  return messages.length > 0 ? messages.slice(0, 3).join(' ') : null;
}

function resolveHttpErrorMessage(
  status: number,
  payload: { message?: string; details?: Record<string, string[]> } | null,
  rawText: string,
): string {
  const detailSummary = extractDetailSummary(payload?.details);
  const serverMsg = payload?.message?.trim();

  if (serverMsg) {
    if (
      detailSummary &&
      serverMsg.toLowerCase().includes('validation') &&
      !serverMsg.includes(detailSummary)
    ) {
      return `${serverMsg}: ${detailSummary}`;
    }
    return serverMsg;
  }

  if (detailSummary) {
    return detailSummary;
  }

  const trimmedText = rawText.trim();
  if (
    trimmedText &&
    trimmedText.length < 240 &&
    !trimmedText.startsWith('<')
  ) {
    return trimmedText;
  }

  switch (status) {
    case 400:
      return 'Invalid request. Please check the entered details and try again.';
    case 401:
      return 'Invalid email or password, or your session has expired. Please sign in again.';
    case 403:
      return 'Access denied. Your account may be unverified, blocked, or lack permission.';
    case 404:
      return 'The requested item could not be found.';
    case 409:
      return 'This record already exists. Please use a different value.';
    case 422:
      return 'The submitted details could not be processed. Please review your inputs.';
    case 429:
      return 'Too many attempts. Please wait a moment and try again.';
    case 500:
      return 'Something went wrong on our side. Please try again in a moment.';
    case 502:
    case 503:
    case 504:
      return 'Our service is temporarily busy. Please try again in a few seconds.';
    default:
      return 'Something went wrong while processing your request. Please try again.';
  }
}

async function performFetch(
  url: string,
  init: RequestInit,
): Promise<Response> {
  try {
    return await fetch(url, init);
  } catch (err) {
    const isAbort = err instanceof DOMException && err.name === 'AbortError';
    if (isAbort) {
      throw new ApiClientError('This request took too long. Please try again.', 0);
    }
    throw new ApiClientError(
      'Unable to connect right now. Please check your internet connection and try again.',
      0,
    );
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit & { skipAuthRefresh?: boolean } = {},
): Promise<ApiResponse<T>> {
  const { skipAuthRefresh, ...fetchOptions } = options;
  const { accessToken } = readStoredTokens();

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((fetchOptions.headers as Record<string, string>) || {}),
  };

  if (accessToken && !headers.Authorization) {
    headers.Authorization = `Bearer ${accessToken}`;
  }

  let response = await performFetch(`${API_BASE_URL}${path}`, {
    cache: 'no-store',
    ...fetchOptions,
    credentials: 'include',
    headers,
  });

  if (
    response.status === 401 &&
    !skipAuthRefresh &&
    !path.startsWith('/auth/login') &&
    !path.startsWith('/auth/admin/login') &&
    !path.startsWith('/auth/register') &&
    !path.startsWith('/auth/refresh')
  ) {
    const newToken = await tryRefreshAccessToken();
    if (newToken) {
      headers.Authorization = `Bearer ${newToken}`;
      response = await performFetch(`${API_BASE_URL}${path}`, {
        ...fetchOptions,
        credentials: 'include',
        headers,
      });
    }
  }

  const rawText = await response.text().catch(() => '');
  let payload: (ApiResponse<T> & { details?: Record<string, string[]> }) | null =
    null;
  if (rawText) {
    try {
      payload = JSON.parse(rawText) as ApiResponse<T> & {
        details?: Record<string, string[]>;
      };
    } catch {
      payload = null;
    }
  }

  if (!response.ok || !payload?.success) {
    throw new ApiClientError(
      resolveHttpErrorMessage(response.status, payload, rawText),
      response.status,
      payload?.details,
    );
  }

  return payload;
}
