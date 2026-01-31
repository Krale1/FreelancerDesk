import React from "react";
import { useFocusEffect, useNavigation, useRoute } from "@react-navigation/native";
import type { RouteProp } from "@react-navigation/native";
import type { BottomTabNavigationProp } from "@react-navigation/bottom-tabs";
import { Image, ScrollView, View } from "react-native";
import * as ImagePicker from "expo-image-picker";
import {
  ActivityIndicator,
  Appbar,
  Button,
  Card,
  Chip,
  Dialog,
  Icon,
  IconButton,
  Portal,
  Snackbar,
  Text,
  TextInput,
  useTheme,
} from "react-native-paper";
import { useAuth } from "../../context/AuthContext";
import type { FreelancerTabParamList } from "../../navigation/FreelancerNavigator";
import {
  useFreelancerPortfolioLogic,
  type ProjectFormData,
  type ServiceFormData,
} from "./logic";
import { makeFreelancerPortfolioPageStyles } from "./styles";

type Section = "projects" | "services";

const MAX_PROJECT_IMAGES = 2;

function parseTechnologies(techJson: string | null): string[] {
  if (!techJson) return [];
  try {
    const parsed = JSON.parse(techJson) as unknown;
    return Array.isArray(parsed) ? parsed.filter((t) => typeof t === "string") : [];
  } catch {
    return [];
  }
}

