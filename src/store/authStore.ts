import { create } from 'zustand';

export type User = {
  name: string;
  email: string;
  role: string;
  image?: string;
};

type AuthState = {
  isLoggedIn: boolean;
  isAdmin: boolean;
  accessToken?: string | null;
  user?: User | null;
  login: (params: { token?: string | null, asAdmin?: boolean, user?: User }) => void;
  logout: () => void;
  setAccessToken: (token: string | null) => void;
  setUser: (user: User | null) => void;
};

const STORAGE_KEY = 'auth-state';

function saveState(state: Pick<AuthState, 'isLoggedIn' | 'isAdmin' | 'user'>) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore localStorage errors
  }
}

function loadState(): Pick<AuthState, 'isLoggedIn' | 'isAdmin' | 'user'> | undefined {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return undefined;
    return JSON.parse(raw);
  } catch {
    return undefined;
  }
}

export const useAuthStore = create<AuthState>((set) => {
  const persisted = loadState();
  const initial = {
    isLoggedIn: persisted?.isLoggedIn ?? false,
    isAdmin: persisted?.isAdmin ?? false,
    accessToken: null,
    user: persisted?.user ?? null,
  };
  return {
    ...initial,
    login: (params) => {
      const next = { isLoggedIn: true, isAdmin: params.asAdmin ?? false, user: params.user ?? null };
      saveState(next);
      set({ ...next, accessToken: params.token ?? null });
    },
    logout: () => {
      const next = { isLoggedIn: false, isAdmin: false, user: null };
      saveState(next);
      set({ ...next, accessToken: null });
    },
    setAccessToken: (token) => set({ accessToken: token }),
    setUser: (user) => set({ user }),
  };
});
