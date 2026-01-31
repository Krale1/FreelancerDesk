import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import React from "react";
import { FlatList, Platform, useWindowDimensions, View } from "react-native";
import {
  ActivityIndicator,
  Appbar,
  Avatar,
  Button,
  Card,
  Chip,
  Searchbar,
  Text,
  useTheme,
} from "react-native-paper";

import { useAuth } from "../../context/AuthContext";
import type { BrowseStackParamList } from "../../navigation/BrowseNavigator";
import { useFreelancersListLogic, type FreelancerProfileRow } from "./logic";
import { makeFreelancersListPageStyles } from "./styles";

const FreelancerCard = React.memo(
  ({
    item,
    isDesktop,
    styles,
    onOpenProfile,
  }: {
    item: FreelancerProfileRow;
    isDesktop: boolean;
    styles: ReturnType<typeof makeFreelancersListPageStyles>;
    onOpenProfile: (id: string) => void;
  }) => {
    const skills = parseSkills(item.skills_json).slice(0, 4);

    return (
      <View style={[styles.cardWrap, isDesktop && styles.cardWrapDesktop]}>
        <Card
          style={styles.card}
          mode="outlined"
          accessibilityLabel={`${item.display_name}, ${item.headline ?? ""}`}
          accessibilityHint="View freelancer profile"
        >
          <Card.Content style={styles.cardContent}>
            <View style={styles.cardTopRow}>
              {item.avatar_url ? (
                <Avatar.Image
                  size={48}
                  source={{ uri: item.avatar_url }}
                  style={styles.avatar}
                  accessibilityLabel={`${item.display_name} avatar`}
                />
              ) : (
                <Avatar.Text
                  size={48}
                  label={initials(item.display_name)}
                  style={styles.avatar}
                  labelStyle={styles.avatarLabel}
                  accessibilityLabel={`${item.display_name} avatar`}
                />
              )}

              <View style={styles.meta}>
                <Text variant="titleMedium" style={styles.name} numberOfLines={1}>
                  {item.display_name}
                </Text>

                {!!item.headline && (
                  <Text variant="bodyMedium" style={styles.headline} numberOfLines={1}>
                    {item.headline}
                  </Text>
                )}
              </View>
            </View>
            {!!item.bio && (
              <Text variant="bodyMedium" style={styles.bio} numberOfLines={isDesktop ? 2 : 3}>
                {item.bio}
              </Text>
            )}
            {skills.length > 0 && (
              <View style={styles.chipsRow}>
                {skills.map((s) => (
                  <Chip key={s} compact style={styles.chip} textStyle={styles.chipText}>
                    {s}
                  </Chip>
                ))}
              </View>
            )}
            <View style={{ height: 6 }} />
          </Card.Content>
          <View style={styles.cardFooter}>
            <Button
              mode="contained"
              onPress={() => onOpenProfile(item.id)}
              style={styles.profileBtn}
              contentStyle={styles.profileBtnContent}
              labelStyle={styles.profileBtnLabel}
              icon="account-arrow-right"
              accessibilityLabel={`View ${item.display_name} profile`}
            >
              View profile
            </Button>
          </View>
        </Card>
      </View>
    );
  },
  (prev, next) => prev.item.id === next.item.id && prev.isDesktop === next.isDesktop
);

function parseSkills(skillsJson: string | null): string[] {
  if (!skillsJson) return [];
  try {
    const parsed = JSON.parse(skillsJson) as unknown;
    return Array.isArray(parsed) ? parsed.filter((s) => typeof s === "string") : [];
  } catch {
    return [];
  }
}

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const a = parts[0]?.[0] ?? "";
  const b = parts.length > 1 ? parts[parts.length - 1]?.[0] ?? "" : "";
  return (a + b).toUpperCase();
}

