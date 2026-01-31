import * as React from "react";
import { Linking } from "react-native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useQuery } from "@tanstack/react-query";
import { useSQLiteContext } from "expo-sqlite";

import { fetchFreelancerById } from "../../api/freelancers";
import { fetchProjectsByFreelancerId, type ApiProject } from "../../api/projects";
import { fetchServicesByFreelancerId } from "../../api/services";
import { fetchTestimonialsByFreelancerId } from "../../api/testimonials";
import {
  upsertFreelancerProfile,
  selectFreelancerProfileById,
  selectProjectsByFreelancerId,
  selectServicesByFreelancerId,
  selectTestimonialsByFreelancerId,
} from "../../database/sqlconstants";
import type { BrowseStackParamList } from "../../navigation/BrowseNavigator";

export interface FreelancerProfileRow {
  id: string;
  display_name: string;
  headline: string | null;
  bio: string | null;
  skills_json: string | null;
  github_username: string | null;
  avatar_url: string | null;
  created_at: string;
}

export interface ProjectRow {
  id: string;
  freelancer_id: string;
  title: string;
  description: string | null;
  image_url: string | null;
  image_urls?: string[] | null;
  image_urls_json?: string | null;
  technologies_json: string | null;
  project_url: string | null;
  created_at: string;
}

export interface ServiceRow {
  id: string;
  freelancer_id: string;
  name: string;
  description: string | null;
  price_range: string | null;
  created_at: string;
}

export interface TestimonialRow {
  id: string;
  freelancer_id: string;
  client_id?: string | null;
  contract_id?: string | null;
  client_name: string;
  client_title: string | null;
  rating: number | null;
  comment: string;
  created_at: string;
}

export interface UseFreelancerProfileLogicResult {
  profile: FreelancerProfileRow | null;
  projects: ProjectRow[];
  services: ServiceRow[];
  testimonials: TestimonialRow[];
  isLoading: boolean;
  error: string | null;
  reload: () => Promise<void>;
}

export interface UseFreelancerProfilePageLogicInput {
  navigation: NativeStackNavigationProp<BrowseStackParamList>;
  freelancerId: string;
  isAuthenticated: boolean;
  canContact: boolean;
  skillsJson: string | null | undefined;
}

export interface UseFreelancerProfilePageLogicResult {
  skills: string[];
  handleGitHubPress: (username: string) => void;
  handleProjectUrlPress: (url: string) => void;
  onPrimaryAction: () => void;
  handleMessageAction: () => void;
  handleGoBack: () => void;
}

export function parseSkills(skillsJson: string | null): string[] {
  if (!skillsJson) return [];
  try {
    const parsed = JSON.parse(skillsJson) as unknown;
    return Array.isArray(parsed)
      ? parsed.filter((s) => typeof s === "string")
      : [];
  } catch {
    return [];
  }
}

export function parseTechnologies(techJson: string | null): string[] {
  if (!techJson) return [];
  try {
    const parsed = JSON.parse(techJson) as unknown;
    return Array.isArray(parsed)
      ? parsed.filter((t) => typeof t === "string")
      : [];
  } catch {
    return [];
  }
}

export function parseImageUrls(
  value: string[] | string | null | undefined
): string[] {
  if (!value) return [];
  if (Array.isArray(value)) {
    return value.filter((item) => typeof item === "string" && item.trim());
  }
  if (typeof value !== "string") return [];
  const trimmed = value.trim();
  if (!trimmed) return [];
  if (trimmed.startsWith("[")) {
    try {
      const parsed = JSON.parse(trimmed) as unknown;
      return Array.isArray(parsed)
        ? parsed.filter((item) => typeof item === "string" && item.trim())
        : [];
    } catch {
      return [];
    }
  }
  return [trimmed];
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const a = parts[0]?.[0] ?? "";
  const b = parts.length > 1 ? parts[parts.length - 1]?.[0] ?? "" : "";
  return (a + b).toUpperCase();
}

function normalizeApiProject(p: ApiProject): ProjectRow {
  return {
    id: p.id,
    freelancer_id: p.freelancer_id,
    title: p.title,
    description: p.description ?? null,
    image_url: p.image_url ?? null,
    image_urls: p.image_urls ?? null,
    technologies_json: p.technologies_json ?? null,
    project_url: p.project_url ?? null,
    created_at: p.created_at,
  };
}

export function useFreelancerProfilePageLogic({
  navigation,
  freelancerId,
  isAuthenticated,
  canContact,
  skillsJson,
}: UseFreelancerProfilePageLogicInput): UseFreelancerProfilePageLogicResult {
  const skills = React.useMemo(() => parseSkills(skillsJson ?? null), [skillsJson]);

  const handleGitHubPress = React.useCallback((username: string) => {
    const url = `https://github.com/${username}`;
    void Linking.openURL(url).catch(() => {});
  }, []);

  const handleProjectUrlPress = React.useCallback((url: string) => {
    void Linking.openURL(url).catch(() => {});
  }, []);

  const navigateToLogin = React.useCallback(() => {
    const rootNavigation = navigation.getParent();
    if (rootNavigation) {
      (rootNavigation as { navigate: (name: string, params: unknown) => void }).navigate("Auth", {
        screen: "Login",
      });
    }
  }, [navigation]);

  const onPrimaryAction = React.useCallback(() => {
    if (!isAuthenticated) {
      navigateToLogin();
      return;
    }
    if (!canContact) {
      return;
    }
    navigation.navigate("SubmitJobRequest", {
      freelancerId,
    });
  }, [canContact, freelancerId, isAuthenticated, navigateToLogin, navigation]);

  const handleMessageAction = React.useCallback(() => {
    if (!isAuthenticated) {
      navigateToLogin();
      return;
    }
    if (!canContact) {
      return;
    }
    navigation.navigate("SubmitMessage", {
      freelancerId,
    });
  }, [canContact, freelancerId, isAuthenticated, navigateToLogin, navigation]);

  const handleGoBack = React.useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  return {
    skills,
    handleGitHubPress,
    handleProjectUrlPress,
    onPrimaryAction,
    handleMessageAction,
    handleGoBack,
  };
}

