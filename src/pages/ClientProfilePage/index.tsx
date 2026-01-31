import React from "react";
import { ScrollView, View } from "react-native";
import * as ImagePicker from "expo-image-picker";
import {
  ActivityIndicator,
  Appbar,
  Avatar,
  Button,
  Card,
  HelperText,
  Snackbar,
  Text,
  TextInput,
  useTheme,
} from "react-native-paper";

import { useAuth } from "../../context/AuthContext";
import { makeClientProfilePageStyles } from "./styles";
import { useClientProfileLogic } from "./logic";

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const a = parts[0]?.[0] ?? "";
  const b = parts.length > 1 ? parts[parts.length - 1]?.[0] ?? "" : "";
  return (a + b).toUpperCase();
}

export default function ClientProfilePage() {
  const theme = useTheme();
  const styles = React.useMemo(() => makeClientProfilePageStyles(theme), [theme]);
  const { user, logout } = useAuth();
  const userId = user?.id ?? "";

  const { userRow, isLoading, error, reload, saveProfile } = useClientProfileLogic(userId);
  const [fullName, setFullName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [avatarUrl, setAvatarUrl] = React.useState<string | null>(null);
  const [isSaving, setIsSaving] = React.useState(false);
  const [snack, setSnack] = React.useState<string | null>(null);
  const [errors, setErrors] = React.useState<{ fullName?: string; email?: string }>({});

  React.useEffect(() => {
    if (!userRow) return;
    setFullName(userRow.full_name);
    setEmail(userRow.email);
    setAvatarUrl(userRow.avatar_url ?? null);
  }, [userRow]);

  const handlePickAvatar = React.useCallback(async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        setSnack("Please allow photo library access to select an image.");
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"] as ImagePicker.MediaType[],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.85,
      });

      if (result.canceled) return;
      const uri = result.assets?.[0]?.uri;
      if (uri) setAvatarUrl(uri);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to open photo library.";
      setSnack(message);
    }
  }, []);

  const handleTakePhoto = React.useCallback(async () => {
    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        setSnack("Please allow camera access to take a profile photo.");
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ["images"] as ImagePicker.MediaType[],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.85,
      });

      if (result.canceled) return;
      const uri = result.assets?.[0]?.uri;
      if (uri) setAvatarUrl(uri);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to open the camera.";
      setSnack(message);
    }
  }, []);

  const handleRemoveAvatar = React.useCallback(() => {
    setAvatarUrl(null);
  }, []);

  if (!userId) {
    return (
      <View style={styles.loadingContainer}>
        <Text variant="bodyMedium">Please log in to view your profile.</Text>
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

  if (error || !userRow) {
    return (
      <View style={styles.errorContainer}>
        <Text variant="headlineSmall" style={styles.errorText}>
          {error ?? "Profile not found."}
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
          <Appbar.Content title="Profile" titleStyle={styles.appbarTitle} />
        </Appbar.Header>
        <View style={styles.appbarBorder} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Text variant="headlineMedium" style={styles.title}>
              Your profile
            </Text>
            <Text variant="bodyMedium" style={styles.subtitle}>
              Review your client account details.
            </Text>
          </View>

          <Card mode="outlined" style={styles.card}>
            <Card.Content style={styles.cardContent}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                {avatarUrl ? (
                  <Avatar.Image size={64} source={{ uri: avatarUrl }} />
                ) : (
                  <Avatar.Text size={64} label={initials(fullName || "Client")} />
                )}
                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>Profile photo</Text>
                  <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
                    Shown in messages with freelancers.
                  </Text>
                </View>
              </View>

              <View style={{ flexDirection: "row", gap: 8 }}>
                <Button mode="outlined" icon="image-plus" onPress={() => void handlePickAvatar()}>
                  {avatarUrl ? "Change photo" : "Add photo"}
                </Button>
                <Button mode="outlined" icon="camera" onPress={() => void handleTakePhoto()}>
                  Take photo
                </Button>
              </View>
              {avatarUrl ? (
                <Button mode="text" onPress={handleRemoveAvatar} style={{ alignSelf: "flex-start" }}>
                  Remove
                </Button>
              ) : null}

              <TextInput
                label="Full name"
                mode="outlined"
                value={fullName}
                onChangeText={(value) => {
                  setFullName(value);
                  setErrors((prev) => ({ ...prev, fullName: undefined }));
                }}
                style={styles.field}
                error={Boolean(errors.fullName)}
              />
              <HelperText type="error" visible={Boolean(errors.fullName)} style={styles.helper}>
                {errors.fullName ?? " "}
              </HelperText>

              <Text style={styles.label}>Email</Text>
              <Text variant="titleMedium" style={styles.value}>
                {email}
              </Text>

              <Button
                mode="contained"
                onPress={async () => {
                  const nextErrors: { fullName?: string; email?: string } = {};
                  if (!fullName.trim()) nextErrors.fullName = "Full name is required.";
                  setErrors(nextErrors);
                  if (Object.values(nextErrors).some(Boolean)) return;

                  setIsSaving(true);
                  try {
                    await saveProfile({ full_name: fullName, email, avatar_url: avatarUrl });
                    setSnack("Profile updated.");
                  } catch (err) {
                    const message =
                      err instanceof Error ? err.message : "Failed to update profile.";
                    setSnack(message);
                  } finally {
                    setIsSaving(false);
                  }
                }}
                style={styles.logoutButton}
                contentStyle={styles.logoutButtonContent}
                loading={isSaving}
                disabled={isSaving}
              >
                Save changes
              </Button>

              <Button mode="text" onPress={() => void logout()}>
                Log out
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
