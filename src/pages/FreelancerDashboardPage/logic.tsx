import * as React from "react";
import { useSQLiteContext } from "expo-sqlite";
import { useFocusEffect } from "@react-navigation/native";

import {
  selectActiveContractsCountByFreelancerId,
  selectCompletedContractsCountByFreelancerId,
  selectPendingInvoicesCountByFreelancerId,
  selectTestimonialsByFreelancerId,
} from "../../database/sqlconstants";

interface UseFreelancerDashboardLogicResult {
  activeContracts: number;
  pendingInvoices: number;
  completedProjects: number;
  testimonials: {
    id: string;
    client_name: string;
    client_title: string | null;
    rating: number | null;
    comment: string;
    created_at: string;
  }[];
  isLoading: boolean;
  error: string | null;
  reload: () => Promise<void>;
}

export function useFreelancerDashboardLogic(
  freelancerId: string
): UseFreelancerDashboardLogicResult {
  const db = useSQLiteContext();
  const [activeContracts, setActiveContracts] = React.useState(0);
  const [pendingInvoices, setPendingInvoices] = React.useState(0);
  const [completedProjects, setCompletedProjects] = React.useState(0);
  const [testimonials, setTestimonials] = React.useState<
    UseFreelancerDashboardLogicResult["testimonials"]
  >([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const load = React.useCallback(async () => {
    if (!freelancerId) {
      setActiveContracts(0);
      setPendingInvoices(0);
      setCompletedProjects(0);
      setTestimonials([]);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const activeRow = await db.getFirstAsync<{ count: number }>(
        selectActiveContractsCountByFreelancerId,
        [freelancerId]
      );
      const pendingRow = await db.getFirstAsync<{ count: number }>(
        selectPendingInvoicesCountByFreelancerId,
        [freelancerId]
      );
      const completedRow = await db.getFirstAsync<{ count: number }>(
        selectCompletedContractsCountByFreelancerId,
        [freelancerId]
      );
      const testimonialRows = await db.getAllAsync<UseFreelancerDashboardLogicResult["testimonials"][number]>(
        selectTestimonialsByFreelancerId,
        [freelancerId]
      );
      setActiveContracts(activeRow?.count ?? 0);
      setPendingInvoices(pendingRow?.count ?? 0);
      setCompletedProjects(completedRow?.count ?? 0);
      setTestimonials(testimonialRows ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load stats.");
    } finally {
      setIsLoading(false);
    }
  }, [db, freelancerId]);

  React.useEffect(() => {
    void load();
  }, [load]);

  useFocusEffect(
    React.useCallback(() => {
      void load();
    }, [load])
  );

  return {
    activeContracts,
    pendingInvoices,
    completedProjects,
    testimonials,
    isLoading,
    error,
    reload: load,
  };
}
