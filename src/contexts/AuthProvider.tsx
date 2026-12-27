import {
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { AuthContext } from "./AuthContext";

import {
  getCurrentUser,
  login as loginRequest,
  logout as logoutRequest,
  register as registerRequest,
} from "@/features/auth/api/authApi";

import type {
  LoginRequest,
  RegisterRequest,
  User,
} from "@/types/auth";

import {
  clearTokens,
  getToken,
  setToken,
} from "@/services/storage";
import { isServerUnreachable } from "@/lib/axios";
import queryClient from "@/lib/queryClient";
import { useOrganizationStore } from "@/store/organizationStore";

type Props = {
  children: ReactNode;
};

export function AuthProvider({
  children,
}: Props) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [unreachable, setUnreachable] = useState(false);

  async function loadUser() {
    setLoading(true);
    setUnreachable(false);

    try {
      const me = await getCurrentUser();
      setUser(me);
    } catch (error) {
      if (isServerUnreachable(error)) {
        // A weak signal must not log anyone out.
        setUnreachable(true);
      } else {
        clearTokens();
        setUser(null);
      }
    } finally {
      setLoading(false);
    }
  }

  async function login(
    credentials: LoginRequest
  ) {
    const data = await loginRequest(credentials);

    setToken(data.access_token);

    await loadUser();
  }

  async function register(
    data: RegisterRequest
  ) {
    await registerRequest(data);

    await login({
      email: data.email,
      password: data.password,
    });
  }

  async function logout() {
    try {
      await logoutRequest();
    } catch {
      // Still sign out on this device if the server cannot be reached.
    } finally {
      clearTokens();
      setUser(null);
      useOrganizationStore.getState().clearOrganization();
      queryClient.clear();
    }
  }

  async function refreshUser() {
    await loadUser();
  }

  useEffect(() => {
    function handleSessionExpired() {
      logout();
    }

    window.addEventListener("cybrez:auth-session-expired", handleSessionExpired);

    if (getToken()) {
      loadUser();
    } else {
      setLoading(false);
    }

    return () => {
      window.removeEventListener("cybrez:auth-session-expired", handleSessionExpired);
    };
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      authenticated: !!user,
      login,
      register,
      logout,
      refreshUser,
    }),
    [user, loading]
  );

  if (unreachable && !user) {
    return (
      <div className="cybrez-unreachable" role="alert">
        <h1>CYBREZ cannot be reached</h1>
        <p>Check your internet connection and try again.</p>
        <button
          type="button"
          className="cybrez-button cybrez-button-primary"
          onClick={loadUser}
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}