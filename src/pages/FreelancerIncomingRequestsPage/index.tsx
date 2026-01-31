import React from "react";
import { ScrollView, View } from "react-native";
import {
  ActivityIndicator,
  Appbar,
  Button,
  Card,
  Text,
  useTheme,
} from "react-native-paper";

import { useAuth } from "../../context/AuthContext";
import { makeFreelancerIncomingRequestsPageStyles } from "./styles";
import {
  useFreelancerIncomingRequestsLogic,
  type FreelancerIncomingRequestRow,
} from "./logic";

function formatStatus(status: FreelancerIncomingRequestRow["status"]) {
  return status.replace(/_/g, " ");
}

export default function FreelancerIncomingRequestsPage() {
  const theme = useTheme();
  const styles = React.useMemo(
    () => makeFreelancerIncomingRequestsPageStyles(theme),
    [theme]
  );
  const { user } = useAuth();
  const freelancerId = user?.id ?? "";

  const { items, isLoading, error, updateStatus, reload } =
    useFreelancerIncomingRequestsLogic(freelancerId);

  if (!freelancerId) {
    return (
      <View style={styles.loadingContainer}>
        <Text variant="bodyMedium">Please log in to view requests.</Text>
      </View>
    );
  }

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator />
        <Text variant="bodyMedium" style={{ opacity: 0.7 }}>
          Loading requests...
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
          <Appbar.Content title="Incoming requests" titleStyle={styles.appbarTitle} />
        </Appbar.Header>
        <View style={styles.appbarBorder} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Text variant="headlineMedium" style={styles.title}>
              New requests
            </Text>
            <Text variant="bodyMedium" style={styles.subtitle}>
              Review client requests and respond.
            </Text>
          </View>

          {items.length === 0 ? (
            <Card mode="outlined" style={styles.emptyState}>
              <Card.Content style={styles.emptyStateContent}>
                <Text variant="bodyMedium" style={styles.emptyStateText}>
                  No incoming requests yet.
                </Text>
              </Card.Content>
            </Card>
          ) : (
            <View style={styles.list}>
              {items.map((item) => (
                <Card key={item.id} mode="outlined" style={styles.card}>
                  <Card.Content style={styles.cardContent}>
                    <View style={styles.cardHeader}>
                      <View style={{ flex: 1, gap: 4 }}>
                        <Text variant="titleMedium" style={styles.cardTitle} numberOfLines={1}>
                          {item.title}
                        </Text>
                        <Text variant="bodySmall" style={styles.metaText}>
                          From: {item.client_name}
                        </Text>
                      </View>
                      <View style={styles.statusPill}>
                        <Text style={styles.statusText}>{formatStatus(item.status)}</Text>
                      </View>
                    </View>

                    <Text variant="bodyMedium" style={styles.metaText} numberOfLines={3}>
                      {item.description}
                    </Text>

                    {(item.amount > 0 || item.deadline) && (
                      <Text variant="bodySmall" style={styles.metaText}>
                        {item.amount > 0 ? `Amount: USD ${item.amount.toFixed(2)}` : ""}
                        {item.amount > 0 && item.deadline ? " | " : ""}
                        {item.deadline ? `Deadline: ${item.deadline}` : ""}
                      </Text>
                    )}

                    {item.status === "pending" && (
                      <View style={styles.actionsRow}>
                        <Button mode="outlined" onPress={() => void updateStatus(item.id, "rejected")}>
                          Reject
                        </Button>
                        <Button mode="contained" onPress={() => void updateStatus(item.id, "accepted")}>
                          Accept
                        </Button>
                      </View>
                    )}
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
