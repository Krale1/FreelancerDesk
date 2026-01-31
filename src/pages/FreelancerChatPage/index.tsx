import React from "react";
import { FlatList, KeyboardAvoidingView, Platform, StyleSheet, View } from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import {
  ActivityIndicator,
  Appbar,
  Avatar,
  Button,
  Card,
  Text,
  IconButton,
  TextInput,
  useTheme,
} from "react-native-paper";

import { useAuth } from "../../context/AuthContext";
import type { FreelancerMessagesStackParamList } from "../../navigation/FreelancerMessagesNavigator";
import { makeFreelancerChatPageStyles } from "./styles";
import { useFreelancerChatLogic, type FreelancerMessageRow } from "./logic";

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

const listTuning = StyleSheet.create({
  list: { flex: 1, paddingHorizontal: 16, paddingTop: 12 },
  listContent: { paddingBottom: 12, gap: 10 },
  emptyOuter: { flex: 1 },
  emptyPad: { padding: 16 },
  row: { flexDirection: "row", gap: 10, alignItems: "flex-end" },
});

type FreelancerChatRowProps = {
  item: FreelancerMessageRow;
  outgoing: boolean;
  clientName: string;
  avatarUrl: string | null;
  styles: ReturnType<typeof makeFreelancerChatPageStyles>;
  bubbleOutgoingStyle: object;
  bubbleIncomingStyle: object;
  bubbleTimeOutgoingStyle: object;
  bubbleTimeIncomingStyle: object;
  bubbleTitleOutgoingStyle: object;
  bubbleTitleIncomingStyle: object;
  bubbleTextOutgoingStyle: object;
  bubbleTextIncomingStyle: object;
};

const FreelancerChatRow = React.memo(
  ({
    item,
    outgoing,
    clientName,
    avatarUrl,
    styles,
    bubbleOutgoingStyle,
    bubbleIncomingStyle,
    bubbleTimeOutgoingStyle,
    bubbleTimeIncomingStyle,
    bubbleTitleOutgoingStyle,
    bubbleTitleIncomingStyle,
    bubbleTextOutgoingStyle,
    bubbleTextIncomingStyle,
  }: FreelancerChatRowProps) => {
    return (
      <View style={[listTuning.row, { justifyContent: outgoing ? "flex-end" : "flex-start" }]}>
        {!outgoing &&
          (avatarUrl ? (
            <Avatar.Image size={28} source={{ uri: avatarUrl }} style={styles.avatar} />
          ) : (
            <Avatar.Text
              size={28}
              label={initials(clientName)}
              style={styles.avatar}
              labelStyle={styles.avatarLabel}
            />
          ))}

        <View style={[styles.bubble, outgoing ? bubbleOutgoingStyle : bubbleIncomingStyle]}>
          <View style={styles.bubbleMeta}>
            <Text style={[styles.bubbleTime, outgoing ? bubbleTimeOutgoingStyle : bubbleTimeIncomingStyle]}>
              {formatTime(item.created_at)}
            </Text>
          </View>

          {!!item.subject && (
            <Text
              variant="titleSmall"
              style={[styles.bubbleTitle, outgoing ? bubbleTitleOutgoingStyle : bubbleTitleIncomingStyle]}
            >
              {item.subject}
            </Text>
          )}

          <Text
            variant="bodyMedium"
            style={[styles.bubbleText, outgoing ? bubbleTextOutgoingStyle : bubbleTextIncomingStyle]}
          >
            {item.body}
          </Text>
        </View>
      </View>
    );
  },
  (prev, next) =>
    prev.item.id === next.item.id &&
    prev.item.body === next.item.body &&
    prev.item.created_at === next.item.created_at &&
    prev.item.sender_role === next.item.sender_role &&
    prev.outgoing === next.outgoing &&
    prev.avatarUrl === next.avatarUrl &&
    prev.clientName === next.clientName
);

