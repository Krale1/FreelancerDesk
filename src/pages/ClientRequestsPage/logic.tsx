import * as React from "react";
import { useSQLiteContext } from "expo-sqlite";

import {
  deleteJobRequestById,
  insertTestimonial,
  selectContractsByClientIdDetailed,
  selectJobRequestsByClientIdDetailed,
  selectTestimonialsByClientId,
  selectUserById,
  updateInvoiceStatusByContractId,
  updateContractStatus,
} from "../../database/sqlconstants";

export type JobRequestStatus = "pending" | "accepted" | "rejected";

export interface ClientJobRequestRow {
  id: string;
  client_id: string;
  freelancer_id: string;
  title: string;
  description: string;
  amount: number;
  deadline: string | null;
  status: JobRequestStatus;
  created_at: string;
  freelancer_name: string;
}

export type ContractStatus = "active" | "submitted" | "completed" | "cancelled";

export interface ClientContractRow {
  id: string;
  job_request_id: string;
  client_id: string;
  freelancer_id: string;
  title: string;
  summary: string | null;
  budget_range: string | null;
  deadline: string | null;
  amount: number;
  currency: string;
  start_date: string | null;
  end_date: string | null;
  status: ContractStatus;
  created_at: string;
  freelancer_name: string;
}

export interface ClientTestimonialRow {
  id: string;
  freelancer_id: string;
  client_id: string | null;
  contract_id: string | null;
  client_name: string;
  client_title: string | null;
  rating: number | null;
  comment: string;
  created_at: string;
}

interface UseClientRequestsLogicResult {
  items: ClientJobRequestRow[];
  contracts: ClientContractRow[];
  testimonials: ClientTestimonialRow[];
  isLoading: boolean;
  error: string | null;
  cancelRequest: (id: string) => Promise<void>;
  updateContractStatus: (id: string, status: ContractStatus) => Promise<void>;
  createTestimonial: (input: {
    contract: ClientContractRow;
    rating: number;
    comment: string;
    clientTitle?: string | null;
  }) => Promise<void>;
  reload: () => Promise<void>;
}

export function useClientRequestsLogic(clientId: string): UseClientRequestsLogicResult {
  const db = useSQLiteContext();
  const [items, setItems] = React.useState<ClientJobRequestRow[]>([]);
  const [contracts, setContracts] = React.useState<ClientContractRow[]>([]);
  const [testimonials, setTestimonials] = React.useState<ClientTestimonialRow[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [clientName, setClientName] = React.useState<string>("");

  const load = React.useCallback(async () => {
    if (!clientId) {
      setItems([]);
      setContracts([]);
      setTestimonials([]);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const userRow = await db.getFirstAsync<{ full_name: string }>(selectUserById, [
        clientId,
      ]);
      setClientName(userRow?.full_name ?? "Client");

      const rows = await db.getAllAsync<ClientJobRequestRow>(
        selectJobRequestsByClientIdDetailed,
        [clientId]
      );
      setItems(rows);

      const contractRows = await db.getAllAsync<ClientContractRow>(
        selectContractsByClientIdDetailed,
        [clientId]
      );
      setContracts(contractRows);

      const testimonialRows = await db.getAllAsync<ClientTestimonialRow>(
        selectTestimonialsByClientId,
        [clientId]
      );
      setTestimonials(testimonialRows);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load requests.");
    } finally {
      setIsLoading(false);
    }
  }, [db, clientId]);

  React.useEffect(() => {
    void load();
  }, [load]);

  const cancelRequest = React.useCallback(
    async (id: string) => {
      await db.runAsync(deleteJobRequestById, [id]);
      await load();
    },
    [db, load]
  );

  const updateContractStatusById = React.useCallback(
    async (id: string, status: ContractStatus) => {
      await db.runAsync(updateContractStatus, [status, id]);
      if (status === "completed") {
        const paidAt = new Date().toISOString();
        await db.runAsync(updateInvoiceStatusByContractId, ["paid", paidAt, id]);
      }
      await load();
    },
    [db, load]
  );

  const createTestimonial = React.useCallback(
    async (input: {
      contract: ClientContractRow;
      rating: number;
      comment: string;
      clientTitle?: string | null;
    }) => {
      const id = `${Date.now()}_${Math.random().toString(16).slice(2)}`;
      const createdAt = new Date().toISOString();
      await db.runAsync(insertTestimonial, [
        id,
        input.contract.freelancer_id,
        clientId,
        input.contract.id,
        clientName || "Client",
        input.clientTitle?.trim() || null,
        input.rating,
        input.comment.trim(),
        createdAt,
      ]);
      await load();
    },
    [clientId, clientName, db, load]
  );

  return {
    items,
    contracts,
    testimonials,
    isLoading,
    error,
    cancelRequest,
    updateContractStatus: updateContractStatusById,
    createTestimonial,
    reload: load,
  };
}
