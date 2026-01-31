import * as React from "react";
import { useSQLiteContext } from "expo-sqlite";
import { useQuery } from "@tanstack/react-query";

import { fetchFreelancerById } from "../../api/freelancers";
import {
  insertMessage,
  selectFreelancerProfileById,
  selectUserById,
  upsertFreelancerProfile,
} from "../../database/sqlconstants";
import type { FreelancerProfileRow } from "../FreelancerProfilePage/logic";
import { createLocalNotification } from "../../notifications";
import { makeChatRoomId, wsChat } from "../../services/wsChat";
import { ensureConversationEntities } from "../../services/ensureEntities";

export interface MessageFormData {
  subject: string;
  body: string;
}

export interface MessageFormErrors {
  subject?: string;
  body?: string;
}

interface UseSubmitMessageLogicResult {
  profile: FreelancerProfileRow | null;
  isLoadingProfile: boolean;
  errorProfile: string | null;
  values: MessageFormData;
  errors: MessageFormErrors;
  isSubmitting: boolean;
  setField: <K extends keyof MessageFormData>(
    key: K,
    value: MessageFormData[K]
  ) => void;
  submit: () => Promise<void>;
}

function generateId(): string {
  return `${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

function validate(values: MessageFormData): MessageFormErrors {
  const errors: MessageFormErrors = {};
  if (!values.subject.trim()) errors.subject = "Subject is required.";
  if (!values.body.trim()) errors.body = "Message is required.";
  return errors;
}

export function useSubmitMessageLogic(
  clientId: string,
  freelancerId: string
): UseSubmitMessageLogicResult {
  const db = useSQLiteContext();
  const [errorProfile, setErrorProfile] = React.useState<string | null>(null);
  const [localProfile, setLocalProfile] = React.useState<FreelancerProfileRow | null>(
    null
  );
  const [localProfileLoading, setLocalProfileLoading] = React.useState(true);
  const [clientName, setClientName] = React.useState("Client");

  const profileQuery = useQuery({
    queryKey: ["freelancer", freelancerId],
    queryFn: () => fetchFreelancerById(freelancerId),
    enabled: Boolean(freelancerId),
  });

  const [values, setValues] = React.useState<MessageFormData>({
    subject: "",
    body: "",
  });
  const [errors, setErrors] = React.useState<MessageFormErrors>({});
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const setField = React.useCallback(
    <K extends keyof MessageFormData>(key: K, value: MessageFormData[K]) => {
      setValues((prev) => ({ ...prev, [key]: value }));
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    },
    []
  );

  React.useEffect(() => {
    if (!profileQuery.data) return;
    const profile = profileQuery.data;
    void db.runAsync(upsertFreelancerProfile, [
      profile.id,
      profile.display_name,
      profile.headline,
      profile.bio,
      profile.skills_json,
      profile.github_username,
      profile.avatar_url,
      profile.created_at,
    ]);
  }, [db, profileQuery.data]);

  React.useEffect(() => {
    let cancelled = false;
    if (!clientId) return;
    (async () => {
      try {
        const row = await db.getFirstAsync<{ full_name: string }>(selectUserById, [
          clientId,
        ]);
        if (!cancelled && row?.full_name) {
          setClientName(row.full_name);
        }
      } catch {
        // ignore
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [clientId, db]);

  React.useEffect(() => {
    let cancelled = false;
    if (!freelancerId) {
      setLocalProfile(null);
      setLocalProfileLoading(false);
      return;
    }
    (async () => {
      try {
        setLocalProfileLoading(true);
        const row = await db.getFirstAsync<FreelancerProfileRow>(
          selectFreelancerProfileById,
          [freelancerId]
        );
        if (!cancelled) setLocalProfile(row ?? null);
      } catch {
        if (!cancelled) setLocalProfile(null);
      } finally {
        if (!cancelled) setLocalProfileLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [db, freelancerId]);

  React.useEffect(() => {
    if (profileQuery.isLoading || localProfileLoading) return;
    if (!profileQuery.data && !localProfile) {
      setErrorProfile("Freelancer profile not found.");
    } else {
      setErrorProfile(null);
    }
  }, [localProfile, localProfileLoading, profileQuery.data, profileQuery.isLoading]);

  const submit = React.useCallback(async () => {
    const nextErrors = validate(values);
    setErrors(nextErrors);
    const hasErrors = Object.values(nextErrors).some(Boolean);
    if (hasErrors) return;
    if (!clientId) throw new Error("Please log in to send a message.");
    if (!freelancerId) throw new Error("Missing freelancer information.");

    setIsSubmitting(true);
    try {
      // Ensure FK-related rows exist. This matters when the freelancer comes from the API (not created locally).
      const freelancer =
        profileQuery.data ??
        localProfile ?? {
          id: freelancerId,
          display_name: "Freelancer",
          headline: null,
          bio: null,
          skills_json: null,
          github_username: null,
          avatar_url: null,
          created_at: new Date().toISOString(),
        };
      await ensureConversationEntities(db, {
        client: { id: clientId, full_name: clientName },
        freelancer: {
          id: freelancerId,
          display_name: (freelancer as { display_name?: string | null }).display_name ?? "Freelancer",
          headline: (freelancer as { headline?: string | null }).headline ?? null,
          bio: (freelancer as { bio?: string | null }).bio ?? null,
          skills_json: (freelancer as { skills_json?: string | null }).skills_json ?? null,
          github_username: (freelancer as { github_username?: string | null }).github_username ?? null,
          avatar_url: (freelancer as { avatar_url?: string | null }).avatar_url ?? null,
          created_at: (freelancer as { created_at?: string }).created_at,
        },
      });

      const id = generateId();
      const createdAt = new Date().toISOString();
      await db.runAsync(insertMessage, [
        id,
        clientId,
        freelancerId,
        values.subject.trim(),
        values.body.trim(),
        createdAt,
      ]);
      await createLocalNotification(db, {
        userId: freelancerId,
        category: "messages",
        title: "New message",
        body: `${clientName}: ${values.subject.trim()}`,
      });

      // WS broadcast (stateless). Receiver will persist to SQLite.
      const room = makeChatRoomId(clientId, freelancerId);
      wsChat.join(room);
      wsChat.sendChat(room, {
        id,
        clientId,
        freelancerId,
        senderRole: "client",
        subject: values.subject.trim(),
        body: values.body.trim(),
        createdAt,
      });
    } finally {
      setIsSubmitting(false);
    }
  }, [clientId, freelancerId, values, db, clientName, profileQuery.data, localProfile]);

  return {
    profile: ((profileQuery.data ?? localProfile) ?? null) as FreelancerProfileRow | null,
    isLoadingProfile: profileQuery.isLoading || localProfileLoading,
    errorProfile:
      errorProfile ??
      (profileQuery.error instanceof Error
        ? profileQuery.error.message
        : profileQuery.error
          ? "Failed to load freelancer."
          : null),
    values,
    errors,
    isSubmitting,
    setField,
    submit,
  };
}
