import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  StatusBar,
  TextInput,
  Modal,
  Switch,
  Image,
  Alert,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { MaterialIcons, MaterialCommunityIcons } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import api from "../../services/api";
import * as ImagePicker from "expo-image-picker";

const { width } = Dimensions.get("window");

const COLORS = {
  primary: "#f47b25",
  backgroundDark: "#0d0d0d",
  cardDark: "#1a1a1a",
  accentBlue: "#2563eb",
  success: "#22c55e",
  danger: "#ef4444",
  white: "#ffffff",
};

export const HomeScreen = ({ navigation }: any) => {
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState("REVENUE");
  const [stats, setStats] = useState<any>(null);
  const [upcoming, setUpcoming] = useState<any[]>([]);
  const [payouts, setPayouts] = useState<any[]>([]);
  const [weekly, setWeekly] = useState<any>(null);

  useEffect(() => {
    const loadAdminData = async () => {
      try {
        const [statsRes, matchesRes, txRes, weeklyRes] = await Promise.all([
          api.get("/admin/stats"),
          api.get("/admin/matches"),
          api.get("/admin/transactions"),
          api.get("/admin/weekly-performance"),
        ]);
        setStats(statsRes.data.data || null);
        setWeekly(weeklyRes.data.data || null);

        const allMatches = matchesRes.data.data || [];
        const upcomingMatches = allMatches.filter(
          (m: any) => m.status === "OPEN",
        );
        setUpcoming(upcomingMatches.slice(0, 2));

        const transactions = txRes.data.data || [];
        const recentPayouts = transactions
          .filter((t: any) => t.type === "WITHDRAW" || t.status === "PENDING")
          .slice(0, 2);
        setPayouts(recentPayouts);
      } catch (e) { }
    };

    loadAdminData();
  }, []);

  const totalUsers = stats?.totalUsers ?? 0;
  const totalMatches = stats?.totalMatches ?? 0;
  const activeMatches = stats?.activeMatches ?? 0;
  const totalWalletBalance = stats?.totalWalletBalance ?? 0;
  const participationPct =
    totalMatches > 0 ? Math.round((activeMatches / totalMatches) * 100) : 0;
  const formatMoney = (val: number) => `₹ ${Number(val).toLocaleString()}`;
  const labels = weekly?.labels || [
    "MON",
    "TUE",
    "WED",
    "THU",
    "FRI",
    "SAT",
    "SUN",
  ];
  const series = weekly?.series || {
    revenue: [],
    userGrowth: [],
    participation: [],
  };
  const trend = weekly?.trends || {
    revenuePct: 0,
    userGrowthPct: 0,
    participationPct: 0,
  };
  const activeSeries =
    activeTab === "REVENUE"
      ? series.revenue
      : activeTab === "USER GROWTH"
        ? series.userGrowth
        : series.participation;
  const maxVal = Math.max(1, ...(activeSeries || [1]));
  const trendValue =
    activeTab === "REVENUE"
      ? trend.revenuePct
      : activeTab === "USER GROWTH"
        ? trend.userGrowthPct
        : trend.participationPct;

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle="light-content"
        backgroundColor="transparent"
        translucent
      />

      {/* Background Blobs */}
      <View style={styles.backgroundBlobs}>
        <View style={styles.blobTop} />
        <View style={styles.blobBottom} />
      </View>

      <ScrollView
        contentContainerStyle={{ paddingBottom: 150 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={[styles.header, { marginTop: insets.top + 10 }]}>
          <View>
            {/* <Text style={styles.headerSubtext}>COMMAND CENTER</Text> */}
            <Text style={styles.headerTitle}>Admin Dashboard</Text>
          </View>
          <View style={styles.headerIcons}>
            <TouchableOpacity style={styles.iconButton}>
              <MaterialIcons name="notifications" size={24} color="white" />
            </TouchableOpacity>
            <View style={styles.profileIcon}>
              <MaterialIcons
                name="admin-panel-settings"
                size={24}
                color={COLORS.primary}
              />
            </View>
          </View>
        </View>

        {/* Revenue Section */}
        <View style={styles.section}>
          <LinearGradient
            colors={[COLORS.cardDark, "#000000"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.revenueCard}
          >
            <View style={styles.pillContainer}>
              {["REVENUE", "USER GROWTH", "PARTICIPATION"].map((tab) => (
                <TouchableOpacity
                  key={tab}
                  style={
                    activeTab === tab ? styles.pillActive : styles.pillInactive
                  }
                  onPress={() => setActiveTab(tab)}
                >
                  <Text
                    style={
                      activeTab === tab
                        ? styles.pillTextActive
                        : styles.pillTextInactive
                    }
                  >
                    {tab}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <View style={styles.revenueHeader}>
              <View>
                <Text style={styles.cardLabel}>WEEKLY PERFORMANCE</Text>
                <View style={styles.revenueAmountWrapper}>
                  <Text style={styles.revenueAmount}>
                    {activeTab === "REVENUE"
                      ? formatMoney(totalWalletBalance)
                      : activeTab === "USER GROWTH"
                        ? totalUsers
                        : `${participationPct}%`}
                    {activeTab === "REVENUE" && (
                      <Text style={styles.revenueDecimals}>.00</Text>
                    )}
                  </Text>
                </View>
              </View>
              <View style={styles.trendBadge}>
                <MaterialIcons
                  name={trendValue >= 0 ? "trending-up" : "trending-down"}
                  size={12}
                  color={trendValue >= 0 ? COLORS.success : COLORS.danger}
                />
                <Text
                  style={[
                    styles.trendText,
                    trendValue < 0 && { color: COLORS.danger },
                  ]}
                >
                  {trendValue >= 0 ? "+" : ""}
                  {trendValue}%
                </Text>
              </View>
            </View>

            {/* Chart */}
            <View style={styles.chartContainer}>
              {(activeSeries && activeSeries.length > 0
                ? activeSeries
                : [0, 0, 0, 0, 0, 0, 0]
              ).map((val: number, idx: number) => {
                const heightPct = `${Math.max(10, Math.round((val / maxVal) * 100))}%`;
                const isPeak = val === maxVal;
                const barColor = isPeak
                  ? COLORS.primary
                  : "rgba(244,123,37,0.4)";
                return (
                  <View
                    key={`bar-${idx}`}
                    style={[
                      styles.chartBar,
                      {
                        height: heightPct,
                        backgroundColor: barColor,
                        shadowColor: isPeak ? COLORS.primary : undefined,
                        shadowRadius: isPeak ? 10 : 0,
                        shadowOpacity: isPeak ? 0.5 : 0,
                      },
                    ]}
                  />
                );
              })}
            </View>

            {/* Days Labels */}
            <View style={styles.daysRow}>
              {labels.map((day: string, index: number) => {
                const dayLabel =
                  day.length > 3
                    ? new Date(day)
                      .toLocaleDateString("en-US", { weekday: "short" })
                      .toUpperCase()
                    : day;
                return (
                  <View key={day} style={styles.dayItem}>
                    <Text
                      style={[
                        styles.dayText,
                        index === labels.length - 1 && styles.activeDayText,
                      ]}
                    >
                      {dayLabel}
                    </Text>
                  </View>
                );
              })}
            </View>
          </LinearGradient>
        </View>

        {/* Quick Management */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>QUICK MANAGEMENT</Text>
          <View style={styles.quickActionsGrid}>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => navigation.navigate("CreateMatch")}
            >
              <View
                style={[
                  styles.actionIconCircle,
                  { backgroundColor: "rgba(244,123,37,0.1)" },
                ]}
              >
                <MaterialIcons
                  name="add-task"
                  size={24}
                  color={COLORS.primary}
                />
              </View>
              <Text style={styles.actionButtonText}>NEW EVENT</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.actionButton,
                { borderColor: "rgba(255,255,255,0.05)" },
              ]}
            >
              <View
                style={[
                  styles.actionIconCircle,
                  { backgroundColor: "rgba(37,99,235,0.1)" },
                ]}
              >
                <MaterialIcons
                  name="person-add"
                  size={24}
                  color={COLORS.accentBlue}
                />
              </View>
              <Text style={styles.actionButtonText}>ADD USER</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionButton}>
              <View
                style={[
                  styles.actionIconCircle,
                  { backgroundColor: "rgba(34,197,94,0.1)" },
                ]}
              >
                <MaterialIcons
                  name="payments"
                  size={24}
                  color={COLORS.success}
                />
              </View>
              <Text style={styles.actionButtonText}>PAYOUTS</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => navigation.navigate("PromoBanner")}
            >
              <View
                style={[
                  styles.actionIconCircle,
                  { backgroundColor: "rgba(239,68,68,0.1)" },
                ]}
              >
                <MaterialIcons
                  name="campaign"
                  size={24}
                  color={COLORS.danger}
                />
              </View>
              <Text style={styles.actionButtonText}>PROMO BANNER</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* User Analytics */}
        <View style={styles.section}>
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionTitleNoMargin}>USER ANALYTICS</Text>
              <Text style={styles.liveSyncText}>LIVE SYNC</Text>
            </View>
            <View style={styles.analyticsGrid}>
              <View style={styles.analyticsItem}>
                <Text style={styles.analyticsLabel}>TOTAL REG.</Text>
                <Text style={styles.analyticsValue}>{totalUsers}</Text>
              </View>
              <View style={[styles.analyticsItem, { overflow: "hidden" }]}>
                <View style={styles.analyticsBlur} />
                <Text style={styles.analyticsLabel}>ACTIVE NOW</Text>
                <Text
                  style={[styles.analyticsValue, { color: COLORS.primary }]}
                >
                  {activeMatches}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Upcoming Events */}
        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>UPCOMING EVENTS</Text>
            <TouchableOpacity>
              <Text style={styles.viewAllText}>VIEW CALENDAR</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.listContainer}>
            {upcoming.length > 0 ? (
              upcoming.map((m, idx) => (
                <View key={m._id || idx} style={styles.listItem}>
                  <View style={styles.listLeft}>
                    <View
                      style={[
                        styles.listIconBox,
                        {
                          backgroundColor:
                            idx % 2 === 0
                              ? "rgba(244,123,37,0.2)"
                              : "rgba(37,99,235,0.2)",
                        },
                      ]}
                    >
                      <MaterialIcons
                        name="sports-esports"
                        size={24}
                        color={
                          idx % 2 === 0 ? COLORS.primary : COLORS.accentBlue
                        }
                      />
                    </View>
                    <View>
                      <Text style={styles.listItemTitle}>{m.title}</Text>
                      <View style={styles.listItemSubtitleRow}>
                        <Text
                          style={[
                            styles.listItemSubtitle,
                            { color: COLORS.success },
                          ]}
                        >
                          REGISTRATION OPEN
                        </Text>
                        <Text style={styles.bullet}>•</Text>
                        <Text
                          style={[
                            styles.listItemSubtitle,
                            { color: COLORS.primary },
                          ]}
                        >
                          ₹ {Number(m.prize_pool || 0).toLocaleString()}
                        </Text>
                      </View>
                    </View>
                  </View>
                </View>
              ))
            ) : (
              <View style={styles.listItem}>
                <View style={styles.listLeft}>
                  <View
                    style={[
                      styles.listIconBox,
                      { backgroundColor: "rgba(244,123,37,0.2)" },
                    ]}
                  >
                    <MaterialIcons
                      name="sports-esports"
                      size={24}
                      color={COLORS.primary}
                    />
                  </View>
                  <View>
                    <Text style={styles.listItemTitle}>No upcoming events</Text>
                    <View style={styles.listItemSubtitleRow}>
                      <Text style={styles.listItemSubtitle}>
                        CHECK BACK SOON
                      </Text>
                    </View>
                  </View>
                </View>
              </View>
            )}
          </View>
        </View>

        {/* Recent Payouts */}
        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>RECENT PAYOUTS</Text>
            <Text style={[styles.viewAllText, { color: COLORS.danger }]}>
              5 PENDING
            </Text>
          </View>

          <View style={styles.listContainer}>
            {payouts.length > 0 ? (
              payouts.map((p, idx) => {
                const name =
                  p.user_id?.username || p.user_id?.email || "Unknown";
                const initials = name
                  .split(" ")
                  .map((s: string) => s[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase();
                return (
                  <View key={p._id || idx} style={styles.listItem}>
                    <View style={styles.listLeft}>
                      <View style={styles.avatarCircle}>
                        <LinearGradient
                          colors={["#374151", "#111827"]}
                          style={styles.avatarGradient}
                        >
                          <Text style={styles.avatarText}>{initials}</Text>
                        </LinearGradient>
                      </View>
                      <View>
                        <Text style={styles.listItemTitle}>{name}</Text>
                        <Text style={styles.listItemSubtitle}>
                          {p.type || "WITHDRAW"} • {p.status || "PENDING"}
                        </Text>
                      </View>
                    </View>
                    <View style={styles.listRight}>
                      <Text style={styles.amountText}>
                        ₹ {Number(p.amount || 0).toLocaleString()}
                      </Text>
                      <TouchableOpacity>
                        <Text style={styles.approveText}>APPROVE</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                );
              })
            ) : (
              <View style={styles.listItem}>
                <View style={styles.listLeft}>
                  <View style={styles.avatarCircle}>
                    <LinearGradient
                      colors={["#374151", "#111827"]}
                      style={styles.avatarGradient}
                    >
                      <Text style={styles.avatarText}>--</Text>
                    </LinearGradient>
                  </View>
                  <View>
                    <Text style={styles.listItemTitle}>No payouts</Text>
                    <Text style={styles.listItemSubtitle}>ALL CAUGHT UP</Text>
                  </View>
                </View>
                <View style={styles.listRight}>
                  <Text style={styles.amountText}>₹ 0</Text>
                </View>
              </View>
            )}
          </View>
        </View>
      </ScrollView>


    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.backgroundDark,
  },
  backgroundBlobs: {
    ...StyleSheet.absoluteFillObject,
    overflow: "hidden",
    zIndex: -1,
  },
  blobTop: {
    position: "absolute",
    top: "-5%",
    right: "-10%",
    width: 320,
    height: 320,
    borderRadius: 160,
    backgroundColor: "rgba(244,123,37,0.3)",
    opacity: 0.6,
    transform: [{ scale: 1.2 }],
    shadowColor: COLORS.primary,
    shadowRadius: 120,
    shadowOpacity: 0.5,
  },
  blobBottom: {
    position: "absolute",
    bottom: "20%",
    left: "-20%",
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: "rgba(37,99,235,0.2)",
    opacity: 0.6,
    transform: [{ scale: 1.2 }],
    shadowColor: COLORS.accentBlue,
    shadowRadius: 100,
    shadowOpacity: 0.5,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  headerSubtext: {
    fontSize: 10,
    fontWeight: "bold",
    color: COLORS.primary,
    letterSpacing: 2,
    textTransform: "uppercase",
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "white",
    letterSpacing: -0.5,
  },
  headerIcons: {
    flexDirection: "row",
    gap: 8,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.05)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
    alignItems: "center",
    justifyContent: "center",
  },
  profileIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(244,123,37,0.2)",
    borderWidth: 1,
    borderColor: "rgba(244,123,37,0.4)",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  section: {
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  revenueCard: {
    padding: 20,
    borderRadius: 40,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 10,
  },
  pillContainer: {
    flexDirection: "row",
    backgroundColor: "rgba(0,0,0,0.4)",
    padding: 4,
    borderRadius: 100,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.05)",
  },
  pillActive: {
    flex: 1,
    backgroundColor: COLORS.primary,
    paddingVertical: 8,
    borderRadius: 100,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  pillInactive: {
    flex: 1,
    paddingVertical: 8,
    alignItems: "center",
  },
  pillTextActive: {
    fontSize: 9,
    fontWeight: "bold",
    color: "white",
  },
  pillTextInactive: {
    fontSize: 9,
    fontWeight: "bold",
    color: "rgba(255,255,255,0.4)",
  },
  revenueHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 16,
  },
  cardLabel: {
    fontSize: 10,
    fontWeight: "bold",
    color: "rgba(255,255,255,0.4)",
    textTransform: "uppercase",
    letterSpacing: 1.5,
    marginBottom: 4,
  },
  revenueAmountWrapper: {
    flexDirection: "row",
    alignItems: "flex-end",
  },
  revenueAmount: {
    fontSize: 28,
    fontWeight: "900",
    fontStyle: "italic",
    color: "white",
  },
  revenueDecimals: {
    fontSize: 16,
    color: "rgba(255,255,255,0.6)",
  },
  trendBadge: {
    backgroundColor: "rgba(34,197,94,0.1)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  trendText: {
    fontSize: 10,
    fontWeight: "bold",
    color: COLORS.success,
  },
  chartContainer: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    height: 80,
    gap: 8,
    marginTop: 16,
    paddingHorizontal: 4,
  },
  chartBar: {
    flex: 1,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
    width: "100%",
  },
  daysRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 12,
    gap: 8,
    paddingHorizontal: 4,
  },
  dayItem: {
    flex: 1,
    alignItems: "center",
  },
  dayText: {
    fontSize: 8,
    fontWeight: "bold",
    color: "rgba(255,255,255,0.2)",
  },
  activeDayText: {
    color: COLORS.primary,
    fontWeight: "900",
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: "bold",
    textTransform: "uppercase",
    letterSpacing: 1.5,
    color: "rgba(255,255,255,0.4)",
    marginBottom: 16,
    paddingHorizontal: 4,
  },
  quickActionsGrid: {
    flexDirection: "row",
    gap: 8,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 16,
    backgroundColor: COLORS.cardDark,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.05)",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  actionIconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  actionButtonText: {
    fontSize: 8,
    fontWeight: "bold",
    color: "white",
    textAlign: "center",
    textTransform: "uppercase",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "flex-end",
  },
  modalCard: {
    backgroundColor: "#1a1a1a",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  modalTitle: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },
  input: {
    backgroundColor: "#0f0f0f",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
    borderRadius: 12,
    height: 44,
    paddingHorizontal: 12,
    color: "white",
    marginBottom: 10,
  },
  switchRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  switchLabel: {
    color: "white",
    fontSize: 12,
    fontWeight: "bold",
  },
  uploadRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 10,
  },
  preview: {
    width: "100%",
    height: 140,
    borderRadius: 12,
    marginBottom: 10,
  },
  modalActions: {
    flexDirection: "row",
    gap: 12,
    marginTop: 6,
  },
  primaryBtn: {
    flex: 1,
    backgroundColor: COLORS.primary,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
  },
  secondaryBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
  },
  btnText: {
    color: "white",
    fontWeight: "bold",
    fontSize: 12,
  },
  sectionCard: {
    backgroundColor: COLORS.cardDark,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.05)",
    borderRadius: 24,
    padding: 20,
  },
  sectionTitleNoMargin: {
    fontSize: 12,
    fontWeight: "bold",
    textTransform: "uppercase",
    letterSpacing: 1.5,
    color: "rgba(255,255,255,0.4)",
  },
  liveSyncText: {
    fontSize: 10,
    fontWeight: "bold",
    color: COLORS.primary,
  },
  analyticsGrid: {
    flexDirection: "row",
    gap: 16,
    marginTop: 16,
  },
  analyticsItem: {
    flex: 1,
    backgroundColor: "rgba(255,255,255,0.05)",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.05)",
  },
  analyticsLabel: {
    fontSize: 10,
    fontWeight: "bold",
    color: "rgba(255,255,255,0.4)",
    textTransform: "uppercase",
    marginBottom: 4,
  },
  analyticsValue: {
    fontSize: 24,
    fontWeight: "900",
    fontStyle: "italic",
    color: "white",
  },
  analyticsBlur: {
    position: "absolute",
    top: 0,
    right: 0,
    width: 64,
    height: 64,
    backgroundColor: "rgba(244,123,37,0.1)",
    borderRadius: 32,
    transform: [{ scale: 1.5 }],
  },
  sectionHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
    paddingHorizontal: 4,
  },
  viewAllText: {
    fontSize: 10,
    fontWeight: "bold",
    color: COLORS.primary,
  },
  listContainer: {
    gap: 12,
  },
  listItem: {
    backgroundColor: COLORS.cardDark,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.05)",
    borderRadius: 16,
    padding: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  listLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  listIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  listItemTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: "white",
    marginBottom: 2,
  },
  listItemSubtitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  listItemSubtitle: {
    fontSize: 10,
    fontWeight: "bold",
    color: "rgba(255,255,255,0.4)",
    textTransform: "uppercase",
  },
  bullet: {
    fontSize: 10,
    color: "rgba(255,255,255,0.4)",
  },
  avatarCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
    overflow: "hidden",
  },
  avatarGradient: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontSize: 10,
    fontWeight: "bold",
    color: "white",
  },
  listRight: {
    alignItems: "flex-end",
  },
  amountText: {
    fontSize: 14,
    fontWeight: "900",
    fontStyle: "italic",
    color: "white",
    marginBottom: 4,
  },
  approveText: {
    fontSize: 10,
    fontWeight: "bold",
    color: COLORS.primary,
    textDecorationLine: "underline",
  },
});
