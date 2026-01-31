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
import { makeFreelancerClientsPageStyles } from "./styles";
import { useFreelancerClientsLogic } from "./logic";

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const a = parts[0]?.[0] ?? "";
  const b = parts.length > 1 ? parts[parts.length - 1]?.[0] ?? "" : "";
  return (a + b).toUpperCase();
}

function formatDate(raw: string | null): string {
  if (!raw) return "";
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString();
}

export default function FreelancerClientsPage() {
  const theme = useTheme();
  const styles = React.useMemo(() => makeFreelancerClientsPageStyles(theme), [theme]);
  const { user } = useAuth();
  const freelancerId = user?.id ?? "";

  const { clients, isLoading, error, reload } = useFreelancerClientsLogic(freelancerId);

  if (!freelancerId) {
    return (
      <View style={styles.loadingContainer}>
        <Text variant="bodyMedium">Please log in to view clients.</Text>
      </View>
    );
  }

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator />
        <Text variant="bodyMedium" style={{ opacity: 0.7 }}>
          Loading clients...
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
          <Appbar.Content title="Clients" titleStyle={styles.appbarTitle} />
        </Appbar.Header>
        <View style={styles.appbarBorder} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Text variant="headlineMedium" style={styles.title}>
              Clients
            </Text>
            <Text variant="bodyMedium" style={styles.subtitle}>
              Keep track of clients with active and completed contracts.
            </Text>
          </View>

          {clients.length === 0 ? (
            <Card mode="outlined" style={styles.emptyState}>
              <Card.Content style={styles.emptyStateContent}>
                <Text variant="bodyMedium" style={styles.emptyStateText}>
                  You don't have any clients yet.
                </Text>
              </Card.Content>
            </Card>
          ) : (
            <View style={styles.list}>
              {clients.map((client) => (
                <Card key={client.client_id} mode="outlined" style={styles.card}>
                  <Card.Content style={styles.cardContent}>
                    <View style={styles.cardHeader}>
                      {client.client_avatar_url ? (
                        <Avatar.Image
                          size={44}
                          source={{ uri: client.client_avatar_url }}
                          style={styles.avatar}
                        />
                      ) : (
                        <Avatar.Text
                          size={44}
                          label={initials(client.client_name)}
                          style={styles.avatar}
                          labelStyle={styles.avatarLabel}
                        />
                      )}
                      <View style={{ flex: 1, gap: 4 }}>
                        <Text variant="titleMedium" style={styles.cardTitle} numberOfLines={1}>
                          {client.client_name}
                        </Text>
                        {client.last_activity ? (
                          <Text variant="bodySmall" style={styles.metaText}>
                            Last activity: {formatDate(client.last_activity)}
                          </Text>
                        ) : null}
                      </View>
                    </View>

                    <View style={styles.statsRow}>
                      <View style={styles.statChip}>
                        <Text style={styles.statLabel}>
                          Active: {client.active_contracts}
                        </Text>
                      </View>
                      <View style={styles.statChip}>
                        <Text style={styles.statLabel}>
                          Completed: {client.completed_contracts}
                        </Text>
                      </View>
                    </View>
                  </Card.Content>
                </Card>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}