export default function FreelancersListPage() {
  const theme = useTheme();
  const styles = React.useMemo(() => makeFreelancersListPageStyles(theme), [theme]);
  const navigation = useNavigation<NativeStackNavigationProp<BrowseStackParamList>>();
  const { user, logout, isAuthenticated } = useAuth();
  const isClient = user?.role === "client";
  const { width } = useWindowDimensions();
  const isDesktop = Platform.OS === "web" && width >= 1100;
  const numColumns = isDesktop ? 3 : 1;
  const { items, isLoading, error, reload } = useFreelancersListLogic();
  const [query, setQuery] = React.useState("");
  const [debouncedQuery, setDebouncedQuery] = React.useState(query);

  React.useEffect(() => {
    const handle = setTimeout(() => setDebouncedQuery(query), 350);
    return () => clearTimeout(handle);
  }, [query]);

  const filtered = React.useMemo(() => {
    const q = debouncedQuery.trim().toLowerCase();
    if (!q) return items;
    return items.filter((i) => {
      const skills = parseSkills(i.skills_json).join(" ").toLowerCase();
      return (
        i.display_name.toLowerCase().includes(q) ||
        (i.headline ?? "").toLowerCase().includes(q) ||
        skills.includes(q)
      );
    });
  }, [items, debouncedQuery]);

  const onOpenProfile = React.useCallback(
    (id: string) => {
      navigation.navigate("FreelancerProfile", { freelancerId: id });
    },
    [navigation]
  );

  const onRefresh = React.useCallback(() => {
    void reload();
  }, [reload]);

  const renderEmpty = React.useCallback(() => {
    if (isLoading) return null;
    return (
      <View style={styles.emptyContainer}>
        <Text variant="headlineSmall" style={styles.emptyTitle}>
          {debouncedQuery.trim() ? "No freelancers found" : "No freelancers yet"}
        </Text>
        <Text variant="bodyMedium" style={styles.emptySubtitle}>
          {debouncedQuery.trim()
            ? "Try adjusting your search terms"
            : "Check back later for new profiles"}
        </Text>
      </View>
    );
  }, [isLoading, debouncedQuery, styles]);

  const renderItem = React.useCallback(
    ({ item }: { item: FreelancerProfileRow }) => (
      <FreelancerCard
        item={item}
        isDesktop={isDesktop}
        styles={styles}
        onOpenProfile={onOpenProfile}
      />
    ),
    [styles, isDesktop, onOpenProfile]
  );

  const keyExtractor = React.useCallback((item: FreelancerProfileRow) => item.id, []);

  const header = React.useMemo(() => {
    return (
      <View style={styles.headerContainer}>
        <Card style={styles.hero} mode="outlined">
          <View style={styles.heroAccent} />
          <Card.Content style={styles.heroContent}>
            <Text variant="headlineSmall" style={styles.heroTitle}>
              Discover freelancers
            </Text>

            <Text variant="bodyMedium" style={styles.heroSubtitle}>
              Browse profiles, skills, and portfolio highlights. To request a contract or
              message a freelancer, create an account.
            </Text>

            {/* Search + count row */}
            <View style={[styles.searchRow, isDesktop && styles.searchRowDesktop]}>
              <Searchbar
                placeholder="Search by name, skill, or headline…"
                value={query}
                onChangeText={setQuery}
                elevation={0}
                style={styles.search}
                inputStyle={styles.searchInput}
                placeholderTextColor={theme.colors.onSurfaceVariant}
                iconColor={theme.colors.onSurfaceVariant}
                clearIcon="close"
                accessibilityLabel="Search freelancers"
                accessibilityHint="Search by name, skills, or headline"
              />

              <View style={styles.countPill}>
                <Text variant="labelLarge" style={styles.countText}>
                  {filtered.length} freelancers
                </Text>
              </View>
            </View>

            {/* Helper text (makes search feel more “guided”) */}
            <Text variant="bodySmall" style={styles.heroHelper}>
              Tip: try “React Native”, “UX”, “Expo”, or a freelancer’s name.
            </Text>
          </Card.Content>
        </Card>

        <View style={styles.sectionHeader}>
          <Text variant="headlineSmall" style={styles.sectionTitle}>
            Top freelancers
          </Text>
          <Text variant="bodyMedium" style={styles.sectionSubtitle}>
            Hand-picked profiles to get you started.
          </Text>
        </View>
      </View>
    );
  }, [styles, theme.colors.onSurfaceVariant, filtered.length, query, isDesktop]);

  return (
    <View style={styles.screen}>
      {(isClient || !isAuthenticated) && (
        <View style={styles.appbarWrap}>
          <Appbar.Header style={styles.appbar} elevated={false}>
            <Appbar.Content title="Freelance Desk" titleStyle={styles.appbarTitle} />
            {isClient ? (
              <Appbar.Action
                icon="logout"
                color="#fff"
                onPress={() => void logout()}
                accessibilityLabel="Log out"
              />
            ) : (
              <View style={{ flexDirection: "row", gap: 8, marginRight: 8 }}>
                <Button
                  mode="text"
                  onPress={() =>
                    (navigation.getParent() as { navigate: (name: string, params: unknown) => void } | null)
                      ?.navigate("Auth", { screen: "Login" })
                  }
                  labelStyle={{ color: theme.colors.onSurfaceVariant }}
                  style={{ marginRight: 4 }}
                >
                  Log in
                </Button>
                <Button
                  mode="outlined"
                  onPress={() =>
                    (navigation.getParent() as { navigate: (name: string, params: unknown) => void } | null)
                      ?.navigate("Auth", { screen: "Register" })
                  }
                  buttonColor={theme.colors.surfaceVariant}
                  labelStyle={{ color: theme.colors.onSurfaceVariant }}
                  style={{ borderColor: theme.colors.outlineVariant }}
                >
                  Register
                </Button>
              </View>
            )}
          </Appbar.Header>
          <View style={styles.appbarBorder} />
        </View>
      )}
      {isLoading ? (
        <View style={{ paddingTop: 24 }}>
          <ActivityIndicator />
        </View>
      ) : error ? (
        <View style={styles.errorContainer}>
          <Text style={styles.error}>{error}</Text>
          <Button mode="outlined" onPress={reload} style={styles.retryBtn}>
            Retry
          </Button>
        </View>
      ) : (
        <FlatList
          key={`cols-${numColumns}`}
          style={styles.list}
          data={filtered}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          numColumns={numColumns}
          contentContainerStyle={[
            styles.listContent,
            filtered.length === 0 && styles.listContentEmpty,
          ]}
          columnWrapperStyle={numColumns > 1 ? styles.columnWrapper : undefined}
          ListHeaderComponent={header}
          ListEmptyComponent={renderEmpty}
          refreshing={isLoading}
          onRefresh={onRefresh}
          removeClippedSubviews={Platform.OS !== "web"}
          initialNumToRender={numColumns > 1 ? 12 : 8}
          maxToRenderPerBatch={10}
          updateCellsBatchingPeriod={50}
          windowSize={10}
        />
      )}
    </View>
  );
}
