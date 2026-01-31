import React from "react";
import { ScrollView, View } from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { BottomTabNavigationProp } from "@react-navigation/bottom-tabs";
import {
  ActivityIndicator,
  Appbar,
  Button,
  Card,
  HelperText,
  Snackbar,
  Text,
  TextInput,
  useTheme,
} from "react-native-paper";

import { useAuth } from "../../context/AuthContext";
import type { BrowseStackParamList } from "../../navigation/BrowseNavigator";
import type { ClientTabParamList } from "../../navigation/ClientNavigator";
import { makeSubmitMessagePageStyles } from "./styles";
import { useSubmitMessageLogic } from "./logic";

export default function SubmitMessagePage() {
  const theme = useTheme();
  const styles = React.useMemo(() => makeSubmitMessagePageStyles(theme), [theme]);
  const navigation = useNavigation<NativeStackNavigationProp<BrowseStackParamList>>();
  const route = useRoute();
  const params = (route.params as BrowseStackParamList["SubmitMessage"]) ?? {
    freelancerId: "",
  };

  const { user } = useAuth();
  const clientId = user?.id ?? "";
  const isClient = user?.role === "client";
  const freelancerId = params.freelancerId ?? "";

  const {
    profile,
    isLoadingProfile,
    errorProfile,
    values,
    errors,
    isSubmitting,
    setField,
    submit,
  } = useSubmitMessageLogic(clientId, freelancerId);

  const [snack, setSnack] = React.useState<string | null>(null);

  const handleSubmit = React.useCallback(async () => {
    try {
      await submit();
      setSnack("Message sent.");
      navigation
        .getParent<BottomTabNavigationProp<ClientTabParamList>>()
        ?.navigate("Messages", {
          screen: "ClientMessagesList",
          params: {
            openChat: {
              freelancerId,
              freelancerName: profile?.display_name ?? "Freelancer",
            },
          },
        });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to send message.";
      setSnack(message);
    }
  }, [submit, navigation, freelancerId, profile]);

  if (!isClient) {
    return (
      <View style={styles.loadingContainer}>
        <Text variant="bodyMedium">Only clients can send messages.</Text>
      </View>
    );
  }

  if (isLoadingProfile) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator />
        <Text variant="bodyMedium" style={{ opacity: 0.7 }}>
          Loading freelancer...
        </Text>
      </View>
    );
  }

  if (errorProfile || !profile) {
    return (
      <View style={styles.errorContainer}>
        <Text variant="headlineSmall" style={styles.errorText}>
          {errorProfile ?? "Freelancer profile not found."}
        </Text>
        <Button mode="outlined" onPress={() => navigation.goBack()} style={styles.retryButton}>
          Go back
        </Button>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <View style={styles.appbarWrap}>
        <Appbar.Header style={styles.appbar} elevated={false}>
          <Appbar.BackAction onPress={() => navigation.goBack()} color="#fff" />
          <Appbar.Content title="Contact freelancer" titleStyle={styles.appbarTitle} />
        </Appbar.Header>
        <View style={styles.appbarBorder} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Text variant="headlineMedium" style={styles.title}>
              Send a message
            </Text>
            <Text variant="bodyMedium" style={styles.subtitle}>
              Send a message to {profile.display_name}.
            </Text>
          </View>

          <Card mode="outlined" style={styles.card}>
            <Card.Content style={styles.cardContent}>
              <TextInput
                label="Subject"
                mode="outlined"
                value={values.subject}
                onChangeText={(value) => setField("subject", value)}
                style={styles.field}
                error={Boolean(errors.subject)}
              />
              <HelperText type="error" visible={Boolean(errors.subject)} style={styles.helper}>
                {errors.subject ?? " "}
              </HelperText>

              <TextInput
                label="Message"
                mode="outlined"
                value={values.body}
                onChangeText={(value) => setField("body", value)}
                style={styles.field}
                multiline
                numberOfLines={4}
                error={Boolean(errors.body)}
              />
              <HelperText type="error" visible={Boolean(errors.body)} style={styles.helper}>
                {errors.body ?? " "}
              </HelperText>

              <Button
                mode="contained"
                onPress={() => void handleSubmit()}
                style={styles.saveButton}
                contentStyle={styles.saveButtonContent}
                loading={isSubmitting}
                disabled={isSubmitting}
              >
                Send message
              </Button>
            </Card.Content>
          </Card>
        </View>
      </ScrollView>

      <Snackbar visible={Boolean(snack)} onDismiss={() => setSnack(null)} duration={2500}>
        {snack}
      </Snackbar>
    </View>
  );
}
