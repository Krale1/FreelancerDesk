import { useNavigation, useRoute } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import React from "react";
import {
  Image,
  Platform,
  ScrollView,
  useWindowDimensions,
  View,
} from "react-native";
import {
  ActivityIndicator,
  Appbar,
  Avatar,
  Button,
  Card,
  Chip,
  Divider,
  Icon,
  Text,
  useTheme,
} from "react-native-paper";

import { useAuth } from "../../context/AuthContext";
import type { BrowseStackParamList } from "../../navigation/BrowseNavigator";
import {
  initials,
  parseImageUrls,
  parseTechnologies,
  useFreelancerProfileLogic,
  useFreelancerProfilePageLogic,
} from "./logic";
import { makeFreelancerProfilePageStyles } from "./styles";

const StarRating = React.memo(({ rating }: { rating: number | null }) => {
  const theme = useTheme();
  const starColor = React.useMemo(
    () => theme.colors.primary,
    [theme.colors.primary]
  );

  if (!rating || rating < 1 || rating > 5) return null;

  return (
    <View style={{ flexDirection: "row", gap: 2 }}>
      {Array.from({ length: 5 }, (_, i) => (
        <Icon
          key={i}
          source={i < rating ? "star" : "star-outline"}
          size={16}
          color={starColor}
        />
      ))}
    </View>
  );
});

StarRating.displayName = "StarRating";

const SectionHeader = React.memo(
  ({
    title,
    subtitle,
    count,
    styles,
    theme,
  }: {
    title: string;
    subtitle: string;
    count: number;
    styles: ReturnType<typeof makeFreelancerProfilePageStyles>;
    theme: import("react-native-paper").MD3Theme;
  }) => {
    return (
      <View style={styles.sectionHeaderRow}>
        <View style={{ flex: 1, gap: 4 }}>
          <Text variant="headlineSmall" style={styles.sectionTitle}>
            {title}
          </Text>
          <Text variant="bodySmall" style={styles.sectionSubtitle}>
            {subtitle}
          </Text>
        </View>

        <View style={styles.countPill}>
          <Text variant="labelLarge" style={{ color: theme.colors.onSurface }}>
            {count}
          </Text>
        </View>
      </View>
    );
  },
  (prev, next) =>
    prev.title === next.title &&
    prev.subtitle === next.subtitle &&
    prev.count === next.count
);

SectionHeader.displayName = "SectionHeader";

const ProjectCard = React.memo(
  ({
    project,
    styles,
    onProjectUrlPress,
  }: {
    project: {
      id: string;
      title: string;
      description: string | null;
      project_url: string | null;
      image_url?: string | null;
      image_urls?: string[] | null;
      image_urls_json?: string | null;
      technologies_json: string | null;
    };
    styles: ReturnType<typeof makeFreelancerProfilePageStyles>;
    onProjectUrlPress: (url: string) => void;
  }) => {
    const technologies = React.useMemo(
      () => parseTechnologies(project.technologies_json),
      [project.technologies_json]
    );

    const gallery = React.useMemo(() => {
      const fromArray = parseImageUrls(project.image_urls ?? null);
      if (fromArray.length > 0) return fromArray.slice(0, 2);
      const fromJson = parseImageUrls(project.image_urls_json ?? null);
      if (fromJson.length > 0) return fromJson.slice(0, 2);
      return parseImageUrls(project.image_url ?? null).slice(0, 2);
    }, [project.image_url, project.image_urls, project.image_urls_json]);

    const handlePress = React.useCallback(() => {
      if (project.project_url) {
        onProjectUrlPress(project.project_url);
      }
    }, [project.project_url, onProjectUrlPress]);

    return (
      <Card style={styles.itemCard} mode="outlined">
        <Card.Content style={styles.itemCardContent}>
          {gallery.length > 0 && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.galleryRow}
            >
              {gallery.map((uri, index) => (
                <Image
                  key={`${uri}-${index}`}
                  source={{ uri }}
                  style={styles.galleryImage}
                  accessibilityLabel={`Project media ${index + 1}`}
                />
              ))}
            </ScrollView>
          )}

          <Text
            variant="titleMedium"
            style={styles.itemTitle}
            numberOfLines={1}
          >
            {project.title}
          </Text>

          {!!project.description && (
            <Text
              variant="bodyMedium"
              style={styles.itemDescription}
              numberOfLines={3}
            >
              {project.description}
            </Text>
          )}

          {technologies.length > 0 && (
            <View style={styles.tagsRow}>
              {technologies.slice(0, 6).map((tech) => (
                <Chip
                  key={tech}
                  compact
                  style={styles.tagChip}
                  textStyle={styles.tagChipText}
                >
                  {tech}
                </Chip>
              ))}
            </View>
          )}

          {!!project.project_url && (
            <Button
              mode="text"
              icon="link"
              onPress={handlePress}
              style={styles.linkBtn}
              contentStyle={styles.linkBtnContent}
            >
              View project
            </Button>
          )}
        </Card.Content>
      </Card>
    );
  },
  (prev, next) =>
    prev.project.id === next.project.id &&
    prev.project.title === next.project.title &&
    prev.project.description === next.project.description &&
    prev.project.project_url === next.project.project_url &&
    prev.project.technologies_json === next.project.technologies_json &&
    prev.project.image_url === next.project.image_url &&
    prev.project.image_urls_json === next.project.image_urls_json &&
    prev.project.image_urls === next.project.image_urls
);

