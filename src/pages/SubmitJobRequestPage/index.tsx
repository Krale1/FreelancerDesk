import React from "react";
import { Animated, Platform, ScrollView, View } from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { BottomTabNavigationProp } from "@react-navigation/bottom-tabs";
import {
  ActivityIndicator,
  Appbar,
  Button,
  Card,
  HelperText,
  Icon,
  Text,
  TextInput,
  useTheme,
} from "react-native-paper";
import DateTimePicker, { DateTimePickerAndroid } from "@react-native-community/datetimepicker";

import { useAuth } from "../../context/AuthContext";
import type { BrowseStackParamList } from "../../navigation/BrowseNavigator";
import type { ClientTabParamList } from "../../navigation/ClientNavigator";
import { makeSubmitJobRequestPageStyles } from "./styles";
import { useSubmitJobRequestLogic } from "./logic";

export default function SubmitJobRequestPage() {
  const theme = useTheme();
  const styles = React.useMemo(() => makeSubmitJobRequestPageStyles(theme), [theme]);
  const navigation = useNavigation<NativeStackNavigationProp<BrowseStackParamList>>();
  const route = useRoute();
  const params = (route.params as BrowseStackParamList["SubmitJobRequest"]) ?? {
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
  } = useSubmitJobRequestLogic(clientId, freelancerId);

  const [showDatePicker, setShowDatePicker] = React.useState(false);
  const submitTimeoutRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const successAnim = React.useRef(new Animated.Value(0)).current;

  const handleSubmit = React.useCallback(async () => {
    try {
      await submit();

      // Small "advanced UI" touch: animate a success banner before navigating away.
      successAnim.stopAnimation();
      successAnim.setValue(0);
      Animated.timing(successAnim, {
        toValue: 1,
        duration: 180,
        useNativeDriver: true,
      }).start();

      if (submitTimeoutRef.current) {
        clearTimeout(submitTimeoutRef.current);
      }
      submitTimeoutRef.current = setTimeout(() => {
        navigation
          .getParent<BottomTabNavigationProp<ClientTabParamList>>()
          ?.navigate("Requests");
      }, 600);
    } catch {
      // Keep the form in place if submission fails.
    }
  }, [submit, navigation, successAnim]);

  const deadlineDate = React.useMemo(() => {
    if (!values.deadline) return new Date();
    return new Date(`${values.deadline}T00:00:00`);
  }, [values.deadline]);

  const deadlineLabel = React.useMemo(() => {
    if (!values.deadline) return "";
    return deadlineDate.toLocaleDateString();
  }, [deadlineDate, values.deadline]);

  const handleDateChange = React.useCallback(
    (event: { type?: string }, selected?: Date) => {
      if (Platform.OS !== "ios") {
        setShowDatePicker(false);
      }
      if (event?.type === "dismissed" || !selected) return;
      const nextValue = selected.toISOString().slice(0, 10);
      setField("deadline", nextValue);
    },
    [setField]
  );

  const openDatePicker = React.useCallback(() => {
    if (Platform.OS === "android") {
      DateTimePickerAndroid.open({
        value: deadlineDate,
        mode: "date",
        onChange: handleDateChange,
      });
      return;
    }
    setShowDatePicker(true);
  }, [deadlineDate, handleDateChange]);

  React.useEffect(() => {
    return () => {
      if (submitTimeoutRef.current) {
        clearTimeout(submitTimeoutRef.current);
      }
    };
  }, []);

  if (!isClient) {
    return (
      <View style={styles.loadingContainer}>
        <Text variant="bodyMedium">Only clients can send requests.</Text>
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
          <Appbar.Content
            title="Request contract"
            titleStyle={styles.appbarTitle}
          />
        </Appbar.Header>
        <View style={styles.appbarBorder} />
      </View>

      <Animated.View
        pointerEvents="none"
        style={[
          styles.successBanner,
          {
            opacity: successAnim,
            transform: [
              {
                translateY: successAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [-16, 0],
                }),
              },
              {
                scale: successAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.98, 1],
                }),
              },
            ],
          },
        ]}
      >
        <View style={styles.successBannerInner}>
          <Icon source="check-circle" size={18} color="#fff" />
          <Text variant="labelLarge" style={styles.successBannerText}>
            Request sent
          </Text>
        </View>
      </Animated.View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Text variant="headlineMedium" style={styles.title}>
              Start a contract
            </Text>
            <Text variant="bodyMedium" style={styles.subtitle}>
              Tell {profile.display_name} about your project.
            </Text>
          </View>

          <Card mode="outlined" style={styles.card}>
            <Card.Content style={styles.cardContent}>
              <TextInput
                label="Project title"
                mode="outlined"
                value={values.title}
                onChangeText={(value) => setField("title", value)}
                style={styles.field}
                error={Boolean(errors.title)}
              />
              <HelperText type="error" visible={Boolean(errors.title)} style={styles.helper}>
                {errors.title ?? " "}
              </HelperText>

              <TextInput
                label="Project description"
                mode="outlined"
                value={values.description}
                onChangeText={(value) => setField("description", value)}
                style={styles.field}
                multiline
                numberOfLines={4}
                error={Boolean(errors.description)}
              />
              <HelperText type="error" visible={Boolean(errors.description)} style={styles.helper}>
                {errors.description ?? " "}
              </HelperText>

              <TextInput
                label="Project amount (USD)"
                mode="outlined"
                value={values.amount}
                onChangeText={(value) => setField("amount", value)}
                style={styles.field}
                keyboardType="numeric"
                error={Boolean(errors.amount)}
              />
              <HelperText type="error" visible={Boolean(errors.amount)} style={styles.helper}>
                {errors.amount ?? " "}
              </HelperText>

              {Platform.OS === "web" ? (
                <TextInput
                  label="Deadline (optional)"
                  mode="outlined"
                  value={values.deadline}
                  onChangeText={(value) => setField("deadline", value)}
                  style={styles.field}
                />
              ) : (
                <>
                  <TextInput
                    label="Deadline (optional)"
                    mode="outlined"
                    value={deadlineLabel}
                    editable={false}
                    style={styles.field}
                  />
                  <View style={{ flexDirection: "row", gap: 12 }}>
                    <Button
                      mode="outlined"
                      onPress={openDatePicker}
                      accessibilityLabel="Choose deadline date"
                      accessibilityHint="Opens the date picker to select an optional deadline."
                    >
                      Choose date
                    </Button>
                    {values.deadline ? (
                      <Button
                        mode="text"
                        onPress={() => setField("deadline", "")}
                        accessibilityLabel="Clear deadline"
                        accessibilityHint="Clears the selected deadline date."
                      >
                        Clear
                      </Button>
                    ) : null}
                  </View>

                  {showDatePicker ? (
                    <DateTimePicker
                      value={deadlineDate}
                      mode="date"
                      display={Platform.OS === "ios" ? "inline" : "default"}
                      onChange={handleDateChange}
                    />
                  ) : null}
                </>
              )}

              <Button
                mode="contained"
                onPress={() => void handleSubmit()}
                style={styles.saveButton}
                contentStyle={styles.saveButtonContent}
                loading={isSubmitting}
                disabled={isSubmitting}
                accessibilityLabel="Submit job request"
                accessibilityHint="Sends your job request to this freelancer."
              >
                Submit request
              </Button>
            </Card.Content>
          </Card>
        </View>
      </ScrollView>

    </View>
  );
}
