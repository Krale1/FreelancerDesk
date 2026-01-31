import * as React from "react";
import { useSQLiteContext } from "expo-sqlite";
import { useQuery } from "@tanstack/react-query";

import { fetchFreelancerById } from "../../api/freelancers";
import {
  insertJobRequest,
  selectFreelancerProfileById,
  selectUserById,
  upsertFreelancerProfile,
} from "../../database/sqlconstants";
import type { FreelancerProfileRow } from "../FreelancerProfilePage/logic";
import { createLocalNotification } from "../../notifications";
import { ensureConversationEntities } from "../../services/ensureEntities";

export interface JobRequestFormData {
  title: string;
  description: string;
  amount: string;
  deadline: string;
}

export interface JobRequestFormErrors {
  title?: string;
  description?: string;
  amount?: string;
}

interface UseSubmitJobRequestLogicResult {
  profile: FreelancerProfileRow | null;
  isLoadingProfile: boolean;
  errorProfile: string | null;
  values: JobRequestFormData;
  errors: JobRequestFormErrors;
  isSubmitting: boolean;
  setField: <K extends keyof JobRequestFormData>(
    key: K,
    value: JobRequestFormData[K]
  ) => void;
  submit: () => Promise<void>;
}

function generateId(): string {
  return `${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

function validate(values: JobRequestFormData): JobRequestFormErrors {
  const errors: JobRequestFormErrors = {};
  if (!values.title.trim()) errors.title = "Title is required.";
  if (!values.description.trim()) errors.description = "Description is required.";
  const amountValue = Number(values.amount);
  if (!values.amount.trim()) {
    errors.amount = "Amount is required.";
  } else if (!Number.isFinite(amountValue) || amountValue <= 0) {
    errors.amount = "Amount must be a positive number.";
  }
  return errors;
}

export function useSubmitJobRequestLogic(
  clientId: string,
  freelancerId: string
): UseSubmitJobRequestLogicResult {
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

  const [values, setValues] = React.useState<JobRequestFormData>({
    title: "",
    description: "",
    amount: "",
    deadline: "",
  });
  const [errors, setErrors] = React.useState<JobRequestFormErrors>({});
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const setField = React.useCallback(
    <K extends keyof JobRequestFormData>(key: K, value: JobRequestFormData[K]) => {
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
    if (!clientId) throw new Error("Please log in to send a request.");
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
      const amountValue = Number(values.amount);
      await db.runAsync(insertJobRequest, [
        id,
        clientId,
        freelancerId,
        values.title.trim(),
        values.description.trim(),
        amountValue,
        values.deadline.trim() || null,
        "pending",
        createdAt,
      ]);
      await createLocalNotification(db, {
        userId: freelancerId,
        category: "contracts",
        title: "New contract request",
        body: `${clientName} sent a request: ${values.title.trim()}`,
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
