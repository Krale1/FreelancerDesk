import { apiClient } from "./axiosClient";

export interface ApiService {
  id: string;
  freelancer_id: string;
  name: string;
  description: string | null;
  price_range: string | null;
  created_at: string;
}

export async function fetchServicesByFreelancerId(
  freelancerId: string
): Promise<ApiService[]> {
  const response = await apiClient.get<ApiService[]>("/services", {
    params: { freelancer_id: freelancerId },
  });
  return response.data;
}
