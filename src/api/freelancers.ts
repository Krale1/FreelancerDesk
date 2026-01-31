import axios from "axios";

import { apiClient } from "./axiosClient";

export interface ApiFreelancer {
  id: string;
  display_name: string;
  headline: string | null;
  bio: string | null;
  skills_json: string | null;
  github_username: string | null;
  avatar_url: string | null;
  created_at: string;
}

export async function fetchFreelancers(): Promise<ApiFreelancer[]> {
  const response = await apiClient.get<ApiFreelancer[]>("/freelancers");
  return response.data;
}

export async function fetchFreelancerById(
  freelancerId: string
): Promise<ApiFreelancer | null> {
  try {
    const response = await apiClient.get<ApiFreelancer>(`/freelancers/${freelancerId}`);
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 404) {
      return null;
    }
    throw error;
  }
}
