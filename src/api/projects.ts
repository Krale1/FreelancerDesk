import { apiClient } from "./axiosClient";

export interface ApiProject {
  id: string;
  freelancer_id: string;
  title: string;
  description: string | null;
  image_url?: string | null;
  image_urls: string[] | null;
  technologies_json: string | null;
  project_url: string | null;
  created_at: string;
}

export async function fetchProjectsByFreelancerId(
  freelancerId: string
): Promise<ApiProject[]> {
  const response = await apiClient.get<ApiProject[]>("/projects", {
    params: { freelancer_id: freelancerId },
  });
  return response.data;
}
