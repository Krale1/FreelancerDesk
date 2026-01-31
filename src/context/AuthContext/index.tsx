import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Crypto from "expo-crypto";
import { useSQLiteContext } from "expo-sqlite";
import React from "react";

import {
  insertUser,
  selectUserByEmail,
  selectUserById,
  insertFreelancerProfile,
  selectFreelancerProfileById,
} from "../../database/sqlconstants";

export type UserRole = "client" | "freelancer";

export interface AuthUser {
  id: string;
  role: UserRole;
}

interface SessionData {
  userId: string;
}

interface RegisterPayload {
  role: UserRole;
  fullName: string;
  email: string;
  password: string;
}

interface AuthContextValue {
  isLoading: boolean;
  isAuthenticated: boolean;
  user: AuthUser | null;
  register: (payload: RegisterPayload) => Promise<void>;
  login: (payload: { email: string; password: string }) => Promise<void>;
  logout: () => Promise<void>;
}

const SESSION_KEY = "session_v1";
const AuthContext = React.createContext<AuthContextValue | null>(null);

function generateId(): string {
  return `${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

async function makeSaltHex(bytes = 16): Promise<string> {
  const salt = await Crypto.getRandomBytesAsync(bytes);
  return Array.from(salt)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function hashPassword(password: string, saltHex: string): Promise<string> {
  return await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    `${saltHex}:${password}`,
    { encoding: Crypto.CryptoEncoding.HEX }
  );
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const db = useSQLiteContext();
  const [isLoading, setIsLoading] = React.useState(true);
  const [user, setUser] = React.useState<AuthUser | null>(null);

  React.useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(SESSION_KEY);
        if (!raw) return;
        const session = JSON.parse(raw) as SessionData;
        const row = await db.getFirstAsync<{ id: string; role: UserRole }>(
          selectUserById,
          [session.userId]
        );
        if (!row) {
          await AsyncStorage.removeItem(SESSION_KEY);
          return;
        }
        if (!cancelled) setUser({ id: row.id, role: row.role });
      } catch {
        await AsyncStorage.removeItem(SESSION_KEY);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [db]);

  const register = React.useCallback(async (payload: RegisterPayload) => {
    const id = generateId();
    const createdAt = new Date().toISOString();
    const email = normalizeEmail(payload.email);
    const existingUser = await db.getFirstAsync<{ id: string }>(
      selectUserByEmail,
      [email]
    );
    if (existingUser) {
      throw new Error("An account with this email already exists.");
    }

    const saltHex = await makeSaltHex();
    const passwordHash = await hashPassword(payload.password, saltHex);
    await db.runAsync(insertUser, [
      id,
      payload.role,
      payload.fullName.trim(),
      email,
      saltHex,
      passwordHash,
      createdAt,
    ]);

    if (payload.role === "freelancer") {
      const existingProfile = await db.getFirstAsync<{ id: string }>(
        selectFreelancerProfileById,
        [id]
      );
      if (!existingProfile) {
        await db.runAsync(insertFreelancerProfile, [
          id, 
          payload.fullName.trim(),
          null,
          null,
          JSON.stringify([]),
          null,
          null,
          createdAt,
        ]);
      }
    }

    const nextUser: AuthUser = { id, role: payload.role };
    await AsyncStorage.setItem(
      SESSION_KEY,
      JSON.stringify({ userId: nextUser.id } satisfies SessionData)
    );
    setUser(nextUser);
  }, [db]);

  const login = React.useCallback(
    async (payload: { email: string; password: string }) => {
      const email = normalizeEmail(payload.email);

      const row = await db.getFirstAsync<{
        id: string;
        role: UserRole;
        password_salt: string;
        password_hash: string;
      }>(selectUserByEmail, [email]);

      if (!row) throw new Error("Invalid email or password.");

      const expected = await hashPassword(payload.password, row.password_salt);
      if (expected !== row.password_hash) throw new Error("Invalid email or password.");

      const nextUser: AuthUser = { id: row.id, role: row.role };
      await AsyncStorage.setItem(
        SESSION_KEY,
        JSON.stringify({ userId: nextUser.id } satisfies SessionData)
      );
      setUser(nextUser);
    },
    [db]
  );

  const logout = React.useCallback(async () => {
    await AsyncStorage.removeItem(SESSION_KEY);
    setUser(null);
  }, []);

  const value = React.useMemo<AuthContextValue>(
    () => ({
      isLoading,
      isAuthenticated: Boolean(user),
      user,
      register,
      login,
      logout,
    }),
    [isLoading, user, register, login, logout]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = React.useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}


