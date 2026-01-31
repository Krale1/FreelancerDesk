import React from "react";
import { ScrollView, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import {
  ActivityIndicator,
  Appbar,
  Button,
  Card,
  Text,
  useTheme,
} from "react-native-paper";

import { useAuth } from "../../context/AuthContext";
import { useNotificationCounts } from "../../notifications";
import { makeFreelancerContractsPageStyles } from "./styles";
import {
  useFreelancerContractsLogic,
  type FreelancerContractRow,
} from "./logic";

function formatStatus(status: string) {
  return status.replace(/_/g, " ");
}

function formatAmount(amount: number, currency: string) {
  if (!Number.isFinite(amount) || amount <= 0) return "";
  return `${currency} ${amount.toFixed(2)}`;
}

export default function FreelancerContractsPage() {
  const theme = useTheme();
  const styles = React.useMemo(() => makeFreelancerContractsPageStyles(theme), [theme]);
  const { user } = useAuth();
  const freelancerId = user?.id ?? "";
  const { markRead } = useNotificationCounts(freelancerId);

  const {
    pendingRequests,
    contracts,
    isLoading,
    error,
    acceptRequest,
    rejectRequest,
    updateContractStatus,
    reload,
  } = useFreelancerContractsLogic(freelancerId);

  useFocusEffect(
    React.useCallback(() => {
      void markRead("contracts");
    }, [markRead])
  );

  if (!freelancerId) {
    return (
      <View style={styles.loadingContainer}>
        <Text variant="bodyMedium">Please log in to manage contracts.</Text>
      </View>
    );
  }

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator />
        <Text variant="bodyMedium" style={{ opacity: 0.7 }}>
          Loading contracts...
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
          <Appbar.Content title="Contracts" titleStyle={styles.appbarTitle} />
        </Appbar.Header>
        <View style={styles.appbarBorder} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Text variant="headlineMedium" style={styles.title}>
              Contracts
            </Text>
            <Text variant="bodyMedium" style={styles.subtitle}>
              Turn accepted requests into active contracts and track progress.
            </Text>
          </View>

          <View style={styles.section}>
            <Text variant="titleLarge" style={styles.sectionTitle}>
              Pending requests
            </Text>
            {pendingRequests.length === 0 ? (
              <Card mode="outlined" style={styles.emptyState}>
                <Card.Content style={styles.emptyStateContent}>
                  <Text variant="bodyMedium" style={styles.emptyStateText}>
                    No pending requests right now.
                  </Text>
                </Card.Content>
              </Card>
            ) : (
              <View style={styles.list}>
                {pendingRequests.map((item) => (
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
                          {item.amount > 0
                            ? `Amount: ${formatAmount(item.amount, "USD")}`
                            : ""}
                          {item.amount > 0 && item.deadline ? " | " : ""}
                          {item.deadline ? `Deadline: ${item.deadline}` : ""}
                        </Text>
                      )}

                      <View style={styles.actionsRow}>
                        <Button
                          mode="outlined"
                          onPress={() => void rejectRequest(item)}
                        >
                          Reject
                        </Button>
                        <Button
                          mode="contained"
                          onPress={() => void acceptRequest(item)}
                        >
                          Accept & create contract
                        </Button>
                      </View>
                    </Card.Content>
                  </Card>
                ))}
              </View>
            )}
          </View>

          <View style={styles.section}>
            <Text variant="titleLarge" style={styles.sectionTitle}>
              Contracts
            </Text>
            {contracts.length === 0 ? (
              <Card mode="outlined" style={styles.emptyState}>
                <Card.Content style={styles.emptyStateContent}>
                  <Text variant="bodyMedium" style={styles.emptyStateText}>
                    No contracts yet.
                  </Text>
                </Card.Content>
              </Card>
            ) : (
              <View style={styles.list}>
                {contracts.map((contract: FreelancerContractRow) => (
                  <Card key={contract.id} mode="outlined" style={styles.card}>
                    <Card.Content style={styles.cardContent}>
                      <View style={styles.cardHeader}>
                        <View style={{ flex: 1, gap: 4 }}>
                          <Text variant="titleMedium" style={styles.cardTitle} numberOfLines={1}>
                            {contract.title}
                          </Text>
                          <Text variant="bodySmall" style={styles.metaText}>
                            Client: {contract.client_name}
                          </Text>
                        </View>
                        <View style={styles.statusPill}>
                          <Text style={styles.statusText}>{formatStatus(contract.status)}</Text>
                        </View>
                      </View>

                      {contract.summary ? (
                        <Text variant="bodyMedium" style={styles.metaText} numberOfLines={3}>
                          {contract.summary}
                        </Text>
                      ) : null}

                      <Text variant="bodySmall" style={styles.metaText}>
                        {contract.amount > 0
                          ? `Amount: ${formatAmount(contract.amount, contract.currency)}`
                          : ""}
                        {contract.amount > 0 && contract.deadline ? " | " : ""}
                        {contract.deadline ? `Deadline: ${contract.deadline}` : ""}
                        {contract.start_date ? ` | Start: ${contract.start_date}` : ""}
                        {contract.end_date ? ` | End: ${contract.end_date}` : ""}
                      </Text>

                      {contract.status === "active" && (
                        <View style={styles.actionsRow}>
                          <Button
                            mode="outlined"
                            onPress={() => void updateContractStatus(contract.id, "cancelled")}
                          >
                            Cancel
                          </Button>
                          <Button
                            mode="contained"
                            onPress={() => void updateContractStatus(contract.id, "submitted")}
                          >
                            Submit for approval
                          </Button>
                        </View>
                      )}

                      {contract.status === "submitted" && (
                        <View style={styles.actionsRow}>
                          <Button mode="outlined" onPress={() => void updateContractStatus(contract.id, "active")}>
                            Cancel submission
                          </Button>
                          <Text variant="bodySmall" style={styles.metaText}>
                            Waiting for client approval.
                          </Text>
                        </View>
                      )}
                    </Card.Content>
                  </Card>
                ))}
              </View>
            )}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
