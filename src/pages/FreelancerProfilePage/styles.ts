import { Platform, StyleSheet } from "react-native";
import type { MD3Theme } from "react-native-paper";

export const makeFreelancerProfilePageStyles = (theme: MD3Theme) =>
    StyleSheet.create({
        screen: {
            flex: 1,
            backgroundColor: theme.colors.background,
        },

        appbar: {
            backgroundColor: "#000000",
            borderBottomWidth: Platform.OS === "web" ? 1 : 2,
            borderBottomColor: theme.colors.primary,

            // Android
            elevation: 8,

            // iOS
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 6 },
            shadowOpacity: 0.18,
            shadowRadius: 10,

            // Web
            ...(Platform.OS === "web"
                ? ({
                    boxShadow: "0 10px 24px rgba(0,0,0,0.12)",
                    backdropFilter: "saturate(140%) blur(10px)",
                } as any)
                : null),
        },

        appbarTitle: {
            color: theme.dark ? theme.colors.onSurface : theme.colors.onPrimaryContainer,
            fontWeight: "800",
        },
        appbarIcon: {
            color: theme.dark ? theme.colors.onSurface : theme.colors.onPrimaryContainer,
        },

        scrollContent: {
            paddingBottom: Platform.OS === "web" ? 40 : 90, // leave space for sticky bar on mobile
        },

        container: {
            padding: 20,
            gap: 18,
        },

        // Center + max width on desktop web
        containerDesktop: {
            alignSelf: "center",
            width: "100%",
            maxWidth: 1100,
            paddingTop: 22,
        },

        // ---------- HERO ----------
        heroCard: {
            borderRadius: 22,
            backgroundColor: theme.colors.surface,
            borderWidth: 1,
            borderColor: theme.colors.outlineVariant,
            overflow: "hidden",
        },

        heroAccent: {
            height: 7,
            width: "100%",
            backgroundColor: theme.colors.primary,
            opacity: 0.95,
        },

        heroContent: {
            paddingTop: 18,
            paddingBottom: 18,
        },

        heroTopRow: {
            flexDirection: "row",
            alignItems: "flex-start",
            gap: 16,
        },

        heroTopRowDesktop: {
            alignItems: "flex-start",
        },

        avatar: {
            backgroundColor: theme.colors.primary,
        },

        avatarLabel: {
            color: theme.colors.onPrimary,
            fontWeight: "800",
            fontSize: 30,
        },

        heroMain: {
            flex: 1,
            gap: 8,
        },

        profileName: {
            color: theme.colors.onSurface,
            fontWeight: "800",
        },

        profileHeadline: {
            color: theme.colors.onSurfaceVariant,
            marginTop: 2,
        },

        profileBio: {
            color: theme.colors.onSurface,
            opacity: 0.92,
            lineHeight: 22,
        },

        skillsRow: {
            flexDirection: "row",
            flexWrap: "wrap",
            gap: 8,
            marginTop: 2,
        },

        skillChip: {
            backgroundColor: theme.colors.surfaceVariant,
            borderWidth: 1,
            borderColor: theme.colors.outlineVariant,
        },

        skillChipText: {
            color: theme.colors.onSurfaceVariant,
            fontSize: 12,
        },

        metaRow: {
            marginTop: 6,
            flexDirection: "row",
            gap: 14,
            flexWrap: "wrap",
            alignItems: "center",
        },

        metaItem: {
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
        },

        metaLink: {
            color: theme.colors.primary,
            fontWeight: "700",
        },

        heroActions: {
            alignSelf: "stretch",
            justifyContent: "flex-start",
            gap: 10,
            minWidth: 220,
        },

        primaryActionBtn: {
            borderRadius: 14,
        },

        primaryActionContent: {
            paddingVertical: 8,
        },

        // ---------- SECTION HEADERS ----------
        sectionHeaderRow: {
            flexDirection: "row",
            alignItems: "center",
            gap: 12,
            marginTop: 4,
        },

        sectionTitle: {
            color: theme.colors.onBackground,
            fontWeight: "800",
        },

        sectionSubtitle: {
            color: theme.colors.onSurfaceVariant,
            fontSize: 13,
        },

        countPill: {
            backgroundColor: theme.colors.surface,
            borderWidth: 1,
            borderColor: theme.colors.outlineVariant,
            borderRadius: 999,
            paddingVertical: 8,
            paddingHorizontal: 12,
        },

        // ---------- GRID / CARDS ----------
        grid: {
            gap: 14,
        },

        // On web, we do "two columns" by wrapping rows using flex + width
        grid2: {
            flexDirection: "row",
            flexWrap: "wrap",
            gap: 14,
        },

        itemCard: {
            borderRadius: 18,
            backgroundColor: theme.colors.surface,
            borderWidth: 1,
            borderColor: theme.colors.outlineVariant,
            overflow: "hidden",

            // for grid2: two columns
            ...(Platform.OS === "web"
                ? { flexGrow: 1, flexBasis: "48%" as any }
                : null),
        },

        itemCardContent: {
            padding: 16,
            gap: 10,
        },

        galleryRow: {
            flexDirection: "row",
            gap: 10,
            paddingBottom: 2,
        },

        galleryImage: {
            width: 160,
            height: 110,
            borderRadius: 14,
            backgroundColor: theme.colors.surfaceVariant,
        },

        itemTitle: {
            color: theme.colors.onSurface,
            fontWeight: "700",
        },

        itemDescription: {
            color: theme.colors.onSurfaceVariant,
            lineHeight: 20,
        },

        tagsRow: {
            flexDirection: "row",
            flexWrap: "wrap",
            gap: 6,
        },

        tagChip: {
            backgroundColor: theme.colors.primaryContainer,
        },

        tagChipText: {
            color: theme.colors.onPrimaryContainer,
            fontSize: 11,
            fontWeight: "700",
        },

        linkBtn: {
            alignSelf: "flex-start",
            marginTop: 2,
        },

        linkBtnContent: {
            paddingVertical: 2,
        },

        serviceHeaderRow: {
            flexDirection: "row",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: 10,
        },

        priceTag: {
            color: theme.colors.primary,
            fontWeight: "800",
        },

        emptyState: {
            paddingVertical: 34,
            alignItems: "center",
            justifyContent: "center",
            borderRadius: 18,
            backgroundColor: theme.colors.surface,
            borderWidth: 1,
            borderColor: theme.colors.outlineVariant,
        },

        emptyStateText: {
            color: theme.colors.onSurfaceVariant,
            textAlign: "center",
            opacity: 0.8,
        },

        // ---------- TESTIMONIALS ----------
        testimonialsContainer: {
            gap: 14,
        },

        testimonialCard: {
            borderRadius: 18,
            backgroundColor: theme.colors.surface,
            borderWidth: 1,
            borderColor: theme.colors.outlineVariant,
        },

        testimonialCardContent: {
            padding: 16,
            gap: 12,
        },

        testimonialHeader: {
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "flex-start",
            gap: 12,
        },

        testimonialClientName: {
            color: theme.colors.onSurface,
            fontWeight: "800",
        },

        testimonialClientTitle: {
            color: theme.colors.onSurfaceVariant,
            fontSize: 12,
        },

        testimonialComment: {
            color: theme.colors.onSurface,
            lineHeight: 20,
        },

        // ---------- LOADING / ERROR ----------
        loadingContainer: {
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
            padding: 20,
        },

        errorContainer: {
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
            padding: 20,
            gap: 16,
        },

        errorText: {
            color: theme.colors.error,
            textAlign: "center",
        },

        retryButton: {
            marginTop: 8,
        },

        // ---------- STICKY BAR (MOBILE) ----------
        stickyBar: {
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            padding: 14,
            paddingBottom: 16,
            backgroundColor: theme.colors.surface,
            borderTopWidth: 1,
            borderTopColor: theme.colors.outlineVariant,
            flexDirection: "row",
            gap: 10,
            alignItems: "center",
        },

        stickyPrimaryBtn: {
            flex: 1,
            borderRadius: 14,
        },

        stickyPrimaryContent: {
            paddingVertical: 8,
        },

        // ---- GUEST MESSAGE ----
        guestMessageContainer: {
            gap: 12,
            alignItems: "flex-end",
        },

        guestMessage: {
            color: theme.colors.onSurfaceVariant,
            textAlign: "right",
        },

        loginBtn: {
            borderRadius: 14,
        },

        loginBtnContent: {
            paddingVertical: 6,
        },

        stickyGuestMessage: {
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            flex: 1,
        },

        stickyLoginBtn: {
            borderRadius: 14,
        },

        stickyLoginBtnContent: {
            paddingVertical: 6,
        },
    });
