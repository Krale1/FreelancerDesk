import React from "react";
import { useNavigation } from "@react-navigation/native";
import type { BottomTabNavigationProp } from "@react-navigation/bottom-tabs";
import { ScrollView, View } from "react-native";
import { Appbar, Card, Text, useTheme, Icon, Button } from "react-native-paper";
import { useAuth } from "../../context/AuthContext";
import { useFreelancerDashboardLogic } from "./logic";
import type { FreelancerTabParamList } from "../../navigation/FreelancerNavigator";
import { makeFreelancerDashboardPageStyles } from "./styles";

export default function FreelancerDashboardPage() {
  const theme = useTheme();
  const styles = React.useMemo(() => makeFreelancerDashboardPageStyles(theme), [theme]);
  const { user, logout } = useAuth();
  const navigation = useNavigation<BottomTabNavigationProp<FreelancerTabParamList>>();
  const {
    activeContracts,
    pendingInvoices,
    completedProjects,
    testimonials,
    isLoading: isLoadingStats,
    error: errorStats,
  } = useFreelancerDashboardLogic(user?.id ?? "");

  const stats = React.useMemo(
    () => ({
      totalClients: 0,
      activeContracts,
      pendingInvoices,
      completedProjects,
    }),
    [activeContracts, completedProjects, pendingInvoices]
  );

  return (
    <View style={styles.screen}>
      {/* Header */}
      <View style={styles.appbar}>
        <Appbar.Header style={styles.appbarInner} elevated={false}>
          <Appbar.Content
            title="Freelance Desk"
            titleStyle={{ color: "#fff", fontWeight: "700" }}
          />
          <Appbar.Action
            icon="logout"
            color="#fff"
            onPress={() => void logout()}
            accessibilityLabel="Log out"
          />
        </Appbar.Header>
        <View style={styles.appbarBorder} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <Text variant="headlineMedium" style={styles.title}>
              Welcome back{user?.id ? "!" : ""}
            </Text>
            <Text variant="bodyMedium" style={styles.subtitle}>
              {errorStats
                ? "Stats are unavailable right now."
                : isLoadingStats
                  ? "Loading your latest stats..."
                  : "Here's what's happening with your freelancing business."}
            </Text>
          </View>

          {/* Stats Grid */}
          <View style={styles.statsGrid}>
            <Card style={styles.statCard} mode="outlined">
              <Card.Content style={styles.statCardContent}>
                <View style={styles.statIconContainer}>
                  <Icon source="account-group" size={30} color={theme.colors.primary} />
                </View>
                <Text variant="headlineMedium" style={styles.statValue}>
                  {stats.totalClients}
                </Text>
                <Text variant="bodyMedium" style={styles.statLabel}>
                  Total Clients
                </Text>
              </Card.Content>
            </Card>

            <Card style={styles.statCard} mode="outlined">
              <Card.Content style={styles.statCardContent}>
                <View style={styles.statIconContainer}>
                  <Icon source="file-sign" size={30} color={theme.colors.primary} />
                </View>
                <Text variant="headlineMedium" style={styles.statValue}>
                  {stats.activeContracts}
                </Text>
                <Text variant="bodyMedium" style={styles.statLabel}>
                  Active Contracts
                </Text>
              </Card.Content>
            </Card>

            <Card style={styles.statCard} mode="outlined">
              <Card.Content style={styles.statCardContent}>
                <View style={styles.statIconContainer}>
                  <Icon source="file-document" size={30} color={theme.colors.primary} />
                </View>
                <Text variant="headlineMedium" style={styles.statValue}>
                  {stats.pendingInvoices}
                </Text>
                <Text variant="bodyMedium" style={styles.statLabel}>
                  Pending Invoices
                </Text>
              </Card.Content>
            </Card>

            <Card style={styles.statCard} mode="outlined">
              <Card.Content style={styles.statCardContent}>
                <View style={styles.statIconContainer}>
                  <Icon source="briefcase-check" size={30} color={theme.colors.primary} />
                </View>
                <Text variant="headlineMedium" style={styles.statValue}>
                  {stats.completedProjects}
                </Text>
                <Text variant="bodyMedium" style={styles.statLabel}>
                  Completed Projects
                </Text>
              </Card.Content>
            </Card>
          </View>

          {/* Quick Actions */}
          <View style={styles.section}>
            <Text variant="titleLarge" style={styles.sectionTitle}>
              Quick Actions
            </Text>

            <View style={styles.actionsGrid}>
              <Button
                mode="outlined"
                icon="plus-circle"
                style={styles.actionButton}
                contentStyle={styles.actionButtonContent}
                onPress={() => navigation.navigate("Portfolio", { openDialog: "project" })}
              >
                Add Project
              </Button>

              <Button
                mode="outlined"
                icon="briefcase-plus"
                style={styles.actionButton}
                contentStyle={styles.actionButtonContent}
                onPress={() => navigation.navigate("Portfolio", { openDialog: "service" })}
              >
                Add Service
              </Button>
            </View>
          </View>

          {/* Recent Activity */}
          <View style={styles.section}>
            <Text variant="titleLarge" style={styles.sectionTitle}>
              Recent Activity
            </Text>

            <Card style={styles.activityCard} mode="outlined">
              <Card.Content style={styles.activityCardContent}>
                <Text variant="bodyMedium" style={styles.emptyStateText}>
                  No recent activity yet. Start by adding projects and services to your portfolio!
                </Text>
              </Card.Content>
            </Card>
          </View>

          {/* Testimonials */}
          <View style={styles.section}>
            <Text variant="titleLarge" style={styles.sectionTitle}>
              Testimonials
            </Text>

            {testimonials.length === 0 ? (
              <Card style={styles.activityCard} mode="outlined">
                <Card.Content style={styles.activityCardContent}>
                  <Text variant="bodyMedium" style={styles.emptyStateText}>
                    No testimonials yet.
                  </Text>
                </Card.Content>
              </Card>
            ) : (
              <View style={styles.list}>
                {testimonials.map((t) => (
                  <Card key={t.id} mode="outlined" style={styles.activityCard}>
                    <Card.Content style={styles.activityCardContent}>
                      <View style={styles.testimonialHeader}>
                        <View style={{ flex: 1, gap: 2 }}>
                          <Text variant="titleMedium" style={styles.testimonialName}>
                            {t.client_name}
                          </Text>
                          {!!t.client_title && (
                            <Text variant="bodySmall" style={styles.testimonialTitle}>
                              {t.client_title}
                            </Text>
                          )}
                        </View>
                        {!!t.rating && (
                          <View style={{ flexDirection: "row", gap: 2 }}>
                            {Array.from({ length: 5 }, (_, i) => (
                              <Icon
                                key={i}
                                source={i < (t.rating ?? 0) ? "star" : "star-outline"}
                                size={16}
                                color={theme.colors.primary}
                              />
                            ))}
                          </View>
                        )}
                      </View>
                      <Text variant="bodyMedium" style={styles.testimonialComment}>
                        "{t.comment}"
                      </Text>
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
