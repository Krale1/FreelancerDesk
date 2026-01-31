import React from "react";
import { ScrollView, View } from "react-native";
import { useFocusEffect, useNavigation, useRoute } from "@react-navigation/native";
import type { RouteProp } from "@react-navigation/native";
import type { BottomTabNavigationProp } from "@react-navigation/bottom-tabs";
import { useSQLiteContext } from "expo-sqlite";
import {
  ActivityIndicator,
  Appbar,
  Button,
  Card,
  Dialog,
  Icon,
  IconButton,
  Portal,
  Text,
  TextInput,
  useTheme,
} from "react-native-paper";

import { useAuth } from "../../context/AuthContext";
import { createLocalNotification, useNotificationCounts } from "../../notifications";
import type { ClientTabParamList } from "../../navigation/ClientNavigator";
import { makeClientRequestsPageStyles } from "./styles";
import {
  useClientRequestsLogic,
  type ClientContractRow,
  type ClientJobRequestRow,
} from "./logic";

function formatStatus(status: ClientJobRequestRow["status"]) {
  return status.replace(/_/g, " ");
}

function formatContractStatus(status: ClientContractRow["status"]) {
  return status.replace(/_/g, " ");
}

function formatAmount(amount: number, currency: string) {
  if (!Number.isFinite(amount) || amount <= 0) return "";
  return `${currency} ${amount.toFixed(2)}`;
}