function parseImageUrls(value: string | null): string[] {
  if (!value) return [];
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

export default function FreelancerPortfolioPage() {
  const theme = useTheme();
  const styles = React.useMemo(() => makeFreelancerPortfolioPageStyles(theme), [theme]);

  const { user, logout } = useAuth();
  const freelancerId = user?.id || "";
  const navigation = useNavigation<BottomTabNavigationProp<FreelancerTabParamList>>();
  const route = useRoute<RouteProp<FreelancerTabParamList, "Portfolio">>();

  const [activeSection, setActiveSection] = React.useState<Section>("projects");

  const [showProjectDialog, setShowProjectDialog] = React.useState(false);
  const [showServiceDialog, setShowServiceDialog] = React.useState(false);

  const [editingProjectId, setEditingProjectId] = React.useState<string | null>(null);
  const [editingServiceId, setEditingServiceId] = React.useState<string | null>(null);

  const [showDeleteDialog, setShowDeleteDialog] = React.useState(false);
  const [deleteTarget, setDeleteTarget] = React.useState<{
    type: "project" | "service";
    id: string;
    name: string;
  } | null>(null);

  const {
    profile,
    isLoadingProfile,
    errorProfile,
    projects,
    isLoadingProjects,
    errorProjects,
    createProject,
    updateProjectById,
    deleteProjectById,
    services,
    isLoadingServices,
    errorServices,
    createService,
    updateServiceById,
    deleteServiceById,
  } = useFreelancerPortfolioLogic(freelancerId);

  const [projectForm, setProjectForm] = React.useState<ProjectFormData>({
    title: "",
    description: "",
    image_urls: [],
    technologies: [],
    project_url: null,
  });

  const [serviceForm, setServiceForm] = React.useState<ServiceFormData>({
    name: "",
    description: "",
    price_range: null,
  });

  const [techInput, setTechInput] = React.useState("");
  const [snack, setSnack] = React.useState<string | null>(null);

  const openProjectDialog = React.useCallback(
    (projectId?: string) => {
      if (projectId) {
        const project = projects.find((p) => p.id === projectId);
        if (project) {
          setProjectForm({
            title: project.title,
            description: project.description || "",
            image_urls: parseImageUrls(project.image_urls_json ?? project.image_url ?? null).slice(
              0,
              MAX_PROJECT_IMAGES
            ),
            technologies: parseTechnologies(project.technologies_json),
            project_url: project.project_url || null,
          });
          setEditingProjectId(projectId);
        }
      } else {
        setProjectForm({
          title: "",
          description: "",
          image_urls: [],
          technologies: [],
          project_url: null,
        });
        setEditingProjectId(null);
      }
      setTechInput("");
      setShowProjectDialog(true);
    },
    [projects]
  );

  const openServiceDialog = React.useCallback(
    (serviceId?: string) => {
      if (serviceId) {
        const service = services.find((s) => s.id === serviceId);
        if (service) {
          setServiceForm({
            name: service.name,
            description: service.description || "",
            price_range: service.price_range || null,
          });
          setEditingServiceId(serviceId);
        }
      } else {
        setServiceForm({
          name: "",
          description: "",
          price_range: null,
        });
      setEditingServiceId(null);
    }
    setShowServiceDialog(true);
  },
  [services]
);

  useFocusEffect(
    React.useCallback(() => {
      const action = route.params?.openDialog;
      if (!action) return;
      if (action === "project") {
        setActiveSection("projects");
        openProjectDialog();
      }
      if (action === "service") {
        setActiveSection("services");
        openServiceDialog();
      }
      navigation.setParams({ openDialog: undefined });
    }, [route.params?.openDialog, openProjectDialog, openServiceDialog, navigation])
  );

  const handleSaveProject = React.useCallback(async () => {
    try {
      if (projectForm.image_urls.length > MAX_PROJECT_IMAGES) {
        setSnack(`You can add up to ${MAX_PROJECT_IMAGES} photos per project.`);
        return;
      }
      if (editingProjectId) await updateProjectById(editingProjectId, projectForm);
      else await createProject(projectForm);

      setShowProjectDialog(false);
      setEditingProjectId(null);
      setTechInput("");
      setProjectForm({
        title: "",
        description: "",
        image_urls: [],
        technologies: [],
        project_url: null,
      });
    } catch (err) {
      if (__DEV__) console.error("Failed to save project:", err);
    }
  }, [editingProjectId, projectForm, createProject, updateProjectById]);

  const handleSaveService = React.useCallback(async () => {
    try {
      if (editingServiceId) await updateServiceById(editingServiceId, serviceForm);
      else await createService(serviceForm);

      setShowServiceDialog(false);
      setEditingServiceId(null);
      setServiceForm({ name: "", description: "", price_range: null });
    } catch (err) {
      if (__DEV__) console.error("Failed to save service:", err);
    }
  }, [editingServiceId, serviceForm, createService, updateServiceById]);

  const confirmDelete = React.useCallback((target: { type: "project" | "service"; id: string; name: string }) => {
    setDeleteTarget(target);
    setShowDeleteDialog(true);
  }, []);

  const handleDelete = React.useCallback(async () => {
    if (!deleteTarget) return;
    try {
      if (deleteTarget.type === "project") await deleteProjectById(deleteTarget.id);
      else await deleteServiceById(deleteTarget.id);

      setShowDeleteDialog(false);
      setDeleteTarget(null);
    } catch (err) {
      if (__DEV__) console.error("Failed to delete:", err);
    }
  }, [deleteTarget, deleteProjectById, deleteServiceById]);

  const handleAddTechnology = React.useCallback(() => {
    const tech = techInput.trim();
    if (!tech) return;

    // basic normalization to avoid duplicates like "React" vs "react"
    const lower = tech.toLowerCase();
    const exists = projectForm.technologies.some((t) => t.toLowerCase() === lower);

    if (!exists) {
      setProjectForm((prev) => ({ ...prev, technologies: [...prev.technologies, tech] }));
    }
    setTechInput("");
  }, [techInput, projectForm.technologies]);

  const handleRemoveTechnology = React.useCallback((tech: string) => {
    setProjectForm((prev) => ({ ...prev, technologies: prev.technologies.filter((t) => t !== tech) }));
  }, []);

  const handlePickProjectImages = React.useCallback(async () => {
    try {
      if (projectForm.image_urls.length >= MAX_PROJECT_IMAGES) {
        setSnack(`You can add up to ${MAX_PROJECT_IMAGES} photos per project.`);
        return;
      }
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        setSnack("Please allow photo library access to add images.");
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"] as ImagePicker.MediaType[],
        allowsMultipleSelection: true,
        quality: 0.85,
      });

      if (result.canceled) return;
      const next = (result.assets ?? [])
        .map((asset) => asset.uri)
        .filter((uri): uri is string => Boolean(uri));
      if (next.length === 0) return;

      // Dedupe + cap to MAX_PROJECT_IMAGES.
      const merged = Array.from(new Set([...projectForm.image_urls, ...next]));
      const capped = merged.slice(0, MAX_PROJECT_IMAGES);
      if (merged.length > capped.length) {
        setSnack(`Only ${MAX_PROJECT_IMAGES} photos are allowed per project.`);
      }
      setProjectForm((prev) => ({
        ...prev,
        image_urls: capped,
      }));
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to open photo library.";
      setSnack(message);
    }
  }, [projectForm.image_urls]);

  const handleTakeProjectPhoto = React.useCallback(async () => {
    try {
      if (projectForm.image_urls.length >= MAX_PROJECT_IMAGES) {
        setSnack(`You can add up to ${MAX_PROJECT_IMAGES} photos per project.`);
        return;
      }
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        setSnack("Please allow camera access to take a project photo.");
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ["images"] as ImagePicker.MediaType[],
        allowsEditing: true,
        quality: 0.85,
      });

      if (result.canceled) return;
      const uri = result.assets?.[0]?.uri;
      if (!uri) return;

      const merged = Array.from(new Set([...projectForm.image_urls, uri]));
      const capped = merged.slice(0, MAX_PROJECT_IMAGES);
      if (merged.length > capped.length) {
        setSnack(`Only ${MAX_PROJECT_IMAGES} photos are allowed per project.`);
      }
      setProjectForm((prev) => ({
        ...prev,
        image_urls: capped,
      }));
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to open the camera.";
      setSnack(message);
    }
  }, [projectForm.image_urls]);

  const handleRemoveProjectImage = React.useCallback((uri: string) => {
    setProjectForm((prev) => ({
      ...prev,
      image_urls: prev.image_urls.filter((item) => item !== uri),
    }));
  }, []);

  const handleClearProjectImages = React.useCallback(() => {
    setProjectForm((prev) => ({ ...prev, image_urls: [] }));
  }, []);

  const anyLoading = isLoadingProfile || isLoadingProjects || isLoadingServices;
  const anyError = errorProfile || errorProjects || errorServices;

  if (anyLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" />
        <Text variant="bodyMedium" style={{ marginTop: 16, opacity: 0.7 }}>
          Loading portfolio...
        </Text>
      </View>
    );
  }

  if (anyError) {
    return (
      <View style={styles.errorContainer}>
        <Text variant="headlineSmall" style={styles.errorText}>
          {anyError || "Failed to load portfolio"}
        </Text>
        <Button mode="outlined" onPress={() => {}} style={styles.retryButton}>
          Retry
        </Button>
      </View>
    );
  }

  if (!profile) {
    return (
      <View style={styles.errorContainer}>
        <Text variant="headlineSmall" style={styles.errorText}>
          Profile not found. Please create a profile first.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      {/* Header */}
      <View style={styles.appbarWrap}>
        <Appbar.Header style={styles.appbar} elevated={false}>
          <Appbar.Content title="Portfolio Management" titleStyle={styles.appbarTitle} />
          <Appbar.Action icon="logout" color="#fff" onPress={() => void logout()} accessibilityLabel="Log out" />
        </Appbar.Header>
        <View style={styles.appbarBorder} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <Text variant="headlineMedium" style={styles.title}>
              Portfolio Management
            </Text>
            <Text variant="bodyMedium" style={styles.subtitle}>
              Manage your projects, services, and profile information.
            </Text>
          </View>

          {/* Section Selector */}
          <View style={styles.sectionButtons}>
            <Button
              mode={activeSection === "projects" ? "contained" : "outlined"}
              onPress={() => setActiveSection("projects")}
              style={styles.sectionButton}
              contentStyle={styles.sectionButtonContent}
              icon="briefcase"
            >
              Projects
            </Button>

            <Button
              mode={activeSection === "services" ? "contained" : "outlined"}
              onPress={() => setActiveSection("services")}
              style={styles.sectionButton}
              contentStyle={styles.sectionButtonContent}
              icon="briefcase-check"
            >
              Services
            </Button>
          </View>

          {/* Projects Section */}
          {activeSection === "projects" && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text variant="titleLarge" style={styles.sectionTitle}>
                  Projects ({projects.length})
                </Text>

                <Button
                  mode="contained"
                  icon="plus"
                  onPress={() => openProjectDialog()}
                  style={styles.addButton}
                  contentStyle={styles.addButtonContent}
                >
                  Add
                </Button>
              </View>

              {projects.length === 0 ? (
                <Card style={styles.emptyState} mode="outlined">
                  <Card.Content style={styles.emptyStateContent}>
                    <Icon source="briefcase-outline" size={46} color={theme.colors.onSurfaceVariant} />
                    <Text variant="bodyMedium" style={styles.emptyStateText}>
                      No projects yet. Add your first project to showcase your work!
                    </Text>
                  </Card.Content>
                </Card>
              ) : (
                <View style={styles.list}>
                  {projects.map((project) => {
                    const technologies = parseTechnologies(project.technologies_json);
                    const projectImages = parseImageUrls(
                      project.image_urls_json ?? project.image_url ?? null
                    ).slice(0, MAX_PROJECT_IMAGES);
                    return (
                      <Card key={project.id} style={styles.listItem} mode="outlined">
                        <Card.Content style={styles.listItemContent}>
                          <View style={styles.listItemHeader}>
                            <Text variant="titleMedium" style={styles.listItemTitle} numberOfLines={1}>
                              {project.title}
                            </Text>

                            <View style={styles.listItemActions}>
                              <IconButton
                                icon="pencil"
                                size={20}
                                iconColor={theme.colors.primary}
                                onPress={() => openProjectDialog(project.id)}
                              />
                              <IconButton
                                icon="delete"
                                size={20}
                                iconColor={theme.colors.error}
                                onPress={() =>
                                  confirmDelete({ type: "project", id: project.id, name: project.title })
                                }
                              />
                            </View>
                          </View>

                          {!!project.description && (
                            <Text variant="bodyMedium" style={styles.listItemDescription} numberOfLines={2}>
                              {project.description}
                            </Text>
                          )}

                          {projectImages.length > 0 && (
                            <ScrollView
                              horizontal
                              showsHorizontalScrollIndicator={false}
                              contentContainerStyle={styles.galleryRow}
                            >
                              {projectImages.map((uri, index) => (
                                <Image
                                  key={`${uri}-${index}`}
                                  source={{ uri }}
                                  style={styles.galleryThumb}
                                  accessibilityLabel={`Project media ${index + 1}`}
                                />
                              ))}
                            </ScrollView>
                          )}

                          {technologies.length > 0 && (
                            <View style={styles.tagsRow}>
                              {technologies.slice(0, 6).map((tech) => (
                                <Chip key={tech} compact style={styles.tagChip} textStyle={styles.tagChipText}>
                                  {tech}
                                </Chip>
                              ))}
                            </View>
                          )}

                          {!!project.project_url && (
                            <Button mode="text" icon="link" compact style={styles.linkButton} onPress={() => {}}>
                              View project
                            </Button>
                          )}
                        </Card.Content>
                      </Card>
                    );
                  })}
                </View>
              )}
            </View>
          )}

          {/* Services Section */}
          {activeSection === "services" && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text variant="titleLarge" style={styles.sectionTitle}>
                  Services ({services.length})
                </Text>

                <Button
                  mode="contained"
                  icon="plus"
                  onPress={() => openServiceDialog()}
                  style={styles.addButton}
                  contentStyle={styles.addButtonContent}
                >
                  Add
                </Button>
              </View>

              {services.length === 0 ? (
                <Card style={styles.emptyState} mode="outlined">
                  <Card.Content style={styles.emptyStateContent}>
                    <Icon source="briefcase-check-outline" size={46} color={theme.colors.onSurfaceVariant} />
                    <Text variant="bodyMedium" style={styles.emptyStateText}>
                      No services yet. Add services you offer to attract clients!
                    </Text>
                  </Card.Content>
                </Card>
              ) : (
                <View style={styles.list}>
                  {services.map((service) => (
                    <Card key={service.id} style={styles.listItem} mode="outlined">
                      <Card.Content style={styles.listItemContent}>
                        <View style={styles.listItemHeader}>
                          <View style={{ flex: 1, gap: 4 }}>
                            <Text variant="titleMedium" style={styles.listItemTitle} numberOfLines={1}>
                              {service.name}
                            </Text>

                            {!!service.price_range && (
                              <Text variant="bodySmall" style={{ color: theme.colors.primary, fontWeight: "800" }}>
                                {service.price_range}
                              </Text>
                            )}
                          </View>

                          <View style={styles.listItemActions}>
                            <IconButton
                              icon="pencil"
                              size={20}
                              iconColor={theme.colors.primary}
                              onPress={() => openServiceDialog(service.id)}
                            />
                            <IconButton
                              icon="delete"
                              size={20}
                              iconColor={theme.colors.error}
                              onPress={() =>
                                confirmDelete({ type: "service", id: service.id, name: service.name })
                              }
                            />
                          </View>
                        </View>

                        {!!service.description && (
                          <Text variant="bodyMedium" style={styles.listItemDescription} numberOfLines={3}>
                            {service.description}
                          </Text>
                        )}
                      </Card.Content>
                    </Card>
                  ))}
                </View>
              )}
            </View>
          )}
        </View>
      </ScrollView>

      {/* Project Dialog */}
      <Portal>
        <Dialog visible={showProjectDialog} onDismiss={() => setShowProjectDialog(false)} style={styles.dialog}>
          <Dialog.Title>{editingProjectId ? "Edit Project" : "Add New Project"}</Dialog.Title>

          <Dialog.Content>
            <View style={styles.dialogContent}>
              <TextInput
                label="Project Title"
                value={projectForm.title}
                onChangeText={(text) => setProjectForm((prev) => ({ ...prev, title: text }))}
                mode="outlined"
              />

              <TextInput
                label="Description"
                value={projectForm.description}
                onChangeText={(text) => setProjectForm((prev) => ({ ...prev, description: text }))}
                mode="outlined"
                multiline
                numberOfLines={3}
              />

              <TextInput
                label="Project URL (optional)"
                value={projectForm.project_url || ""}
                onChangeText={(text) => setProjectForm((prev) => ({ ...prev, project_url: text || null }))}
                mode="outlined"
                keyboardType="url"
                autoCapitalize="none"
              />

              <View style={{ gap: 8 }}>
                <Text variant="labelLarge">Project gallery</Text>
                <Text variant="bodySmall" style={{ opacity: 0.7 }}>
                  Max {MAX_PROJECT_IMAGES} photos.
                </Text>
                <View style={styles.galleryActions}>
                  <Button mode="outlined" icon="image-plus" onPress={() => void handlePickProjectImages()}>
                    Add images
                  </Button>
                  <Button mode="outlined" icon="camera" onPress={() => void handleTakeProjectPhoto()}>
                    Take photo
                  </Button>
                </View>

                {projectForm.image_urls.length > 0 && (
                  <>
                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      contentContainerStyle={styles.galleryRow}
                    >
                      {projectForm.image_urls.map((uri) => (
                        <View key={uri} style={styles.galleryThumbWrap}>
                          <Image source={{ uri }} style={styles.galleryThumbLarge} />
                          <IconButton
                            icon="close"
                            size={16}
                            onPress={() => handleRemoveProjectImage(uri)}
                            style={styles.galleryRemoveButton}
                          />
                        </View>
                      ))}
                    </ScrollView>
                    <Button mode="text" onPress={handleClearProjectImages} style={styles.galleryClearButton}>
                      Clear images
                    </Button>
                  </>
                )}
              </View>

              <View style={{ gap: 8 }}>
                <Text variant="labelLarge">Technologies</Text>

                <View style={styles.row}>
                  <TextInput
                    label="Add technology"
                    value={techInput}
                    onChangeText={setTechInput}
                    mode="outlined"
                    style={{ flex: 1 }}
                    onSubmitEditing={handleAddTechnology}
                    returnKeyType="done"
                  />
                  <Button mode="contained" onPress={handleAddTechnology} style={styles.techAddButton}>
                    Add
                  </Button>
                </View>

                {projectForm.technologies.length > 0 && (
                  <View style={styles.tagsRow}>
                    {projectForm.technologies.map((tech) => (
                      <Chip
                        key={tech}
                        onClose={() => handleRemoveTechnology(tech)}
                        style={styles.tagChip}
                        textStyle={styles.tagChipText}
                      >
                        {tech}
                      </Chip>
                    ))}
                  </View>
                )}
              </View>
            </View>
          </Dialog.Content>

          <Dialog.Actions>
            <Button onPress={() => setShowProjectDialog(false)}>Cancel</Button>
            <Button mode="contained" onPress={handleSaveProject} disabled={!projectForm.title.trim()}>
              {editingProjectId ? "Update" : "Create"}
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>

      {/* Service Dialog */}
      <Portal>
        <Dialog visible={showServiceDialog} onDismiss={() => setShowServiceDialog(false)} style={styles.dialog}>
          <Dialog.Title>{editingServiceId ? "Edit Service" : "Add New Service"}</Dialog.Title>

          <Dialog.Content>
            <View style={styles.dialogContent}>
              <TextInput
                label="Service Name"
                value={serviceForm.name}
                onChangeText={(text) => setServiceForm((prev) => ({ ...prev, name: text }))}
                mode="outlined"
              />

              <TextInput
                label="Description"
                value={serviceForm.description}
                onChangeText={(text) => setServiceForm((prev) => ({ ...prev, description: text }))}
                mode="outlined"
                multiline
                numberOfLines={3}
              />

              <TextInput
                label="Price Range (optional)"
                value={serviceForm.price_range || ""}
                onChangeText={(text) => setServiceForm((prev) => ({ ...prev, price_range: text || null }))}
                mode="outlined"
                placeholder="e.g., $50-$100/hour"
              />
            </View>
          </Dialog.Content>

          <Dialog.Actions>
            <Button onPress={() => setShowServiceDialog(false)}>Cancel</Button>
            <Button mode="contained" onPress={handleSaveService} disabled={!serviceForm.name.trim()}>
              {editingServiceId ? "Update" : "Create"}
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>

      {/* Delete Confirmation Dialog */}
      <Portal>
        <Dialog visible={showDeleteDialog} onDismiss={() => setShowDeleteDialog(false)} style={styles.dialog}>
          <Dialog.Title>
            Delete {deleteTarget?.type === "project" ? "Project" : "Service"}?
          </Dialog.Title>

          <Dialog.Content>
            <Text variant="bodyMedium">
              Are you sure you want to delete &quot;{deleteTarget?.name}&quot;? This action cannot be undone.
            </Text>
          </Dialog.Content>

          <Dialog.Actions>
            <Button onPress={() => setShowDeleteDialog(false)}>Cancel</Button>
            <Button mode="contained" buttonColor={theme.colors.error} onPress={handleDelete}>
              Delete
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>

      <Snackbar visible={Boolean(snack)} onDismiss={() => setSnack(null)} duration={2500}>
        {snack}
      </Snackbar>
    </View>
  );
}
