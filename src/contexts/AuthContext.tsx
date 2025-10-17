import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import type { User } from "../types/types";
import { getUsers } from "../api/api";

type AuthContextType = {
  user: User | null;
  login: (userId: number) => void;
  logout: () => void;
  users: User[];
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);

  useEffect(() => {
    async function loadUsers() {
      try {
        const list = await getUsers();
        setUsers(list);
      } catch (err) {
        console.error(err);
      }
    }
    loadUsers();
  }, []);

  useEffect(() => {
    const raw = localStorage.getItem("auth_user");
    if (raw) {
      try {
        setUser(JSON.parse(raw));
      } catch (err) {
        console.error("failed to parse auth_user from localStorage", err);
      }
    }
  }, []);

  function login(userId: number) {
    const u = users.find((x) => x.id === userId) ?? null;
    setUser(u);
    localStorage.setItem("auth_user", JSON.stringify(u));
  }

  function logout() {
    setUser(null);
    localStorage.removeItem("auth_user");
  }

  return <AuthContext.Provider value={{ user, login, logout, users }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
