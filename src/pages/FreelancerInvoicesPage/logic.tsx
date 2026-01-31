import * as React from "react";
import { useSQLiteContext } from "expo-sqlite";

import { selectInvoicesByFreelancerIdDetailed } from "../../database/sqlconstants";

export type InvoiceStatus = "draft" | "sent" | "paid" | "overdue" | "cancelled";

export interface FreelancerInvoiceRow {
  id: string;
  contract_id: string;
  client_id: string;
  freelancer_id: string;
  amount: number;
  currency: string;
  due_date: string | null;
  status: InvoiceStatus;
  notes: string | null;
  created_at: string;
  paid_at: string | null;
  contract_title: string;
  client_name: string;
}

interface UseFreelancerInvoicesLogicResult {
  invoices: FreelancerInvoiceRow[];
  isLoading: boolean;
  error: string | null;
  reload: () => Promise<void>;
}

export function useFreelancerInvoicesLogic(
  freelancerId: string
): UseFreelancerInvoicesLogicResult {
  const db = useSQLiteContext();
  const [invoices, setInvoices] = React.useState<FreelancerInvoiceRow[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const load = React.useCallback(async () => {
    if (!freelancerId) {
      setInvoices([]);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setError(null);

    try {
      const invoiceRows = await db.getAllAsync<FreelancerInvoiceRow>(
        selectInvoicesByFreelancerIdDetailed,
        [freelancerId]
      );
      setInvoices(invoiceRows);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load invoices.");
    } finally {
      setIsLoading(false);
    }
  }, [db, freelancerId]);

  React.useEffect(() => {
    void load();
  }, [load]);

  return {
    invoices,
    isLoading,
    error,
    reload: load,
  };
}
