import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  ActivityIndicator,
  FlatList,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { deleteMeeting, getMeetingHistory } from "../services/api";

const PAGE_SIZE = 10;

const MOCK_MEETINGS = [
  {
    meeting_id: "demo-001",
    title: "Sprint Planning - Mobile Team",
    status: "completed",
    created_at: "2026-04-10T09:30:00Z",
    duration_seconds: 3280,
    transcript_preview: "Prioritized auth refresh, call quality fixes, and release timeline.",
  },
  {
    meeting_id: "demo-002",
    title: "Client Discovery Call",
    status: "completed",
    created_at: "2026-04-09T14:00:00Z",
    duration_seconds: 2440,
    transcript_preview: "Client requested weekly analytics digest and role-based dashboards.",
  },
  {
    meeting_id: "demo-003",
    title: "Design Critique - History Screen",
    status: "completed",
    created_at: "2026-04-08T11:15:00Z",
    duration_seconds: 1860,
    transcript_preview: "Approved card hierarchy and compact filter layout for mobile.",
  },
  {
    meeting_id: "demo-004",
    title: "Backend Sync - Meeting APIs",
    status: "completed",
    created_at: "2026-04-07T16:20:00Z",
    duration_seconds: 2910,
    transcript_preview: "Finalized pagination payload and summary retrieval endpoint behavior.",
  },
  {
    meeting_id: "demo-005",
    title: "Product Weekly Review",
    status: "processing",
    created_at: "2026-04-06T08:45:00Z",
    duration_seconds: 3560,
    transcript_preview: "Discussed retention metrics and onboarding improvements.",
  },
  {
    meeting_id: "demo-006",
    title: "Hiring Panel Debrief",
    status: "completed",
    created_at: "2026-04-05T13:10:00Z",
    duration_seconds: 2140,
    transcript_preview: "Aligned on final candidate feedback and role expectations.",
  },
];

