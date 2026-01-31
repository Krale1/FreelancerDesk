import React from "react";
import { ScrollView, View } from "react-native";
import {
  ActivityIndicator,
  Appbar,
  Avatar,
  Button,
  Card,
  Text,
  useTheme,
} from "react-native-paper";

import { useAuth } from "../../context/AuthContext";
import { makeFreelancerIncomingMessagesPageStyles } from "./styles";
import { useFreelancerIncomingMessagesLogic } from "./logic";

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const a = parts[0]?.[0] ?? "";
  const b = parts.length > 1 ? parts[parts.length - 1]?.[0] ?? "" : "";
  return (a + b).toUpperCase();
}

function formatTime(raw: string): string {
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString();
}

export default function FreelancerIncomingMessagesPage() {
  const theme = useTheme();
  const styles = React.useMemo(
    () => makeFreelancerIncomingMessagesPageStyles(theme),
    [theme]
  );
  const { user } = useAuth();
  const freelancerId = user?.id ?? "";

  const { items, isLoading, error, reload } =
    useFreelancerIncomingMessagesLogic(freelancerId);

  if (!freelancerId) {
    return (
      <View style={styles.loadingContainer}>
        <Text variant="bodyMedium">Please log in to view messages.</Text>
      </View>
    );
  }

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator />
        <Text variant="bodyMedium" style={{ opacity: 0.7 }}>
          Loading messages...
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
          <Appbar.Content title="Messages" titleStyle={styles.appbarTitle} />
        </Appbar.Header>
        <View style={styles.appbarBorder} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Text variant="headlineMedium" style={styles.title}>
              Incoming messages
            </Text>
            <Text variant="bodyMedium" style={styles.subtitle}>
              Read notes and requests from clients.
            </Text>
          </View>

          {items.length === 0 ? (
            <Card mode="outlined" style={styles.emptyState}>
              <Card.Content style={styles.emptyStateContent}>
                <Text variant="bodyMedium" style={styles.emptyStateText}>
                  No messages yet.
                </Text>
              </Card.Content>
            </Card>
          ) : (
            items.map((item) => (
              <View key={item.id} style={styles.bubbleRow}>
                <Avatar.Text
                  size={36}
                  label={initials(item.client_name)}
                  style={styles.avatar}
                  labelStyle={styles.avatarLabel}
                />
                <View style={styles.bubble}>
                  <View style={styles.bubbleMeta}>
                    <Text style={styles.bubbleName}>{item.client_name}</Text>
                    <Text style={styles.bubbleTime}>{formatTime(item.created_at)}</Text>
                  </View>
                  <Text variant="titleSmall" style={styles.bubbleTitle}>
                    {item.subject}
                  </Text>
                  <Text variant="bodyMedium" style={styles.bubbleText}>
                    {item.body}
                  </Text>
                </View>
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </View>
  );
}
