import { create } from 'zustand';

type AuthState = {
  isLoggedIn: boolean;
  isAdmin: boolean;
  login: (asAdmin?: boolean) => void;
  logout: () => void;
  toggleAdmin: () => void;
};

const STORAGE_KEY = 'auth-state';

function saveState(state: Pick<AuthState, 'isLoggedIn' | 'isAdmin'>) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {}
}

function loadState(): Pick<AuthState, 'isLoggedIn' | 'isAdmin'> | undefined {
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
  };
  return {
    ...initial,
    login: (asAdmin = false) => {
      const next = { isLoggedIn: true, isAdmin: asAdmin };
      saveState(next);
      set(next);
    },
    logout: () => {
      const next = { isLoggedIn: false, isAdmin: false };
      saveState(next);
      set(next);
    },
    toggleAdmin: () => set((s) => {
      const next = { isLoggedIn: s.isLoggedIn, isAdmin: !s.isAdmin };
      saveState(next);
      return next;
    }),
  };
});