export function useFreelancerProfileLogic(
  freelancerId: string
): UseFreelancerProfileLogicResult {
  const db = useSQLiteContext();
  const [error, setError] = React.useState<string | null>(null);
  const [localProfile, setLocalProfile] = React.useState<FreelancerProfileRow | null>(
    null
  );
  const [localProfileLoading, setLocalProfileLoading] = React.useState(true);
  const [localProjects, setLocalProjects] = React.useState<ProjectRow[]>([]);
  const [localServices, setLocalServices] = React.useState<ServiceRow[]>([]);
  const [localTestimonials, setLocalTestimonials] = React.useState<TestimonialRow[]>([]);

  const profileQuery = useQuery({
    queryKey: ["freelancer", freelancerId],
    queryFn: () => fetchFreelancerById(freelancerId),
    enabled: Boolean(freelancerId),
  });

  const projectsQuery = useQuery({
    queryKey: ["freelancer-projects", freelancerId],
    queryFn: () => fetchProjectsByFreelancerId(freelancerId),
    enabled: Boolean(freelancerId),
  });

  const servicesQuery = useQuery({
    queryKey: ["freelancer-services", freelancerId],
    queryFn: () => fetchServicesByFreelancerId(freelancerId),
    enabled: Boolean(freelancerId),
  });

  const testimonialsQuery = useQuery({
    queryKey: ["freelancer-testimonials", freelancerId],
    queryFn: () => fetchTestimonialsByFreelancerId(freelancerId),
    enabled: Boolean(freelancerId),
  });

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
    let cancelled = false;
    if (!freelancerId) {
      setLocalTestimonials([]);
      return;
    }
    (async () => {
      try {
        const rows = await db.getAllAsync<TestimonialRow>(
          selectTestimonialsByFreelancerId,
          [freelancerId]
        );
        if (!cancelled) setLocalTestimonials(rows || []);
      } catch {
        if (!cancelled) setLocalTestimonials([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [db, freelancerId]);

  React.useEffect(() => {
    let cancelled = false;
    if (!freelancerId) {
      setLocalProjects([]);
      return;
    }
    (async () => {
      try {
        const rows = await db.getAllAsync<ProjectRow>(
          selectProjectsByFreelancerId,
          [freelancerId]
        );
        if (!cancelled) setLocalProjects(rows || []);
      } catch {
        if (!cancelled) setLocalProjects([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [db, freelancerId]);

  React.useEffect(() => {
    let cancelled = false;
    if (!freelancerId) {
      setLocalServices([]);
      return;
    }
    (async () => {
      try {
        const rows = await db.getAllAsync<ServiceRow>(
          selectServicesByFreelancerId,
          [freelancerId]
        );
        if (!cancelled) setLocalServices(rows || []);
      } catch {
        if (!cancelled) setLocalServices([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [db, freelancerId]);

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

  return {
    profile: ((profileQuery.data ?? localProfile) ?? null) as FreelancerProfileRow | null,
    projects: [
      ...(projectsQuery.data ?? []).map(normalizeApiProject),
      ...localProjects,
    ].reduce((acc, item) => {
      if (!acc.some((existing) => existing.id === item.id)) {
        acc.push(item);
      }
      return acc;
    }, [] as ProjectRow[]).sort((a, b) => b.created_at.localeCompare(a.created_at)),
    services: [
      ...(servicesQuery.data ?? []),
      ...localServices,
    ].reduce((acc, item) => {
      if (!acc.some((existing) => existing.id === item.id)) {
        acc.push(item);
      }
      return acc;
    }, [] as ServiceRow[]).sort((a, b) => a.name.localeCompare(b.name)),
    testimonials: [
      ...(testimonialsQuery.data ?? []),
      ...localTestimonials,
    ].sort((a, b) => b.created_at.localeCompare(a.created_at)) as TestimonialRow[],
    isLoading:
      profileQuery.isLoading ||
      localProfileLoading ||
      projectsQuery.isLoading ||
      servicesQuery.isLoading ||
      testimonialsQuery.isLoading,
    error:
      error ??
      (profileQuery.error instanceof Error
        ? profileQuery.error.message
        : profileQuery.error
          ? "Failed to load profile."
          : null) ??
      (projectsQuery.error instanceof Error
        ? projectsQuery.error.message
        : projectsQuery.error
          ? "Failed to load projects."
          : null) ??
      (servicesQuery.error instanceof Error
        ? servicesQuery.error.message
        : servicesQuery.error
          ? "Failed to load services."
          : null) ??
      (testimonialsQuery.error instanceof Error
        ? testimonialsQuery.error.message
        : testimonialsQuery.error
          ? "Failed to load testimonials."
          : null) ??
      (!profileQuery.isLoading &&
      !localProfileLoading &&
      !profileQuery.data &&
      !localProfile
        ? "Freelancer profile not found."
        : null),
    reload: async () => {
      await Promise.all([
        profileQuery.refetch(),
        projectsQuery.refetch(),
        servicesQuery.refetch(),
        testimonialsQuery.refetch(),
      ]);
    },
  };
}


