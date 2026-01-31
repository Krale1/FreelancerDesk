import { apiClient } from "./axiosClient";

export interface ApiTestimonial {
  id: string;
  freelancer_id: string;
  client_name: string;
  client_title: string | null;
  rating: number | null;
  comment: string;
  created_at: string;
}

export async function fetchTestimonialsByFreelancerId(
  freelancerId: string
): Promise<ApiTestimonial[]> {
  const response = await apiClient.get<ApiTestimonial[]>("/testimonials", {
    params: { freelancer_id: freelancerId },
  });
  return response.data;
}
