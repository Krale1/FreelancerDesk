import * as React from "react";
import { useSQLiteContext } from "expo-sqlite";

import {
  insertContract,
  insertInvoice,
  selectContractsByFreelancerIdDetailed,
  selectJobRequestsByFreelancerIdDetailed,
  updateContractStatus,
  updateJobRequestStatus,
} from "../../database/sqlconstants";
import { createLocalNotification } from "../../notifications";

export type JobRequestStatus = "pending" | "accepted" | "rejected";
export type ContractStatus = "active" | "submitted" | "completed" | "cancelled";

export interface FreelancerJobRequestRow {
  id: string;
  client_id: string;
  freelancer_id: string;
  title: string;
  description: string;
  amount: number;
  deadline: string | null;
  status: JobRequestStatus;
  created_at: string;
  client_name: string;
}

export interface FreelancerContractRow {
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
  client_name: string;
}

interface UseFreelancerContractsLogicResult {
  pendingRequests: FreelancerJobRequestRow[];
  contracts: FreelancerContractRow[];
  isLoading: boolean;
  error: string | null;
  acceptRequest: (request: FreelancerJobRequestRow) => Promise<void>;
  rejectRequest: (request: FreelancerJobRequestRow) => Promise<void>;
  updateContractStatus: (id: string, status: ContractStatus) => Promise<void>;
  reload: () => Promise<void>;
}

function generateId(): string {
  return `${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

function addDays(dateString: string, days: number): string | null {
  const date = new Date(`${dateString}T00:00:00`);
  if (Number.isNaN(date.getTime())) return null;
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

export function useFreelancerContractsLogic(
  freelancerId: string
): UseFreelancerContractsLogicResult {
  const db = useSQLiteContext();
  const [pendingRequests, setPendingRequests] = React.useState<FreelancerJobRequestRow[]>([]);
  const [contracts, setContracts] = React.useState<FreelancerContractRow[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const load = React.useCallback(async () => {
    if (!freelancerId) {
      setPendingRequests([]);
      setContracts([]);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setError(null);

    try {
      const requestRows = await db.getAllAsync<FreelancerJobRequestRow>(
        selectJobRequestsByFreelancerIdDetailed,
        [freelancerId]
      );
      const pending = requestRows.filter((row) => row.status === "pending");
      setPendingRequests(pending);

      const contractRows = await db.getAllAsync<FreelancerContractRow>(
        selectContractsByFreelancerIdDetailed,
        [freelancerId]
      );
      setContracts(contractRows);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load contracts.");
    } finally {
      setIsLoading(false);
    }
  }, [db, freelancerId]);

  React.useEffect(() => {
    void load();
  }, [load]);

  const acceptRequest = React.useCallback(
    async (request: FreelancerJobRequestRow) => {
      if (!freelancerId) {
        throw new Error("Please log in to accept requests.");
      }
      const id = generateId();
      const createdAt = new Date().toISOString();
      await db.runAsync(updateJobRequestStatus, ["accepted", request.id]);
      await db.runAsync(insertContract, [
        id,
        request.id,
        request.client_id,
        request.freelancer_id,
        request.title.trim(),
        request.description.trim(),
        null,
        request.deadline,
        request.amount,
        "USD",
        null,
        null,
        "active",
        createdAt,
      ]);
      const dueDate = request.deadline ? addDays(request.deadline, 7) : null;
      await db.runAsync(insertInvoice, [
        generateId(),
        id,
        request.client_id,
        request.freelancer_id,
        request.amount,
        "USD",
        dueDate,
        "sent",
        null,
        createdAt,
        null,
      ]);
      await createLocalNotification(db, {
        userId: request.client_id,
        category: "requests",
        title: "Contract accepted",
        body: `Your request "${request.title}" was accepted.`,
      });
      await load();
    },
    [db, freelancerId, load]
  );

  const rejectRequest = React.useCallback(
    async (request: FreelancerJobRequestRow) => {
      await db.runAsync(updateJobRequestStatus, ["rejected", request.id]);
      await createLocalNotification(db, {
        userId: request.client_id,
        category: "requests",
        title: "Contract declined",
        body: `Your request "${request.title}" was declined.`,
      });
      await load();
    },
    [db, load]
  );

  const updateContractStatusById = React.useCallback(
    async (id: string, status: ContractStatus) => {
      await db.runAsync(updateContractStatus, [status, id]);
      if (status === "submitted") {
        const contract = contracts.find((item) => item.id === id);
        if (contract) {
          await createLocalNotification(db, {
            userId: contract.client_id,
            category: "requests",
            title: "Job submitted",
            body: `The freelancer submitted "${contract.title}" for review.`,
          });
        }
      }
      await load();
    },
    [db, load, contracts]
  );

  return {
    pendingRequests,
    contracts,
    isLoading,
    error,
    acceptRequest,
    rejectRequest,
    updateContractStatus: updateContractStatusById,
    reload: load,
  };
}