const isValidDateInput = (value) => {
  if (!value) return true;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00`);
  return !Number.isNaN(date.getTime());
};

const formatDuration = (seconds) => {
  if (seconds === null || seconds === undefined) return "N/A";
  if (seconds < 60) return `${seconds}s`;
  const mins = Math.floor(seconds / 60);
  const rem = seconds % 60;
  return `${mins}m ${rem}s`;
};

const formatFriendlyDate = (value) => {
  if (!value) return "Unknown date";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Unknown date";
  return date.toLocaleString();
};

const getStatusTone = (status) => {
  const normalized = String(status || "").toLowerCase();
  if (normalized === "completed") {
    return {
      text: "#8de5c6",
      bg: "rgba(52, 199, 128, 0.18)",
      border: "rgba(52, 199, 128, 0.45)",
      icon: "checkmark-circle",
    };
  }
  if (normalized === "processing") {
    return {
      text: "#ffe08b",
      bg: "rgba(255, 175, 50, 0.18)",
      border: "rgba(255, 175, 50, 0.42)",
      icon: "time",
    };
  }
  return {
    text: "#b5c8f5",
    bg: "rgba(100, 132, 208, 0.2)",
    border: "rgba(100, 132, 208, 0.4)",
    icon: "ellipse",
  };
};

export default function MeetingHistoryScreen({ navigation }) {
  const [items, setItems] = useState([]);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [search, setSearch] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [deletingId, setDeletingId] = useState("");
  const [error, setError] = useState("");

  const filterValidationError = useMemo(() => {
    if (!isValidDateInput(dateFrom.trim())) return "Date From must be YYYY-MM-DD";
    if (!isValidDateInput(dateTo.trim())) return "Date To must be YYYY-MM-DD";
    if (dateFrom && dateTo && dateFrom > dateTo) return "Date From must be before Date To";
    return "";
  }, [dateFrom, dateTo]);

  const summaryStats = useMemo(() => {
    const completedCount = items.filter((item) => String(item.status).toLowerCase() === "completed").length;
    const totalDuration = items.reduce((acc, item) => acc + (item.duration_seconds || 0), 0);
    const avgDuration = items.length ? Math.round(totalDuration / items.length) : 0;
    return {
      count: items.length,
      completedCount,
      avgDuration,
    };
  }, [items]);

  const fetchMeetings = async (nextPage = 1, replace = true) => {
    if (filterValidationError) {
      setError(filterValidationError);
      setLoading(false);
      setLoadingMore(false);
      return;
    }

    const params = {
      page: nextPage,
      page_size: PAGE_SIZE,
    };
    const query = search.trim();
    if (query) params.search = query;
    if (dateFrom.trim()) params.date_from = dateFrom.trim();
    if (dateTo.trim()) params.date_to = dateTo.trim();

    try {
      if (replace) setLoading(true);
      else setLoadingMore(true);
      setError("");

      const data = await getMeetingHistory(params);
      const incoming = data.items || [];

      if (replace && incoming.length === 0) {
        setItems(MOCK_MEETINGS);
        setTotal(MOCK_MEETINGS.length);
        setPage(1);
        setHasMore(false);
        setIsDemoMode(true);
        return;
      }

      setIsDemoMode(false);
      setItems((prev) => (replace ? incoming : [...prev, ...incoming]));
      setPage(data.page || nextPage);
      setTotal(data.total || 0);
      setHasMore(Boolean(data.has_more));
    } catch (err) {
      // Fall back to mock cards so UI remains useful when backend is down.
      setItems(MOCK_MEETINGS);
      setTotal(MOCK_MEETINGS.length);
      setPage(1);
      setHasMore(false);
      setIsDemoMode(true);
      setError(err?.response?.data?.detail || "Backend unavailable. Showing demo meeting history.");
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchMeetings(1, true);
    }, 350);
    return () => clearTimeout(timer);
  }, [search, dateFrom, dateTo]);

  const loadMore = () => {
    if (!hasMore || loadingMore || loading) return;
    fetchMeetings(page + 1, false);
  };

  const onDeleteMeeting = (meetingId) => {
    Alert.alert("Delete Meeting", "Are you sure you want to delete this meeting?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            setDeletingId(meetingId);
            await deleteMeeting(meetingId);
            await fetchMeetings(1, true);
          } catch (err) {
            setError(err?.response?.data?.detail || "Could not delete meeting.");
          } finally {
            setDeletingId("");
          }
        },
      },
    ]);
  };

  const renderItem = ({ item }) => (
    <View style={styles.meetingCard}>
      <View style={styles.meetingHeader}>
        <Text style={styles.meetingTitle} numberOfLines={1}>
          {item.title || "Untitled Meeting"}
        </Text>
        <Text style={styles.statusText}>{item.status}</Text>
      </View>
      <Text style={styles.metaText}>
        {new Date(item.created_at).toLocaleString()}
      </Text>
      <Text style={styles.metaText}>Duration: {formatDuration(item.duration_seconds)}</Text>
      <View style={styles.actionRow}>
        <TouchableOpacity
          style={styles.openButton}
          onPress={() => navigation.navigate("MeetingSummary", { meetingId: item.meeting_id })}
        >
          <Text style={styles.openButtonText}>Open Summary</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => onDeleteMeeting(item.meeting_id)}
            disabled={deletingId === item.meeting_id || isDemoMode}
        >
          {deletingId === item.meeting_id ? (
            <ActivityIndicator color="#ffd9df" size="small" />
          ) : (
            <>
              <Ionicons name="trash-outline" size={14} color="#ffd9df" />
              <Text style={styles.deleteButtonText}>{isDemoMode ? "Demo" : "Delete"}</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderPolishedItem = ({ item, index }) => {
    const tone = getStatusTone(item.status);
    return (
      <View style={[styles.meetingCard, index === 0 && styles.firstCard]}>
        <View style={styles.meetingHeader}>
          <View style={styles.titleWrap}>
            <Text style={styles.meetingTitle} numberOfLines={1}>
              {item.title || "Untitled Meeting"}
            </Text>
            <Text style={styles.previewText} numberOfLines={2}>
              {item.transcript_preview || "Summary preview will appear here."}
            </Text>
          </View>
          <View style={[styles.statusPill, { backgroundColor: tone.bg, borderColor: tone.border }]}>
            <Ionicons name={tone.icon} size={12} color={tone.text} />
            <Text style={[styles.statusText, { color: tone.text }]}>{item.status || "unknown"}</Text>
          </View>
        </View>

        <View style={styles.metaGrid}>
          <View style={styles.metaChip}>
            <Ionicons name="calendar-outline" size={13} color="#9bc2ff" />
            <Text style={styles.metaText}>{formatFriendlyDate(item.created_at)}</Text>
          </View>
          <View style={styles.metaChip}>
            <Ionicons name="time-outline" size={13} color="#9bc2ff" />
            <Text style={styles.metaText}>{formatDuration(item.duration_seconds)}</Text>
          </View>
        </View>

        <View style={styles.actionRow}>
          <TouchableOpacity
            style={styles.openButton}
            onPress={() => navigation.navigate("MeetingSummary", { meetingId: item.meeting_id })}
          >
            <Ionicons name="document-text-outline" size={14} color="#baf5f2" />
            <Text style={styles.openButtonText}>Open Summary</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.deleteButton, isDemoMode && styles.demoDeleteButton]}
            onPress={() => onDeleteMeeting(item.meeting_id)}
            disabled={deletingId === item.meeting_id || isDemoMode}
          >
            {deletingId === item.meeting_id ? (
              <ActivityIndicator color="#ffd9df" size="small" />
            ) : (
              <>
                <Ionicons name={isDemoMode ? "sparkles-outline" : "trash-outline"} size={14} color="#ffd9df" />
                <Text style={styles.deleteButtonText}>{isDemoMode ? "Demo Mode" : "Delete"}</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={["#1a1a2e", "#16213e", "#0f3460"]} style={styles.gradient}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.navigate("Home")}>
            <Ionicons name="arrow-back" size={18} color="#fff" />
            <Text style={styles.backText}>Home</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Meeting History</Text>
          <View style={{ width: 56 }} />
        </View>

        <View style={styles.filterCard}>
          <TextInput
            style={styles.input}
            placeholder="Search title or transcript"
            placeholderTextColor="#8494ba"
            value={search}
            onChangeText={setSearch}
          />
          <View style={styles.filterRow}>
            <TextInput
              style={[styles.input, styles.halfInput]}
              placeholder="From (YYYY-MM-DD)"
              placeholderTextColor="#8494ba"
              value={dateFrom}
              onChangeText={setDateFrom}
              autoCapitalize="none"
            />
            <TextInput
              style={[styles.input, styles.halfInput]}
              placeholder="To (YYYY-MM-DD)"
              placeholderTextColor="#8494ba"
              value={dateTo}
              onChangeText={setDateTo}
              autoCapitalize="none"
            />
          </View>
          <Text style={styles.totalText}>{total} meetings found</Text>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{summaryStats.count}</Text>
            <Text style={styles.statLabel}>Visible</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{summaryStats.completedCount}</Text>
            <Text style={styles.statLabel}>Completed</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{formatDuration(summaryStats.avgDuration)}</Text>
            <Text style={styles.statLabel}>Avg Duration</Text>
          </View>
        </View>

        {isDemoMode ? (
          <View style={styles.demoBanner}>
            <Ionicons name="flask-outline" size={14} color="#ffdc8a" />
            <Text style={styles.demoBannerText}>Demo data enabled for showcase</Text>
          </View>
        ) : null}

        {loading ? (
          <View style={styles.centerBox}>
            <ActivityIndicator color="#fff" />
            <Text style={styles.infoText}>Loading history...</Text>
          </View>
        ) : error && !isDemoMode ? (
          <View style={styles.centerBox}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : (
          <FlatList
            data={items}
            keyExtractor={(item) => item.meeting_id}
            renderItem={renderPolishedItem}
            contentContainerStyle={styles.listContent}
            ListEmptyComponent={
              <View style={styles.centerBox}>
                <Text style={styles.infoText}>No meetings found for current filters.</Text>
              </View>
            }
            ListFooterComponent={
              hasMore ? (
                <TouchableOpacity style={styles.loadMoreButton} onPress={loadMore} disabled={loadingMore}>
                  {loadingMore ? (
                    <ActivityIndicator color="#032325" size="small" />
                  ) : (
                    <Text style={styles.loadMoreText}>Load More</Text>
                  )}
                </TouchableOpacity>
              ) : null
            }
          />
        )}
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  gradient: { flex: 1, paddingTop: 54, paddingHorizontal: 16, paddingBottom: 12 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  title: { color: "#fff", fontSize: 20, fontWeight: "800" },
  backButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(255,255,255,0.1)",
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 10,
  },
  backText: { color: "#fff", fontWeight: "600" },
  filterCard: {
    backgroundColor: "rgba(255,255,255,0.06)",
    borderColor: "rgba(255,255,255,0.1)",
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
    marginBottom: 10,
    gap: 8,
  },
  filterRow: { flexDirection: "row", gap: 8 },
  input: {
    backgroundColor: "rgba(8, 14, 32, 0.62)",
    borderColor: "rgba(255,255,255,0.14)",
    borderWidth: 1,
    borderRadius: 10,
    color: "#fff",
    paddingHorizontal: 10,
    paddingVertical: 9,
    fontSize: 13,
  },
  halfInput: { flex: 1 },
  totalText: { color: "#a5b3d4", fontSize: 12 },
  statsRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 10,
  },
  statCard: {
    flex: 1,
    backgroundColor: "rgba(19, 26, 50, 0.82)",
    borderColor: "rgba(129, 154, 220, 0.22)",
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 8,
    alignItems: "center",
  },
  statValue: { color: "#f0f4ff", fontSize: 15, fontWeight: "800" },
  statLabel: { color: "#9fb1d8", fontSize: 11, marginTop: 2 },
  demoBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(255, 193, 77, 0.14)",
    borderColor: "rgba(255, 193, 77, 0.35)",
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 10,
    marginBottom: 10,
  },
  demoBannerText: { color: "#ffe6b2", fontSize: 12, fontWeight: "600" },
  listContent: { paddingBottom: 22, gap: 10 },
  meetingCard: {
    backgroundColor: "rgba(12, 20, 43, 0.86)",
    borderColor: "rgba(157, 179, 241, 0.18)",
    borderWidth: 1,
    borderRadius: 16,
    padding: 13,
  },
  firstCard: {
    shadowColor: "#34c780",
    shadowOpacity: Platform.OS === "web" ? 0 : 0.15,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 5 },
  },
  meetingHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 8,
    gap: 10,
  },
  titleWrap: { flex: 1, gap: 5 },
  meetingTitle: { color: "#fff", fontWeight: "700", flex: 1, fontSize: 15 },
  previewText: { color: "#a8b8dc", fontSize: 12, lineHeight: 17 },
  statusPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  statusText: {
    fontSize: 11,
    textTransform: "capitalize",
    fontWeight: "700",
  },
  metaGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  metaChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "rgba(37, 57, 99, 0.42)",
    borderColor: "rgba(151, 178, 244, 0.2)",
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 5,
    paddingHorizontal: 8,
  },
  metaText: { color: "#b7c4e3", fontSize: 11 },
  actionRow: {
    marginTop: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 8,
  },
  openButton: {
    flex: 1,
    backgroundColor: "rgba(8, 189, 189, 0.2)",
    borderColor: "rgba(8, 189, 189, 0.45)",
    borderWidth: 1,
    borderRadius: 10,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
    paddingVertical: 8,
  },
  openButtonText: {
    color: "#baf5f2",
    fontWeight: "700",
    fontSize: 12,
  },
  deleteButton: {
    minWidth: 88,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: "rgba(255, 76, 109, 0.2)",
    borderColor: "rgba(255, 76, 109, 0.45)",
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  demoDeleteButton: {
    borderColor: "rgba(255, 205, 112, 0.4)",
    backgroundColor: "rgba(255, 205, 112, 0.15)",
  },
  deleteButtonText: {
    color: "#ffd9df",
    fontWeight: "700",
    fontSize: 12,
  },
  centerBox: { padding: 22, alignItems: "center" },
  infoText: { color: "#b7c4e3", marginTop: 8, textAlign: "center" },
  errorText: { color: "#ffb0bb", textAlign: "center" },
  loadMoreButton: {
    marginTop: 6,
    backgroundColor: "#08bdbd",
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: "center",
  },
  loadMoreText: { color: "#032325", fontWeight: "700" },
});
