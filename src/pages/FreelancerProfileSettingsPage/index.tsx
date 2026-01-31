import React from "react";
import { ScrollView, View } from "react-native";
import * as ImagePicker from "expo-image-picker";
import {
  ActivityIndicator,
  Appbar,
  Avatar,
  Button,
  Card,
  Chip,
  Snackbar,
  Text,
  TextInput,
  useTheme,
} from "react-native-paper";
import { useAuth } from "../../context/AuthContext";
import { makeFreelancerProfileSettingsPageStyles } from "./styles";
import {
  useFreelancerProfileSettingsLogic,
  type ProfileFormData,
} from "./logic";
function parseSkills(skillsJson: string | null): string[] {
  if (!skillsJson) return [];
  try {
    const parsed = JSON.parse(skillsJson) as unknown;
    return Array.isArray(parsed) ? parsed.filter((s) => typeof s === "string") : [];
  } catch {
    return [];
  }
}
function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const a = parts[0]?.[0] ?? "";
  const b = parts.length > 1 ? parts[parts.length - 1]?.[0] ?? "" : "";
  return (a + b).toUpperCase();
}
export default function FreelancerProfileSettingsPage() {
  const theme = useTheme();
  const styles = React.useMemo(() => makeFreelancerProfileSettingsPageStyles(theme), [theme]);
  const { user, logout } = useAuth();
  const freelancerId = user?.id ?? "";

  const { profile, isLoading, error, saveProfile, reload } =
    useFreelancerProfileSettingsLogic(freelancerId);

  const [form, setForm] = React.useState<ProfileFormData>({
    display_name: "",
    headline: null,
    bio: null,
    skills: [],
    github_username: null,
    avatar_url: null,
  });

  const [skillInput, setSkillInput] = React.useState("");
  const [isSaving, setIsSaving] = React.useState(false);
  const [snack, setSnack] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!profile) return;
    setForm({
      display_name: profile.display_name ?? "",
      headline: profile.headline ?? null,
      bio: profile.bio ?? null,
      skills: parseSkills(profile.skills_json),
      github_username: profile.github_username ?? null,
      avatar_url: profile.avatar_url ?? null,
    });
    setSkillInput("");
  }, [profile]);

  const updateField = React.useCallback(
    <K extends keyof ProfileFormData>(key: K, value: ProfileFormData[K]) => {
      setForm((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  const handleAddSkill = React.useCallback(() => {
    const raw = skillInput.trim();
    if (!raw) return;
    const lower = raw.toLowerCase();
    const exists = form.skills.some((s) => s.toLowerCase() === lower);
    if (!exists) {
      updateField("skills", [...form.skills, raw]);
    }
    setSkillInput("");
  }, [skillInput, form.skills, updateField]);

  const handleRemoveSkill = React.useCallback(
    (skill: string) => {
      updateField(
        "skills",
        form.skills.filter((s) => s !== skill)
      );
    },
    [form.skills, updateField]
  );

  const handleSave = React.useCallback(async () => {
    if (!form.display_name.trim()) {
      setSnack("Display name is required.");
      return;
    }
    setIsSaving(true);
    try {
      await saveProfile(form);
      setSnack("Profile updated.");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to update profile.";
      setSnack(message);
    } finally {
      setIsSaving(false);
    }
  }, [form, saveProfile]);

  const mediaTypeImages = ["images"] as ImagePicker.MediaType[];

  const handlePickAvatar = React.useCallback(async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        setSnack("Please allow photo library access to select an image.");
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: mediaTypeImages,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.85,
      });

      if (result.canceled) return;
      const uri = result.assets?.[0]?.uri;
      if (uri) updateField("avatar_url", uri);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to open photo library.";
      setSnack(message);
    }
  }, [updateField]);

  const handleTakePhoto = React.useCallback(async () => {
    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        setSnack("Please allow camera access to take a profile photo.");
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: mediaTypeImages,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.85,
      });

      if (result.canceled) return;
      const uri = result.assets?.[0]?.uri;
      if (uri) updateField("avatar_url", uri);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to open the camera.";
      setSnack(message);
    }
  }, [updateField]);

  const handleRemoveAvatar = React.useCallback(() => {
    updateField("avatar_url", null);
  }, [updateField]);

  if (!freelancerId) {
    return (
      <View style={styles.loadingContainer}>
        <Text variant="bodyMedium">Please log in to manage your profile.</Text>
      </View>
    );
  }

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator />
        <Text variant="bodyMedium" style={{ opacity: 0.7 }}>
          Loading profile...
        </Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Text variant="headlineSmall" style={styles.errorText}>
          {error}
        </Text>
        <Button mode="outlined" onPress={() => void reload()} style={styles.retryButton}>
          Retry
        </Button>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <View style={styles.appbarWrap}>
        <Appbar.Header style={styles.appbar} elevated={false}>
          <Appbar.Content title="Profile & Settings" titleStyle={styles.appbarTitle} />
          <Appbar.Action
            icon="logout"
            color="#fff"
            onPress={() => void logout()}
            accessibilityLabel="Log out"
          />
        </Appbar.Header>
        <View style={styles.appbarBorder} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Text variant="headlineMedium" style={styles.title}>
              Profile settings
            </Text>
            <Text variant="bodyMedium" style={styles.subtitle}>
              Update how clients see you in search and on your profile.
            </Text>
          </View>

          <Card mode="outlined" style={styles.card}>
            <Card.Content style={styles.cardContent}>
              <View style={styles.avatarRow}>
                {form.avatar_url ? (
                  <Avatar.Image
                    size={64}
                    source={{ uri: form.avatar_url }}
                    style={styles.avatar}
                  />
                ) : (
                  <Avatar.Text
                    size={64}
                    label={initials(form.display_name || "Freelancer")}
                    style={styles.avatar}
                    labelStyle={styles.avatarLabel}
                  />
                )}
                <View style={styles.avatarMeta}></View>
              </View>

              <View style={styles.row}>
                <Button
                  mode="outlined"
                  icon="image-plus"
                  onPress={() => void handlePickAvatar()}
                >
                  {form.avatar_url ? "Change photo" : "Add photo"}
                </Button>
                <Button
                  mode="outlined"
                  icon="camera"
                  onPress={() => void handleTakePhoto()}
                >
                  Take photo
                </Button>
              </View>
              {form.avatar_url ? (
                <Button mode="text" onPress={handleRemoveAvatar} style={{ alignSelf: "flex-start" }}>
                  Remove
                </Button>
              ) : null}

              <TextInput
                label="Full name"
                mode="outlined"
                value={form.display_name}
                onChangeText={(value) => updateField("display_name", value)}
                style={styles.field}
              />

              <TextInput
                label="Headline"
                mode="outlined"
                value={form.headline ?? ""}
                onChangeText={(value) => updateField("headline", value || null)}
                style={styles.field}
              />

              <TextInput
                label="Bio"
                mode="outlined"
                value={form.bio ?? ""}
                onChangeText={(value) => updateField("bio", value || null)}
                style={styles.field}
                multiline
                numberOfLines={4}
              />

              <TextInput
                label="GitHub username"
                mode="outlined"
                value={form.github_username ?? ""}
                onChangeText={(value) => updateField("github_username", value || null)}
                style={styles.field}
                autoCapitalize="none"
              />

              <Text variant="titleMedium" style={styles.sectionTitle}>
                Skills
              </Text>
              <View style={styles.row}>
                <TextInput
                  label="Add a skill"
                  mode="outlined"
                  value={skillInput}
                  onChangeText={setSkillInput}
                  style={[styles.field, styles.skillInput]}
                  onSubmitEditing={handleAddSkill}
                  returnKeyType="done"
                />
                <Button mode="contained" onPress={handleAddSkill} style={styles.skillAddButton}>
                  Add
                </Button>
              </View>

              {form.skills.length > 0 && (
                <View style={styles.skillsRow}>
                  {form.skills.map((skill) => (
                    <Chip
                      key={skill}
                      compact
                      onClose={() => handleRemoveSkill(skill)}
                      style={styles.skillChip}
                      textStyle={styles.skillChipText}
                    >
                      {skill}
                    </Chip>
                  ))}
                </View>
              )}

              <Button
                mode="contained"
                onPress={() => void handleSave()}
                style={styles.saveButton}
                contentStyle={styles.saveButtonContent}
                loading={isSaving}
                disabled={isSaving}
              >
                Save changes
              </Button>
            </Card.Content>
          </Card>
        </View>
      </ScrollView>

      <Snackbar visible={Boolean(snack)} onDismiss={() => setSnack(null)} duration={2500}>
        {snack}
      </Snackbar>
    </View>
  );
}
