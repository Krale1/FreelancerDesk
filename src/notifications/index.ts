import * as React from "react";
import * as Notifications from "expo-notifications";
import { AppState, Platform } from "react-native";
import { useSQLiteContext } from "expo-sqlite";

import {
  insertNotification,
  markNotificationsReadByCategory,
  selectUnreadNotificationCountsByUser,
} from "../database/sqlconstants";

export type NotificationCategory = "messages" | "contracts" | "requests";

export interface NotificationCounts {
  messages: number;
  contracts: number;
  requests: number;
}

let handlerSet = false;

function ensureHandler() {
  if (handlerSet) return;
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
  handlerSet = true;
}

function generateId(): string {
  return `${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

export async function requestNotificationPermissions(): Promise<boolean> {
  if (Platform.OS === "web") return false;
  ensureHandler();
  const settings = await Notifications.getPermissionsAsync();
  if (settings.granted) return true;
  const result = await Notifications.requestPermissionsAsync();
  return result.granted;
}

export async function createLocalNotification(
  db: ReturnType<typeof useSQLiteContext>,
  payload: {
    userId: string;
    category: NotificationCategory;
    title: string;
    body: string;
  }
): Promise<void> {
  const id = generateId();
  const createdAt = new Date().toISOString();
  await db.runAsync(insertNotification, [
    id,
    payload.userId,
    payload.category,
    payload.title,
    payload.body,
    0,
    createdAt,
  ]);

  if (Platform.OS !== "web") {
    ensureHandler();
    await Notifications.scheduleNotificationAsync({
      content: {
        title: payload.title,
        body: payload.body,
      },
      trigger: null,
    });
  }
}

export function useNotificationCounts(userId: string) {
  const db = useSQLiteContext();
  const [counts, setCounts] = React.useState<NotificationCounts>({
    messages: 0,
    contracts: 0,
    requests: 0,
  });

  const load = React.useCallback(async () => {
    if (!userId) {
      setCounts({ messages: 0, contracts: 0, requests: 0 });
      return;
    }
    const rows = await db.getAllAsync<{ category: NotificationCategory; count: number }>(
      selectUnreadNotificationCountsByUser,
      [userId]
    );
    const next: NotificationCounts = { messages: 0, contracts: 0, requests: 0 };
    for (const row of rows ?? []) {
      if (row.category in next) {
        next[row.category] = row.count ?? 0;
      }
    }
    setCounts(next);
  }, [db, userId]);

  React.useEffect(() => {
    void load();
  }, [load]);

  React.useEffect(() => {
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active") {
        void load();
      }
    });
    return () => {
      sub.remove();
    };
  }, [load]);

  React.useEffect(() => {
    const interval = setInterval(() => {
      void load();
    }, 3000);
    return () => clearInterval(interval);
  }, [load]);

  const markRead = React.useCallback(
    async (category: NotificationCategory) => {
      if (!userId) return;
      await db.runAsync(markNotificationsReadByCategory, [userId, category]);
      await load();
    },
    [db, load, userId]
  );

  return { counts, reload: load, markRead };
}