export default function FreelancerChatPage() {
  const theme = useTheme();
  const styles = React.useMemo(() => makeFreelancerChatPageStyles(theme), [theme]);
  const navigation = useNavigation<NativeStackNavigationProp<FreelancerMessagesStackParamList>>();
  const route = useRoute();
  const params = (route.params as FreelancerMessagesStackParamList["FreelancerChat"]) ?? {
    clientId: "",
    clientName: "Client",
  };
  const { user } = useAuth();
  const freelancerId = user?.id ?? "";

  const { items, isLoading, error, reload, sendMessage } = useFreelancerChatLogic(
    freelancerId,
    params.clientId
  );
  const avatarUrl = items[0]?.client_avatar_url ?? null;
  const [text, setText] = React.useState("");
  const listRef = React.useRef<FlatList>(null);

  const bubbleOutgoingStyle = React.useMemo(() => {
    return { backgroundColor: theme.colors.primary };
  }, [theme.colors.primary]);

  const bubbleIncomingStyle = React.useMemo(() => {
    return {
      backgroundColor: theme.colors.surfaceVariant,
      borderWidth: 1,
      borderColor: theme.colors.outlineVariant,
    };
  }, [theme.colors.surfaceVariant, theme.colors.outlineVariant]);

  const bubbleTimeOutgoingStyle = React.useMemo(() => ({ color: theme.colors.onPrimary }), [theme.colors.onPrimary]);
  const bubbleTimeIncomingStyle = React.useMemo(
    () => ({ color: theme.colors.onSurfaceVariant }),
    [theme.colors.onSurfaceVariant]
  );
  const bubbleTitleOutgoingStyle = React.useMemo(() => ({ color: theme.colors.onPrimary }), [theme.colors.onPrimary]);
  const bubbleTitleIncomingStyle = React.useMemo(() => ({ color: theme.colors.onSurface }), [theme.colors.onSurface]);
  const bubbleTextOutgoingStyle = React.useMemo(() => ({ color: theme.colors.onPrimary }), [theme.colors.onPrimary]);
  const bubbleTextIncomingStyle = React.useMemo(() => ({ color: theme.colors.onSurface }), [theme.colors.onSurface]);

  const composerStyle = React.useMemo(() => {
    return {
      padding: 12,
      paddingTop: 10,
      borderTopWidth: 1,
      borderTopColor: theme.colors.outlineVariant,
      backgroundColor: theme.colors.background,
    } as const;
  }, [theme.colors.outlineVariant, theme.colors.background]);

  const composerInputStyle = React.useMemo(() => {
    return { flex: 1, backgroundColor: theme.colors.surfaceVariant } as const;
  }, [theme.colors.surfaceVariant]);

  const sorted = React.useMemo(() => {
    return [...items].sort((a, b) => a.created_at.localeCompare(b.created_at));
  }, [items]);

  const renderItem = React.useCallback(
    ({ item }: { item: FreelancerMessageRow }) => {
      const outgoing = item.sender_role === "freelancer";
      return (
        <FreelancerChatRow
          item={item}
          outgoing={outgoing}
          clientName={params.clientName}
          avatarUrl={avatarUrl}
          styles={styles}
          bubbleOutgoingStyle={bubbleOutgoingStyle}
          bubbleIncomingStyle={bubbleIncomingStyle}
          bubbleTimeOutgoingStyle={bubbleTimeOutgoingStyle}
          bubbleTimeIncomingStyle={bubbleTimeIncomingStyle}
          bubbleTitleOutgoingStyle={bubbleTitleOutgoingStyle}
          bubbleTitleIncomingStyle={bubbleTitleIncomingStyle}
          bubbleTextOutgoingStyle={bubbleTextOutgoingStyle}
          bubbleTextIncomingStyle={bubbleTextIncomingStyle}
        />
      );
    },
    [
      avatarUrl,
      bubbleIncomingStyle,
      bubbleOutgoingStyle,
      bubbleTextIncomingStyle,
      bubbleTextOutgoingStyle,
      bubbleTimeIncomingStyle,
      bubbleTimeOutgoingStyle,
      bubbleTitleIncomingStyle,
      bubbleTitleOutgoingStyle,
      params.clientName,
      styles,
    ]
  );

  React.useEffect(() => {
    requestAnimationFrame(() => listRef.current?.scrollToEnd({ animated: true }));
  }, [sorted.length]);

  const handleSend = React.useCallback(async () => {
    const value = text.trim();
    if (!value) return;
    setText("");
    await sendMessage(value);
  }, [sendMessage, text]);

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
          <Appbar.BackAction
            onPress={() => navigation.goBack()}
            color="#fff"
            accessibilityLabel="Go back"
            accessibilityHint="Returns to the previous screen."
          />
          <Appbar.Content title={params.clientName} titleStyle={styles.appbarTitle} />
        </Appbar.Header>
        <View style={styles.appbarBorder} />
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={Platform.OS === "ios" ? 70 : 0}
      >
        {sorted.length === 0 ? (
          <View style={listTuning.emptyOuter}>
            <View style={listTuning.emptyPad}>
              <Card mode="outlined" style={styles.emptyState}>
                <Card.Content style={styles.emptyStateContent}>
                  <Text variant="bodyMedium" style={styles.emptyStateText}>
                    No messages yet. Start the conversation.
                  </Text>
                </Card.Content>
              </Card>
            </View>
          </View>
        ) : (
          <FlatList
            ref={listRef}
            style={listTuning.list}
            data={sorted}
            keyExtractor={(i) => i.id}
            contentContainerStyle={listTuning.listContent}
            renderItem={renderItem}
            keyboardShouldPersistTaps="handled"
            removeClippedSubviews={Platform.OS !== "web"}
            initialNumToRender={20}
            maxToRenderPerBatch={24}
            updateCellsBatchingPeriod={50}
            windowSize={12}
          />
        )}

        <View
          style={composerStyle}
        >
          <View style={{ flexDirection: "row", alignItems: "flex-end", gap: 10 }}>
            <TextInput
              mode="outlined"
              placeholder="Message…"
              value={text}
              onChangeText={setText}
              style={composerInputStyle}
              multiline
              textAlignVertical="center"
              contentStyle={{ paddingTop: 10, paddingBottom: 10 }}
              accessibilityLabel="Message input"
              accessibilityHint="Type a message to send."
            />
            <IconButton
              icon="send"
              mode="contained"
              onPress={() => void handleSend()}
              disabled={!text.trim()}
              style={{ marginBottom: 2 }}
              accessibilityLabel="Send message"
              accessibilityHint="Sends your message."
            />
          </View>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}
