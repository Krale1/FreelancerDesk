import React from "react";
import { useSQLiteContext } from "expo-sqlite";
import {
  selectProjectsByFreelancerId,
  insertProject,
  updateProject,
  deleteProject,
  selectServicesByFreelancerId,
  insertService,
  updateService,
  deleteService,
  selectFreelancerProfileById,
  updateFreelancerProfile,
  insertFreelancerProfile,
} from "../../database/sqlconstants";
import type {
  ProjectRow,
  ServiceRow,
  FreelancerProfileRow,
} from "../../pages/FreelancerProfilePage/logic";

function generateId(): string {
  return `${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

export interface ProjectFormData {
  title: string;
  description: string;
  image_urls: string[];
  technologies: string[];
  project_url: string | null;
}

const MAX_PROJECT_IMAGES = 2;

function normalizeProjectImageUrls(urls: string[]): string[] {
  const cleaned = (urls ?? [])
    .filter((u) => typeof u === "string")
    .map((u) => u.trim())
    .filter(Boolean);
  return Array.from(new Set(cleaned)).slice(0, MAX_PROJECT_IMAGES);
}

export interface ServiceFormData {
  name: string;
  description: string;
  price_range: string | null;
}

export interface ProfileFormData {
  display_name: string;
  headline: string | null;
  bio: string | null;
  skills: string[];
  github_username: string | null;
}

interface UseFreelancerPortfolioLogicResult {
  // Profile
  profile: FreelancerProfileRow | null;
  isLoadingProfile: boolean;
  errorProfile: string | null;
  updateProfile: (data: ProfileFormData) => Promise<void>;
  reloadProfile: () => Promise<void>;

  // Projects
  projects: ProjectRow[];
  isLoadingProjects: boolean;
  errorProjects: string | null;
  createProject: (data: ProjectFormData) => Promise<void>;
  updateProjectById: (id: string, data: ProjectFormData) => Promise<void>;
  deleteProjectById: (id: string) => Promise<void>;
  reloadProjects: () => Promise<void>;

  // Services
  services: ServiceRow[];
  isLoadingServices: boolean;
  errorServices: string | null;
  createService: (data: ServiceFormData) => Promise<void>;
  updateServiceById: (id: string, data: ServiceFormData) => Promise<void>;
  deleteServiceById: (id: string) => Promise<void>;
  reloadServices: () => Promise<void>;
}

export function useFreelancerPortfolioLogic(
  freelancerId: string
): UseFreelancerPortfolioLogicResult {
  const db = useSQLiteContext();

  // Profile state
  const [profile, setProfile] = React.useState<FreelancerProfileRow | null>(null);
  const [isLoadingProfile, setIsLoadingProfile] = React.useState(true);
  const [errorProfile, setErrorProfile] = React.useState<string | null>(null);

  // Projects state
  const [projects, setProjects] = React.useState<ProjectRow[]>([]);
  const [isLoadingProjects, setIsLoadingProjects] = React.useState(true);
  const [errorProjects, setErrorProjects] = React.useState<string | null>(null);

  // Services state
  const [services, setServices] = React.useState<ServiceRow[]>([]);
  const [isLoadingServices, setIsLoadingServices] = React.useState(true);
  const [errorServices, setErrorServices] = React.useState<string | null>(null);

  // Load profile
  const loadProfile = React.useCallback(async () => {
    try {
      setIsLoadingProfile(true);
      setErrorProfile(null);
      if (!freelancerId) {
        setProfile(null);
        setIsLoadingProfile(false);
        return;
      }

      let row = await db.getFirstAsync<FreelancerProfileRow>(
        selectFreelancerProfileById,
        [freelancerId]
      );

      // If profile doesn't exist, create a basic one (for existing users who logged in before profile creation was added)
      if (!row) {
        const createdAt = new Date().toISOString();
        // Get user info to create profile - we'll use the user's ID as profile ID
        // For now, use freelancerId as display_name as fallback
        await db.runAsync(insertFreelancerProfile, [
          freelancerId,
          "Freelancer", // Default display name - user should update this
          null, // headline
          null, // bio
          JSON.stringify([]), // skills_json
          null, // github_username
          null, // avatar_url
          createdAt,
        ]);
        // Reload to get the newly created profile
        row = await db.getFirstAsync<FreelancerProfileRow>(
          selectFreelancerProfileById,
          [freelancerId]
        );
      }

      setProfile(row || null);
    } catch (err) {
      setErrorProfile(err instanceof Error ? err.message : "Failed to load profile");
    } finally {
      setIsLoadingProfile(false);
    }
  }, [db, freelancerId]);

  // Load projects
  const loadProjects = React.useCallback(async () => {
    try {
      setIsLoadingProjects(true);
      setErrorProjects(null);
      if (!freelancerId) {
        setProjects([]);
        setIsLoadingProjects(false);
        return;
      }
      const rows = await db.getAllAsync<ProjectRow>(selectProjectsByFreelancerId, [
        freelancerId,
      ]);
      setProjects(rows || []);
    } catch (err) {
      setErrorProjects(err instanceof Error ? err.message : "Failed to load projects");
    } finally {
      setIsLoadingProjects(false);
    }
  }, [db, freelancerId]);

  // Load services
  const loadServices = React.useCallback(async () => {
    try {
      setIsLoadingServices(true);
      setErrorServices(null);
      if (!freelancerId) {
        setServices([]);
        setIsLoadingServices(false);
        return;
      }
      const rows = await db.getAllAsync<ServiceRow>(selectServicesByFreelancerId, [
        freelancerId,
      ]);
      setServices(rows || []);
    } catch (err) {
      setErrorServices(err instanceof Error ? err.message : "Failed to load services");
    } finally {
      setIsLoadingServices(false);
    }
  }, [db, freelancerId]);

  // Initial load
  React.useEffect(() => {
    void loadProfile();
    void loadProjects();
    void loadServices();
  }, [loadProfile, loadProjects, loadServices]);

  // Update profile
  const updateProfile = React.useCallback(
    async (data: ProfileFormData) => {
      try {
        if (!freelancerId) {
          throw new Error("Please log in to update your profile.");
        }
        const skillsJson = JSON.stringify(data.skills);
        await db.runAsync(updateFreelancerProfile, [
          data.display_name.trim(),
          data.headline?.trim() || null,
          data.bio?.trim() || null,
          skillsJson,
          data.github_username?.trim() || null,
          null, // avatar_url (not implemented yet)
          freelancerId,
        ]);
        await loadProfile();
      } catch (err) {
        throw new Error(err instanceof Error ? err.message : "Failed to update profile");
      }
    },
    [db, freelancerId, loadProfile]
  );

  // Create project
  const createProject = React.useCallback(
    async (data: ProjectFormData) => {
      try {
        if (!freelancerId) {
          throw new Error("Please log in to create a project.");
        }
        const id = generateId();
        const createdAt = new Date().toISOString();
        const technologiesJson = JSON.stringify(data.technologies);
        const imageUrls = normalizeProjectImageUrls(data.image_urls);
        const imageUrlsJson = JSON.stringify(imageUrls);
        const imageUrl = imageUrls[0] ?? null;
        await db.runAsync(insertProject, [
          id,
          freelancerId,
          data.title.trim(),
          data.description.trim() || null,
          imageUrl,
          imageUrlsJson,
          technologiesJson,
          data.project_url?.trim() || null,
          createdAt,
        ]);
        await loadProjects();
      } catch (err) {
        throw new Error(err instanceof Error ? err.message : "Failed to create project");
      }
    },
    [db, freelancerId, loadProjects]
  );

  // Update project
  const updateProjectById = React.useCallback(
    async (id: string, data: ProjectFormData) => {
      try {
        if (!freelancerId) {
          throw new Error("Please log in to update a project.");
        }
        const technologiesJson = JSON.stringify(data.technologies);
        const imageUrls = normalizeProjectImageUrls(data.image_urls);
        const imageUrlsJson = JSON.stringify(imageUrls);
        const imageUrl = imageUrls[0] ?? null;
        await db.runAsync(updateProject, [
          data.title.trim(),
          data.description.trim() || null,
          imageUrl,
          imageUrlsJson,
          technologiesJson,
          data.project_url?.trim() || null,
          id,
        ]);
        await loadProjects();
      } catch (err) {
        throw new Error(err instanceof Error ? err.message : "Failed to update project");
      }
    },
    [db, loadProjects]
  );

  // Delete project
  const deleteProjectById = React.useCallback(
    async (id: string) => {
      try {
        if (!freelancerId) {
          throw new Error("Please log in to delete a project.");
        }
        await db.runAsync(deleteProject, [id]);
        await loadProjects();
      } catch (err) {
        throw new Error(err instanceof Error ? err.message : "Failed to delete project");
      }
    },
    [db, loadProjects]
  );

  // Create service
  const createService = React.useCallback(
    async (data: ServiceFormData) => {
      try {
        if (!freelancerId) {
          throw new Error("Please log in to create a service.");
        }
        const id = generateId();
        const createdAt = new Date().toISOString();
        await db.runAsync(insertService, [
          id,
          freelancerId,
          data.name.trim(),
          data.description.trim() || null,
          data.price_range?.trim() || null,
          createdAt,
        ]);
        await loadServices();
      } catch (err) {
        throw new Error(err instanceof Error ? err.message : "Failed to create service");
      }
    },
    [db, freelancerId, loadServices]
  );

  // Update service
  const updateServiceById = React.useCallback(
    async (id: string, data: ServiceFormData) => {
      try {
        if (!freelancerId) {
          throw new Error("Please log in to update a service.");
        }
        await db.runAsync(updateService, [
          data.name.trim(),
          data.description.trim() || null,
          data.price_range?.trim() || null,
          id,
        ]);
        await loadServices();
      } catch (err) {
        throw new Error(err instanceof Error ? err.message : "Failed to update service");
      }
    },
    [db, loadServices]
  );

  // Delete service
  const deleteServiceById = React.useCallback(
    async (id: string) => {
      try {
        if (!freelancerId) {
          throw new Error("Please log in to delete a service.");
        }
        await db.runAsync(deleteService, [id]);
        await loadServices();
      } catch (err) {
        throw new Error(err instanceof Error ? err.message : "Failed to delete service");
      }
    },
    [db, loadServices]
  );

  return {
    // Profile
    profile,
    isLoadingProfile,
    errorProfile,
    updateProfile,
    reloadProfile: loadProfile,

    // Projects
    projects,
    isLoadingProjects,
    errorProjects,
    createProject,
    updateProjectById,
    deleteProjectById,
    reloadProjects: loadProjects,

    // Services
    services,
    isLoadingServices,
    errorServices,
    createService,
    updateServiceById,
    deleteServiceById,
    reloadServices: loadServices,
  };
}