export default function ClientRequestsPage() {
  const theme = useTheme();
  const styles = React.useMemo(() => makeClientRequestsPageStyles(theme), [theme]);
  const { user } = useAuth();
  const route = useRoute<RouteProp<ClientTabParamList, "Requests">>();
  const navigation = useNavigation<BottomTabNavigationProp<ClientTabParamList, "Requests">>();
  const db = useSQLiteContext();

  const clientId = user?.id ?? "";
  const isClient = user?.role === "client";
  const { markRead } = useNotificationCounts(clientId);

  const {
    items,
    contracts,
    testimonials,
    isLoading,
    error,
    cancelRequest,
    updateContractStatus,
    createTestimonial,
    reload,
  } = useClientRequestsLogic(clientId);
  const [reviewDialogVisible, setReviewDialogVisible] = React.useState(false);
  const [reviewTarget, setReviewTarget] = React.useState<ClientContractRow | null>(null);
  const [rating, setRating] = React.useState(5);
  const [comment, setComment] = React.useState("");
  const [clientTitle, setClientTitle] = React.useState("");
  const [savingReview, setSavingReview] = React.useState(false);

  const reviewedContractIds = React.useMemo(() => {
    return new Set(
      testimonials
        .map((t) => t.contract_id)
        .filter((id): id is string => Boolean(id))
    );
  }, [testimonials]);

  const openReviewDialog = React.useCallback((contract: ClientContractRow) => {
    setReviewTarget(contract);
    setRating(5);
    setComment("");
    setClientTitle("");
    setReviewDialogVisible(true);
  }, []);

  const handleSubmitReview = React.useCallback(async () => {
    if (!reviewTarget) return;
    if (!comment.trim()) return;
    setSavingReview(true);
    try {
      await createTestimonial({
        contract: reviewTarget,
        rating,
        comment,
        clientTitle: clientTitle || null,
      });
      setReviewDialogVisible(false);
      setReviewTarget(null);
    } catch (err) {
      if (__DEV__) console.warn("Failed to submit testimonial:", err);
    } finally {
      setSavingReview(false);
    }
  }, [clientTitle, comment, createTestimonial, rating, reviewTarget]);

  const handleApproveCompletion = React.useCallback(
    async (contract: ClientContractRow) => {
      await updateContractStatus(contract.id, "completed");
      await createLocalNotification(db, {
        userId: contract.freelancer_id,
        category: "contracts",
        title: "Contract completed",
        body: `The client approved completion for "${contract.title}".`,
      });
      if (!reviewedContractIds.has(contract.id)) {
        openReviewDialog(contract);
      }
    },
    [db, openReviewDialog, reviewedContractIds, updateContractStatus]
  );

  useFocusEffect(
    React.useCallback(() => {
      void markRead("requests");
    }, [markRead])
  );

  if (!isClient) {
    return (
      <View style={styles.loadingContainer}>
        <Text variant="bodyMedium">Only clients can view requests.</Text>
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
    <>
      <View style={styles.screen}>
      <View style={styles.appbarWrap}>
        <Appbar.Header style={styles.appbar} elevated={false}>
          <Appbar.Content title="My requests" titleStyle={styles.appbarTitle} />
        </Appbar.Header>
        <View style={styles.appbarBorder} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Text variant="headlineMedium" style={styles.title}>
              Requests to freelancers
            </Text>
            <Text variant="bodyMedium" style={styles.subtitle}>
              Track requests you've sent and their status.
            </Text>
          </View>

          <View style={styles.section}>
            <Text variant="titleLarge" style={styles.sectionTitle}>
              Contracts ready for review
            </Text>
            {contracts.filter((contract) => contract.status === "submitted").length === 0 ? (
              <Card mode="outlined" style={styles.emptyState}>
                <Card.Content style={styles.emptyStateContent}>
                  <Text variant="bodyMedium" style={styles.emptyStateText}>
                    No contracts waiting on your approval.
                  </Text>
                </Card.Content>
              </Card>
            ) : (
              <View style={styles.list}>
                {contracts
                  .filter((contract) => contract.status === "submitted")
                  .map((contract) => (
                    <Card key={contract.id} mode="outlined" style={styles.card}>
                      <Card.Content style={styles.cardContent}>
                        <View style={styles.cardHeader}>
                          <View style={{ flex: 1, gap: 4 }}>
                            <Text variant="titleMedium" style={styles.cardTitle} numberOfLines={1}>
                              {contract.title}
                            </Text>
                            <Text variant="bodySmall" style={styles.metaText}>
                              Freelancer: {contract.freelancer_name}
                            </Text>
                          </View>
                          <View style={styles.statusPill}>
                            <Text style={styles.statusText}>
                              {formatContractStatus(contract.status)}
                            </Text>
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
                        </Text>

                        <View style={styles.actionsRow}>
                          <Button
                            mode="outlined"
                            onPress={() => void updateContractStatus(contract.id, "active")}
                          >
                            Needs changes
                          </Button>
                          <Button
                            mode="contained"
                            onPress={() => void handleApproveCompletion(contract)}
                          >
                            Approve completion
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
              Completed contracts
            </Text>
            {contracts.filter((contract) => contract.status === "completed").length === 0 ? (
              <Card mode="outlined" style={styles.emptyState}>
                <Card.Content style={styles.emptyStateContent}>
                  <Text variant="bodyMedium" style={styles.emptyStateText}>
                    No completed contracts yet.
                  </Text>
                </Card.Content>
              </Card>
            ) : (
              <View style={styles.list}>
                {contracts
                  .filter((contract) => contract.status === "completed")
                  .map((contract) => (
                    <Card key={contract.id} mode="outlined" style={styles.card}>
                      <Card.Content style={styles.cardContent}>
                        <View style={styles.cardHeader}>
                          <View style={{ flex: 1, gap: 4 }}>
                            <Text variant="titleMedium" style={styles.cardTitle} numberOfLines={1}>
                              {contract.title}
                            </Text>
                            <Text variant="bodySmall" style={styles.metaText}>
                              Freelancer: {contract.freelancer_name}
                            </Text>
                          </View>
                          <View style={styles.statusPill}>
                            <Text style={styles.statusText}>
                              {formatContractStatus(contract.status)}
                            </Text>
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
                        </Text>

                        {!reviewedContractIds.has(contract.id) ? (
                          <View style={styles.actionsRow}>
                            <Button mode="outlined" onPress={() => openReviewDialog(contract)}>
                              Leave review
                            </Button>
                          </View>
                        ) : (
                          <View style={styles.statusPill}>
                            <Text style={styles.statusText}>Review submitted</Text>
                          </View>
                        )}
                      </Card.Content>
                    </Card>
                  ))}
              </View>
            )}
          </View>

          <View style={styles.section}>
            <Text variant="titleLarge" style={styles.sectionTitle}>
              Requests
            </Text>
            {items.length === 0 ? (
              <Card mode="outlined" style={styles.emptyState}>
                <Card.Content style={styles.emptyStateContent}>
                  <Text variant="bodyMedium" style={styles.emptyStateText}>
                    You haven't sent any requests yet.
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
                            To: {item.freelancer_name}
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

                      {item.status === "pending" && (
                        <View style={styles.actionsRow}>
                          <Button mode="text" onPress={() => void cancelRequest(item.id)}>
                            Cancel request
                          </Button>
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

      <Portal>
        <Dialog
          visible={reviewDialogVisible}
          onDismiss={() => setReviewDialogVisible(false)}
          style={styles.dialog}
        >
          <Dialog.Title>Leave a testimonial</Dialog.Title>
          <Dialog.Content style={styles.dialogContent}>
            <Text variant="bodyMedium">
              Rate your experience with {reviewTarget?.freelancer_name ?? "this freelancer"}.
            </Text>

            <View style={styles.ratingRow}>
              {Array.from({ length: 5 }, (_, index) => {
                const value = index + 1;
                return (
                  <IconButton
                    key={value}
                    icon={value <= rating ? "star" : "star-outline"}
                    iconColor={theme.colors.primary}
                    onPress={() => setRating(value)}
                  />
                );
              })}
            </View>

            <TextInput
              label="Your comment"
              mode="outlined"
              value={comment}
              onChangeText={setComment}
              multiline
              numberOfLines={4}
            />

            <TextInput
              label="Your title (optional)"
              mode="outlined"
              value={clientTitle}
              onChangeText={setClientTitle}
            />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setReviewDialogVisible(false)}>Skip</Button>
            <Button
              mode="contained"
              onPress={() => void handleSubmitReview()}
              disabled={!comment.trim() || savingReview}
              loading={savingReview}
            >
              Submit review
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </>
  );
}
