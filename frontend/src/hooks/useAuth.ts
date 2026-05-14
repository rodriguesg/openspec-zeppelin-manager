import { useState, useEffect, useCallback } from "react";
import { getSession, login as cognitoLogin, logout as cognitoLogout } from "@/lib/cognito";

interface AuthUser {
  email: string;
  perfil: string;
}

const DEV_AUTH = import.meta.env.VITE_DEV_AUTH === "true";
const DEV_USER: AuthUser = { email: "dev@local.dev", perfil: "admin" };

export function useAuth() {
  const [user, setUser] = useState<AuthUser | null>(DEV_AUTH ? DEV_USER : null);
  const [loading, setLoading] = useState(!DEV_AUTH);

  const loadUser = useCallback(async () => {
    if (DEV_AUTH) return;
    try {
      const session = await getSession();
      const payload = session.getIdToken().decodePayload();
      setUser({ email: payload.email, perfil: payload["custom:perfil"] ?? "mecanico" });
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadUser(); }, [loadUser]);

  const login = async (email: string, password: string) => {
    if (DEV_AUTH) return;
    await cognitoLogin(email, password);
    await loadUser();
  };

  const logout = () => {
    if (DEV_AUTH) return;
    cognitoLogout();
    setUser(null);
  };

  return { user, loading, login, logout };
}
