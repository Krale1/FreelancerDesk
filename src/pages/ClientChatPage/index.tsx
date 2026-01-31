import React from "react";
import { FlatList, KeyboardAvoidingView, Platform, StyleSheet, View } from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import {
  ActivityIndicator,
  Appbar,
  Button,
  Card,
  Text,
  IconButton,
  TextInput,
  useTheme,
} from "react-native-paper";

import { useAuth } from "../../context/AuthContext";
import type { ClientMessagesStackParamList } from "../../navigation/ClientMessagesNavigator";
import { makeClientChatPageStyles } from "./styles";
import { useClientChatLogic, type ClientMessageRow } from "./logic";

function formatTime(raw: string): string {
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString();
}

type ClientChatRowProps = {
  item: ClientMessageRow;
  outgoing: boolean;
  styles: ReturnType<typeof makeClientChatPageStyles>;
};

const ClientChatRow = React.memo(
  ({ item, outgoing, styles }: ClientChatRowProps) => {
    return (
      <View style={outgoing ? styles.rowOutgoing : styles.rowIncoming}>
        <View style={outgoing ? styles.bubbleOutgoing : styles.bubbleIncoming}>
          <View style={styles.bubbleMeta}>
            <Text style={outgoing ? styles.bubbleTime : styles.bubbleTimeIncoming}>
              {formatTime(item.created_at)}
            </Text>
          </View>
          {!!item.subject && (
            <Text variant="titleSmall" style={styles.bubbleTitle}>
              {item.subject}
            </Text>
          )}
          <Text
            variant="bodyMedium"
            style={outgoing ? styles.bubbleText : styles.bubbleTextIncoming}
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
    prev.outgoing === next.outgoing
);

const listTuning = StyleSheet.create({
  emptyOuter: { flex: 1 },
});

export default function ClientChatPage() {
  const theme = useTheme();
  const styles = React.useMemo(() => makeClientChatPageStyles(theme), [theme]);
  const navigation = useNavigation<NativeStackNavigationProp<ClientMessagesStackParamList>>();
  const route = useRoute();
  const params = (route.params as ClientMessagesStackParamList["ClientChat"]) ?? {
    freelancerId: "",
    freelancerName: "Freelancer",
  };
  const { user } = useAuth();
  const clientId = user?.id ?? "";
  const isClient = user?.role === "client";

  const { items, isLoading, error, reload, sendMessage } = useClientChatLogic(
    clientId,
    params.freelancerId
  );

  const [text, setText] = React.useState("");
  const listRef = React.useRef<FlatList>(null);

  const sorted = React.useMemo(() => {
    return [...items].sort((a, b) => a.created_at.localeCompare(b.created_at));
  }, [items]);

  const renderItem = React.useCallback(
    ({ item }: { item: ClientMessageRow }) => {
      const outgoing = item.sender_role === "client";
      return <ClientChatRow item={item} outgoing={outgoing} styles={styles} />;
    },
    [styles]
  );

  React.useEffect(() => {
    // Scroll to end when messages update
    requestAnimationFrame(() => listRef.current?.scrollToEnd({ animated: true }));
  }, [sorted.length]);

  const handleSend = React.useCallback(async () => {
    const value = text.trim();
    if (!value) return;
    setText("");
    await sendMessage(value);
  }, [sendMessage, text]);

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
          <Appbar.BackAction
            onPress={() => navigation.goBack()}
            color="#fff"
            accessibilityLabel="Go back"
            accessibilityHint="Returns to the previous screen."
          />
          <Appbar.Content title={params.freelancerName} titleStyle={styles.appbarTitle} />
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
            <View style={styles.list}>
              <Card mode="outlined" style={styles.emptyState}>
                <Card.Content style={styles.emptyStateContent}>
                  <Text variant="bodyMedium" style={styles.emptyStateText}>
                    No messages yet. Say hello!
                  </Text>
                </Card.Content>
              </Card>
            </View>
          </View>
        ) : (
          <FlatList
            ref={listRef}
            style={styles.list}
            data={sorted}
            keyExtractor={(i) => i.id}
            contentContainerStyle={styles.listContent}
            renderItem={renderItem}
            keyboardShouldPersistTaps="handled"
            removeClippedSubviews={Platform.OS !== "web"}
            initialNumToRender={20}
            maxToRenderPerBatch={24}
            updateCellsBatchingPeriod={50}
            windowSize={12}
          />
        )}

        <View style={styles.composerWrap}>
          <View style={styles.composerRow}>
            <TextInput
              mode="outlined"
              placeholder="Message…"
              value={text}
              onChangeText={setText}
              style={styles.composerInput}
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
              style={styles.sendButton}
              disabled={!text.trim()}
              accessibilityLabel="Send message"
              accessibilityHint="Sends your message."
            />
          </View>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}