ProjectCard.displayName = "ProjectCard";

const ServiceCard = React.memo(
  ({
    service,
    styles,
  }: {
    service: {
      id: string;
      name: string;
      description: string | null;
      price_range: string | null;
    };
    styles: ReturnType<typeof makeFreelancerProfilePageStyles>;
  }) => {
    return (
      <Card style={styles.itemCard} mode="outlined">
        <Card.Content style={styles.itemCardContent}>
          <View style={styles.serviceHeaderRow}>
            <Text
              variant="titleMedium"
              style={styles.itemTitle}
              numberOfLines={1}
            >
              {service.name}
            </Text>
            {!!service.price_range && (
              <Text variant="labelLarge" style={styles.priceTag}>
                {service.price_range}
              </Text>
            )}
          </View>

          {!!service.description && (
            <Text
              variant="bodyMedium"
              style={styles.itemDescription}
              numberOfLines={3}
            >
              {service.description}
            </Text>
          )}
        </Card.Content>
      </Card>
    );
  },
  (prev, next) => prev.service.id === next.service.id
);

ServiceCard.displayName = "ServiceCard";

const TestimonialCard = React.memo(
  ({
    testimonial,
    styles,
  }: {
    testimonial: {
      id: string;
      client_name: string;
      client_title: string | null;
      rating: number | null;
      comment: string;
    };
    styles: ReturnType<typeof makeFreelancerProfilePageStyles>;
  }) => {
    return (
      <Card style={styles.testimonialCard} mode="outlined">
        <Card.Content style={styles.testimonialCardContent}>
          <View style={styles.testimonialHeader}>
            <View style={{ flex: 1, gap: 2 }}>
              <Text variant="titleMedium" style={styles.testimonialClientName}>
                {testimonial.client_name}
              </Text>
              {!!testimonial.client_title && (
                <Text variant="bodySmall" style={styles.testimonialClientTitle}>
                  {testimonial.client_title}
                </Text>
              )}
            </View>
            <StarRating rating={testimonial.rating} />
          </View>

          <Divider style={{ opacity: 0.5 }} />

          <Text variant="bodyMedium" style={styles.testimonialComment}>
            "{testimonial.comment}"
          </Text>
        </Card.Content>
      </Card>
    );
  },
  (prev, next) => prev.testimonial.id === next.testimonial.id
);

TestimonialCard.displayName = "TestimonialCard";

