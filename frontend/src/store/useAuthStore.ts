import { create } from 'zustand';
import { registerAuthBridge } from '@/services/api';
import {
  fetchCurrentUserApi,
  loginAdminApi,
  loginCustomerApi,
  logoutApi,
  registerCustomerApi,
  verifyDirectEmailOtpApi,
  verifyRegistrationOtpApi,
  type LoginPayload,
  type RegisterOtpChallenge,
  type RegisterPayload,
} from '@/services/auth.service';
import type { AuthResponse, UserProfile } from '@/types';

const AUTH_STORAGE_KEY = 'optional_motors_auth_v1';

interface PersistedAuth {
  accessToken: string | null;
  refreshToken: string | null;
  user: UserProfile | null;
}

function readPersistedAuth(): PersistedAuth {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedAuth>;
      const accessToken = parsed.accessToken || null;
      const refreshToken = parsed.refreshToken || null;
      const user = accessToken || refreshToken ? (parsed.user || null) : null;
      return {
        accessToken,
        refreshToken,
        user,
      };
    }
  } catch {
    // ignore storage errors
  }
  return { accessToken: null, refreshToken: null, user: null };
}

function writePersistedAuth(data: PersistedAuth) {
  try {
    if (!data.accessToken && !data.user) {
      localStorage.removeItem(AUTH_STORAGE_KEY);
    } else {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(data));
    }
  } catch {
    // ignore storage errors
  }
}

interface AuthState {
  user: UserProfile | null;
  accessToken: string | null;
  refreshToken: string | null;
  initialized: boolean;
  loading: boolean;

  initAuth: () => Promise<void>;
  setAuthFromResponse: (auth: AuthResponse) => void;
  setUser: (user: UserProfile | null) => void;
  clearAuth: () => void;
  loginCustomer: (payload: LoginPayload) => Promise<AuthResponse>;
  loginAdmin: (payload: LoginPayload) => Promise<AuthResponse>;
  registerCustomer: (payload: RegisterPayload) => Promise<RegisterOtpChallenge>;
  verifyRegistrationOtp: (payload: {
    email: string;
    otp: string;
  }) => Promise<AuthResponse>;
  verifyDirectEmailOtp: (payload: {
    email: string;
    otp: string;
    name?: string;
    phone?: string;
  }) => Promise<AuthResponse>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<UserProfile | null>;
}

const initial = readPersistedAuth();

export const useAuthStore = create<AuthState>((set, get) => {
  const applyAuth = (auth: AuthResponse) => {
    const next: PersistedAuth = {
      accessToken: auth.accessToken,
      refreshToken: auth.refreshToken,
      user: auth.user,
    };
    writePersistedAuth(next);
    set({
      accessToken: auth.accessToken,
      refreshToken: auth.refreshToken,
      user: auth.user,
      initialized: true,
    });
  };

  const clearAuth = () => {
    writePersistedAuth({ accessToken: null, refreshToken: null, user: null });
    set({
      accessToken: null,
      refreshToken: null,
      user: null,
      initialized: true,
    });
  };

  registerAuthBridge({
    onUpdated: applyAuth,
    onCleared: clearAuth,
  });

  return {
    user: initial.user,
    accessToken: initial.accessToken,
    refreshToken: initial.refreshToken,
    initialized: false,
    loading: false,

    setAuthFromResponse: applyAuth,

    setUser: (user) => {
      const { accessToken, refreshToken } = get();
      writePersistedAuth({ accessToken, refreshToken, user });
      set({ user });
    },

    clearAuth,

    initAuth: async () => {
      const { accessToken, refreshToken } = get();
      if (!accessToken && !refreshToken) {
        set({ user: null, initialized: true });
        return;
      }

      set({ loading: true });
      try {
        const user = await fetchCurrentUserApi();
        const latest = get();
        writePersistedAuth({
          accessToken: latest.accessToken,
          refreshToken: latest.refreshToken,
          user,
        });
        set({ user, initialized: true, loading: false });
      } catch {
        clearAuth();
        set({ loading: false });
      }
    },

    loginCustomer: async (payload) => {
      const res = await loginCustomerApi(payload);
      applyAuth(res);
      return res;
    },

    loginAdmin: async (payload) => {
      const res = await loginAdminApi(payload);
      applyAuth(res);
      return res;
    },

    registerCustomer: async (payload) => {
      return registerCustomerApi(payload);
    },

    verifyRegistrationOtp: async (payload) => {
      const res = await verifyRegistrationOtpApi(payload);
      applyAuth(res);
      return res;
    },

    verifyDirectEmailOtp: async (payload) => {
      const res = await verifyDirectEmailOtpApi(payload);
      applyAuth(res);
      return res;
    },

    logout: async () => {
      const { refreshToken } = get();
      try {
        await logoutApi(refreshToken);
      } catch {
        // ignore network errors on logout
      } finally {
        clearAuth();
      }
    },

    refreshProfile: async () => {
      try {
        const user = await fetchCurrentUserApi();
        get().setUser(user);
        return user;
      } catch (err) {
        const status =
          typeof err === 'object' && err !== null && 'status' in err
            ? Number((err as { status?: unknown }).status)
            : 0;
        if (status === 401 || status === 403) {
          clearAuth();
          return null;
        }
        return get().user;
      }
    },
  };
});
