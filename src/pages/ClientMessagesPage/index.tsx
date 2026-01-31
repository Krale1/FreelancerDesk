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
import { makeClientMessagesPageStyles } from "./styles";
import { useClientMessagesLogic } from "./logic";

export default function ClientMessagesPage() {
  const theme = useTheme();
  const styles = React.useMemo(() => makeClientMessagesPageStyles(theme), [theme]);
  const { user } = useAuth();
  const clientId = user?.id ?? "";
  const isClient = user?.role === "client";

  const { items, isLoading, error, reload } = useClientMessagesLogic(clientId);

  const formatTime = React.useCallback((raw: string) => {
    const date = new Date(raw);
    if (Number.isNaN(date.getTime())) return "";
    return date.toLocaleDateString();
  }, []);

  if (!isClient) {
    return (
      <View style={styles.loadingContainer}>
        <Text variant="bodyMedium">Only clients can view messages.</Text>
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
          <Appbar.Content title="My messages" titleStyle={styles.appbarTitle} />
        </Appbar.Header>
        <View style={styles.appbarBorder} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Text variant="headlineMedium" style={styles.title}>
              Messages
            </Text>
            <Text variant="bodyMedium" style={styles.subtitle}>
              Recent messages you sent to freelancers.
            </Text>
          </View>

          {items.length === 0 ? (
            <Card mode="outlined" style={styles.emptyState}>
              <Card.Content style={styles.emptyStateContent}>
                <Text variant="bodyMedium" style={styles.emptyStateText}>
                  You haven't sent any messages yet.
                </Text>
              </Card.Content>
            </Card>
          ) : (
            <View style={styles.list}>
              {items.map((item) => (
                <View key={item.id} style={styles.bubbleRow}>
                  <View style={styles.bubble}>
                    <View style={styles.bubbleMeta}>
                      <Text style={styles.bubbleName}>To {item.freelancer_name}</Text>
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
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}