export default function FreelancerProfilePage() {
  const theme = useTheme();
  const styles = React.useMemo(
    () => makeFreelancerProfilePageStyles(theme),
    [theme]
  );
  const { isAuthenticated, user } = useAuth();

  const { width } = useWindowDimensions();
  const isDesktop = React.useMemo(
    () => Platform.OS === "web" && width >= 1100,
    [width]
  );
  const gridCols = React.useMemo(() => (isDesktop ? 2 : 1), [isDesktop]);

  const navigation =
    useNavigation<NativeStackNavigationProp<BrowseStackParamList>>();
  const route = useRoute();

  const params =
    (route.params as BrowseStackParamList["FreelancerProfile"]) ?? {};
  const freelancerId = params.freelancerId ?? "";

  const {
    profile,
    projects,
    services,
    testimonials,
    isLoading,
    error,
    reload,
  } = useFreelancerProfileLogic(freelancerId);

  const canContact = user?.role === "client";
  const {
    skills,
    handleGitHubPress,
    handleProjectUrlPress,
    onPrimaryAction,
    handleMessageAction,
    handleGoBack,
  } = useFreelancerProfilePageLogic({
    navigation,
    freelancerId,
    isAuthenticated,
    canContact,
    skillsJson: profile?.skills_json,
  });

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" />
        <Text variant="bodyMedium" style={{ marginTop: 16, opacity: 0.7 }}>
          Loading profile...
        </Text>
      </View>
    );
  }

  if (error || !profile) {
    return (
      <View style={styles.errorContainer}>
        <Text variant="headlineSmall" style={styles.errorText}>
          {error ?? "Profile not found"}
        </Text>
        <Button mode="outlined" onPress={reload} style={styles.retryButton}>
          Retry
        </Button>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <Appbar.Header style={styles.appbar} elevated>
        <Appbar.BackAction
          onPress={handleGoBack}
          color={styles.appbarIcon.color}
        />
        <Appbar.Content
          title={profile.display_name ?? "Profile"}
          titleStyle={styles.appbarTitle}
        />
      </Appbar.Header>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.container, isDesktop && styles.containerDesktop]}>
          {/* HERO PROFILE CARD */}
          <Card style={styles.heroCard} mode="outlined">
            <View style={styles.heroAccent} />

            <Card.Content style={styles.heroContent}>
              <View
                style={[
                  styles.heroTopRow,
                  isDesktop && styles.heroTopRowDesktop,
                ]}
              >
                {profile.avatar_url ? (
                  <Avatar.Image
                    size={isDesktop ? 88 : 76}
                    source={{ uri: profile.avatar_url }}
                    style={styles.avatar}
                    accessibilityLabel={`${profile.display_name} avatar`}
                  />
                ) : (
                  <Avatar.Text
                    size={isDesktop ? 88 : 76}
                    label={initials(profile.display_name)}
                    style={styles.avatar}
                    labelStyle={styles.avatarLabel}
                    accessibilityLabel={`${profile.display_name} avatar`}
                  />
                )}

                <View style={styles.heroMain}>
                  <Text
                    variant={isDesktop ? "headlineMedium" : "headlineSmall"}
                    style={styles.profileName}
                    numberOfLines={1}
                  >
                    {profile.display_name}
                  </Text>

                  {!!profile.headline && (
                    <Text
                      variant="titleMedium"
                      style={styles.profileHeadline}
                      numberOfLines={2}
                    >
                      {profile.headline}
                    </Text>
                  )}

                  {!!profile.bio && (
                    <Text
                      variant="bodyMedium"
                      style={styles.profileBio}
                      numberOfLines={isDesktop ? 3 : 4}
                    >
                      {profile.bio}
                    </Text>
                  )}

                  {/* Skills */}
                  {skills.length > 0 && (
                    <View style={styles.skillsRow}>
                      {skills.slice(0, 10).map((skill) => (
                        <Chip
                          key={skill}
                          compact
                          style={styles.skillChip}
                          textStyle={styles.skillChipText}
                        >
                          {skill}
                        </Chip>
                      ))}
                    </View>
                  )}

                  {/* Meta row */}
                  <View style={styles.metaRow}>
                    {profile.github_username && (
                      <View style={styles.metaItem}>
                        <Icon
                          source="github"
                          size={18}
                          color={theme.colors.onSurfaceVariant}
                        />
                        <Text
                          variant="bodyMedium"
                          style={styles.metaLink}
                          onPress={() =>
                            handleGitHubPress(profile.github_username!)
                          }
                        >
                          @{profile.github_username}
                        </Text>
                      </View>
                    )}
                  </View>
                </View>

                {/* Desktop actions on the right */}
                {isDesktop && (
                  <View style={styles.heroActions}>
                    {canContact ? (
                      <>
                        <Button
                          mode="contained"
                          icon="file-sign"
                          onPress={onPrimaryAction}
                          style={styles.primaryActionBtn}
                          contentStyle={styles.primaryActionContent}
                        >
                          Request contract
                        </Button>
                        <Button
                          mode="outlined"
                          icon="message-outline"
                          onPress={handleMessageAction}
                        >
                          Message
                        </Button>
                      </>
                    ) : isAuthenticated ? (
                      <View style={styles.guestMessageContainer}>
                        <Text variant="bodyMedium" style={styles.guestMessage}>
                          Only clients can contact freelancers
                        </Text>
                      </View>
                    ) : (
                      <View style={styles.guestMessageContainer}>
                        <Text variant="bodyMedium" style={styles.guestMessage}>
                          Log in to start a conversation
                        </Text>
                        <Button
                          mode="contained"
                          icon="login"
                          onPress={onPrimaryAction}
                          style={styles.loginBtn}
                          contentStyle={styles.loginBtnContent}
                        >
                          Log in
                        </Button>
                      </View>
                    )}
                  </View>
                )}
              </View>
            </Card.Content>
          </Card>

          {/* PROJECTS */}
          <SectionHeader
            title="Projects"
            subtitle={
              projects.length > 0
                ? `${projects.length} showcased`
                : "No projects yet"
            }
            count={projects.length}
            styles={styles}
            theme={theme}
          />

          {projects.length > 0 ? (
            <View style={[styles.grid, gridCols === 2 && styles.grid2]}>
              {projects.map((project) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  styles={styles}
                  onProjectUrlPress={handleProjectUrlPress}
                />
              ))}
            </View>
          ) : (
            <View style={styles.emptyState}>
              <Text variant="bodyMedium" style={styles.emptyStateText}>
                No projects to display yet.
              </Text>
            </View>
          )}

          {/* SERVICES */}
          <SectionHeader
            title="Services"
            subtitle={
              services.length > 0
                ? `${services.length} offered`
                : "No services listed yet"
            }
            count={services.length}
            styles={styles}
            theme={theme}
          />

          {services.length > 0 ? (
            <View style={[styles.grid, gridCols === 2 && styles.grid2]}>
              {services.map((service) => (
                <ServiceCard
                  key={service.id}
                  service={service}
                  styles={styles}
                />
              ))}
            </View>
          ) : (
            <View style={styles.emptyState}>
              <Text variant="bodyMedium" style={styles.emptyStateText}>
                No services listed yet.
              </Text>
            </View>
          )}

          {/* TESTIMONIALS */}
          <SectionHeader
            title="Testimonials"
            subtitle={
              testimonials.length > 0
                ? `${testimonials.length} from clients`
                : "No testimonials yet"
            }
            count={testimonials.length}
            styles={styles}
            theme={theme}
          />

          {testimonials.length > 0 ? (
            <View style={styles.testimonialsContainer}>
              {testimonials.map((t) => (
                <TestimonialCard key={t.id} testimonial={t} styles={styles} />
              ))}
            </View>
          ) : (
            <View style={styles.emptyState}>
              <Text variant="bodyMedium" style={styles.emptyStateText}>
                No testimonials yet.
              </Text>
            </View>
          )}
        </View>
      </ScrollView>

      {!isDesktop && (
        <View style={styles.stickyBar}>
          {canContact ? (
            <>
              <Button
                mode="contained"
                icon="file-sign"
                onPress={onPrimaryAction}
                style={styles.stickyPrimaryBtn}
                contentStyle={styles.stickyPrimaryContent}
              >
                Request contract
              </Button>
              <Button
                mode="outlined"
                icon="message-outline"
                onPress={handleMessageAction}
              >
                Message
              </Button>
            </>
          ) : isAuthenticated ? (
            <View style={styles.stickyGuestMessage}>
              <Text variant="bodyMedium" style={styles.guestMessage}>
                Only clients can contact freelancers
              </Text>
            </View>
          ) : (
            <View style={styles.stickyGuestMessage}>
              <Text variant="bodyMedium" style={styles.guestMessage}>
                Log in to start a conversation
              </Text>
              <Button
                mode="contained"
                icon="login"
                onPress={onPrimaryAction}
                style={styles.stickyLoginBtn}
                contentStyle={styles.stickyLoginBtnContent}
              >
                Log in
              </Button>
            </View>
          )}
        </View>
      )}
    </View>
  );
}
