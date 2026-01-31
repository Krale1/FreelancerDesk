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
import { makeFreelancerInvoicesPageStyles } from "./styles";
import { useFreelancerInvoicesLogic, type FreelancerInvoiceRow } from "./logic";

function formatStatus(status: string) {
  return status.replace(/_/g, " ");
}

function formatAmount(amount: number, currency: string) {
  if (!Number.isFinite(amount) || amount <= 0) return "";
  return `${currency} ${amount.toFixed(2)}`;
}

export default function FreelancerInvoicesPage() {
  const theme = useTheme();
  const styles = React.useMemo(() => makeFreelancerInvoicesPageStyles(theme), [theme]);
  const { user } = useAuth();
  const freelancerId = user?.id ?? "";

  const { invoices, isLoading, error, reload } = useFreelancerInvoicesLogic(freelancerId);

  if (!freelancerId) {
    return (
      <View style={styles.loadingContainer}>
        <Text variant="bodyMedium">Please log in to view invoices.</Text>
      </View>
    );
  }

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator />
        <Text variant="bodyMedium" style={{ opacity: 0.7 }}>
          Loading invoices...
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
          <Appbar.Content title="Invoices" titleStyle={styles.appbarTitle} />
        </Appbar.Header>
        <View style={styles.appbarBorder} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Text variant="headlineMedium" style={styles.title}>
              Invoices
            </Text>
            <Text variant="bodyMedium" style={styles.subtitle}>
              Invoices are generated automatically when contracts start.
            </Text>
          </View>

          {invoices.length === 0 ? (
            <Card mode="outlined" style={styles.emptyState}>
              <Card.Content style={styles.emptyStateContent}>
                <Text variant="bodyMedium" style={styles.emptyStateText}>
                  You don't have any invoices yet.
                </Text>
              </Card.Content>
            </Card>
          ) : (
            <View style={styles.list}>
              {invoices.map((invoice: FreelancerInvoiceRow) => (
                <Card key={invoice.id} mode="outlined" style={styles.card}>
                  <Card.Content style={styles.cardContent}>
                    <View style={styles.cardHeader}>
                      <View style={{ flex: 1, gap: 4 }}>
                        <Text variant="titleMedium" style={styles.cardTitle} numberOfLines={1}>
                          {invoice.contract_title}
                        </Text>
                        <Text variant="bodySmall" style={styles.metaText}>
                          Client: {invoice.client_name}
                        </Text>
                      </View>
                      <View style={styles.statusPill}>
                        <Text style={styles.statusText}>{formatStatus(invoice.status)}</Text>
                      </View>
                    </View>

                    {invoice.notes ? (
                      <Text variant="bodyMedium" style={styles.metaText} numberOfLines={2}>
                        {invoice.notes}
                      </Text>
                    ) : null}

                    <Text variant="bodySmall" style={styles.metaText}>
                      {formatAmount(invoice.amount, invoice.currency)}
                      {invoice.due_date ? ` | Due: ${invoice.due_date}` : ""}
                      {invoice.paid_at ? ` | Paid: ${invoice.paid_at.slice(0, 10)}` : ""}
                    </Text>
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
