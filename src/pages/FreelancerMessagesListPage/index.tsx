import React from "react";
import { ScrollView, View } from "react-native";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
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
import type { FreelancerMessagesStackParamList } from "../../navigation/FreelancerMessagesNavigator";
import { useNotificationCounts } from "../../notifications";
import { makeFreelancerMessagesListPageStyles } from "./styles";
import { useFreelancerMessagesListLogic } from "./logic";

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

export default function FreelancerMessagesListPage() {
  const theme = useTheme();
  const styles = React.useMemo(() => makeFreelancerMessagesListPageStyles(theme), [theme]);
  const navigation = useNavigation<NativeStackNavigationProp<FreelancerMessagesStackParamList>>();
  const { user } = useAuth();
  const freelancerId = user?.id ?? "";
  const { markRead } = useNotificationCounts(freelancerId);

  const { conversations, isLoading, error, reload } =
    useFreelancerMessagesListLogic(freelancerId);

  useFocusEffect(
    React.useCallback(() => {
      void markRead("messages");
    }, [markRead])
  );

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
              Conversations
            </Text>
            <Text variant="bodyMedium" style={styles.subtitle}>
              Chats with clients who contacted you.
            </Text>
          </View>

          {conversations.length === 0 ? (
            <Card mode="outlined" style={styles.emptyState}>
              <Card.Content style={styles.emptyStateContent}>
                <Text variant="bodyMedium" style={styles.emptyStateText}>
                  You don't have any conversations yet.
                </Text>
              </Card.Content>
            </Card>
          ) : (
            <View style={styles.list}>
              {conversations.map((item) => (
                <Card
                  key={item.client_id}
                  mode="outlined"
                  style={styles.convoCard}
                  onPress={() =>
                    navigation.navigate("FreelancerChat", {
                      clientId: item.client_id,
                      clientName: item.client_name,
                    })
                  }
                >
                  <Card.Content style={styles.convoContent}>
                    <View style={styles.convoRow}>
                      {item.client_avatar_url ? (
                        <Avatar.Image
                          size={44}
                          source={{ uri: item.client_avatar_url }}
                          style={styles.avatar}
                        />
                      ) : (
                        <Avatar.Text
                          size={44}
                          label={initials(item.client_name)}
                          style={styles.avatar}
                          labelStyle={styles.avatarLabel}
                        />
                      )}
                      <View style={styles.convoMeta}>
                        <Text variant="titleMedium" style={styles.convoName}>
                          {item.client_name}
                        </Text>
                        <Text variant="bodySmall" style={styles.convoPreview} numberOfLines={1}>
                          {item.last_message}
                        </Text>
                      </View>
                      <Text style={styles.convoTime}>{formatTime(item.last_created_at)}</Text>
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
