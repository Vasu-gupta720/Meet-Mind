import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  StatusBar,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { getMeetings, seedDemoMeetings } from "../services/api";

function formatHours(minutes) {
  const total = Number(minutes || 0);
  if (total >= 60) {
    return `${(total / 60).toFixed(1)}h`;
  }
  return `${total}m`;
}

function getDayName(dateValue) {
  return new Date(dateValue).toLocaleDateString("en-US", { weekday: "short" });
}

function getDateKey(dateValue) {
  const date = new Date(dateValue);
  return date.toISOString().slice(0, 10);
}

const statusColors = {
  completed: "#2ed573",
  in_progress: "#ffa502",
  active: "#ffa502",
};

export default function InsightsScreen({ navigation }) {
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [tasks, setTasks] = useState([
    {
      id: "t1",
      title: "Send summary to client",
      assignee: "Priya",
      due: "Today",
      priority: "High",
      completed: true,
    },
    {
      id: "t2",
      title: "Review onboarding checklist",
      assignee: "Arjun",
      due: "Tomorrow",
      priority: "Medium",
      completed: false,
    },
    {
      id: "t3",
      title: "Update roadmap with decisions",
      assignee: "Ravi",
      due: "Fri",
      priority: "High",
      completed: false,
    },
    {
      id: "t4",
      title: "Draft project follow-up note",
      assignee: "Priya",
      due: "Fri",
      priority: "Low",
      completed: true,
    },
    {
      id: "t5",
      title: "Confirm budget approval",
      assignee: "Arjun",
      due: "Mon",
      priority: "High",
      completed: false,
    },
  ]);
  const [error, setError] = useState("");

  const loadMeetings = useCallback(async () => {
    try {
      setError("");
      const data = await getMeetings(null, 0, 200);
      setMeetings(data);
    } catch (err) {
      setError(err?.response?.data?.detail || "Failed to load insights");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMeetings();
  }, [loadMeetings]);

  const handleSeedDemo = async () => {
    try {
      setSeeding(true);
      const result = await seedDemoMeetings();
      if (result?.created) {
        Alert.alert("Demo data ready", `${result.created} fake meetings were added.`);
      } else {
        Alert.alert("Demo data", result?.message || "Demo meetings already exist.");
      }
      await loadMeetings();
    } catch (err) {
      Alert.alert("Error", err?.response?.data?.detail || "Could not create demo meetings");
    } finally {
      setSeeding(false);
    }
  };

  const metrics = useMemo(() => {
    const totalMeetings = meetings.length;
    const completedMeetings = meetings.filter((meeting) => meeting.status === "completed").length;
    const inProgressMeetings = meetings.filter((meeting) => meeting.status === "in_progress").length;
    const totalMinutes = meetings.reduce((sum, meeting) => sum + Number(meeting.duration_seconds || 0) / 60, 0);
    const averageMinutes = totalMeetings ? totalMinutes / totalMeetings : 0;
    const uniqueRooms = new Set(meetings.map((meeting) => meeting.room_id)).size;

    const byDay = meetings.reduce((accumulator, meeting) => {
      const key = getDateKey(meeting.started_at);
      accumulator[key] = (accumulator[key] || 0) + 1;
      return accumulator;
    }, {});

    const topDayEntry = Object.entries(byDay).sort((a, b) => b[1] - a[1])[0];
    const topDayLabel = topDayEntry ? getDayName(topDayEntry[0]) : "N/A";

    const roomCounts = meetings.reduce((accumulator, meeting) => {
      const key = meeting.room_id || "unknown";
      accumulator[key] = (accumulator[key] || 0) + 1;
      return accumulator;
    }, {});

    const topRoomEntry = Object.entries(roomCounts).sort((a, b) => b[1] - a[1])[0];
    const topRoomLabel = topRoomEntry ? topRoomEntry[0] : "N/A";

    const dayBars = Object.entries(byDay)
      .sort((a, b) => new Date(a[0]) - new Date(b[0]))
      .slice(-7)
      .map(([dateKey, count]) => ({
        label: getDayName(dateKey),
        value: count,
      }));

    const statusCounts = meetings.reduce((accumulator, meeting) => {
      const key = meeting.status || "unknown";
      accumulator[key] = (accumulator[key] || 0) + 1;
      return accumulator;
    }, {});

    const streak = meetings.length
      ? Math.max(
          ...Object.values(byDay).map((count) => count),
          0
        )
      : 0;

    return {
      totalMeetings,
      completedMeetings,
      inProgressMeetings,
      totalMinutes,
      averageMinutes,
      uniqueRooms,
      topDayLabel,
      topRoomLabel,
      dayBars,
      statusCounts,
      completionRate: totalMeetings ? Math.round((completedMeetings / totalMeetings) * 100) : 0,
      streak,
    };
  }, [meetings]);

  const maxBarValue = Math.max(1, ...metrics.dayBars.map((item) => item.value || 0));
  const taskCompletionRate = useMemo(() => {
    if (!tasks.length) return 0;
    return Math.round((tasks.filter((task) => task.completed).length / tasks.length) * 100);
  }, [tasks]);

  const taskGraph = useMemo(() => {
    const grouped = tasks.reduce((accumulator, task) => {
      const assignee = task.assignee || "Unassigned";
      if (!accumulator[assignee]) {
        accumulator[assignee] = { done: 0, pending: 0 };
      }
      if (task.completed) {
        accumulator[assignee].done += 1;
      } else {
        accumulator[assignee].pending += 1;
      }
      return accumulator;
    }, {});

    return Object.entries(grouped).map(([assignee, counts]) => ({
      assignee,
      done: counts.done,
      pending: counts.pending,
      total: counts.done + counts.pending,
    }));
  }, [tasks]);

  const maxTaskBarValue = Math.max(1, ...taskGraph.map((item) => item.total || 0));

  const handleBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
      return;
    }
    navigation.navigate("Home");
  };

  const toggleTask = (taskId) => {
    setTasks((current) =>
      current.map((task) =>
        task.id === taskId ? { ...task, completed: !task.completed } : task
      )
    );
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <LinearGradient colors={["#1a1a2e", "#16213e", "#0f3460"]} style={styles.gradient}>
          <View style={styles.centerContent}>
            <ActivityIndicator size="large" color="#70a1ff" />
            <Text style={styles.loadingText}>Loading insights...</Text>
          </View>
        </LinearGradient>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1a1a2e" />
      <LinearGradient colors={["#1a1a2e", "#16213e", "#0f3460"]} style={styles.gradient}>
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <TouchableOpacity style={styles.backButton} onPress={handleBack}>
              <Ionicons name="arrow-back" size={22} color="white" />
            </TouchableOpacity>
            <View style={styles.headerTitleBlock}>
              <Text style={styles.title}>Insights</Text>
              <Text style={styles.subtitle}>Performance and activity from your meeting records</Text>
            </View>
          </View>
          <View style={styles.headerActions}>
            <TouchableOpacity style={styles.chatButton} onPress={() => navigation.navigate("Chatbot")}>
              <Ionicons name="chatbubbles" size={18} color="white" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.seedButton} onPress={handleSeedDemo} disabled={seeding}>
              {seeding ? <ActivityIndicator color="white" /> : <Ionicons name="sparkles" size={20} color="white" />}
            </TouchableOpacity>
          </View>
        </View>

        {error ? (
          <View style={styles.errorBanner}>
            <Ionicons name="alert-circle" size={18} color="#ff6b6b" />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          <View style={styles.metricGrid}>
            <MetricCard label="Meetings" value={String(metrics.totalMeetings)} icon="calendar" color="#70a1ff" />
            <MetricCard label="Completed" value={String(metrics.completedMeetings)} icon="checkmark-circle" color="#2ed573" />
            <MetricCard label="Avg Duration" value={formatHours(Math.round(metrics.averageMinutes))} icon="time" color="#ffa502" />
            <MetricCard label="Rooms" value={String(metrics.uniqueRooms)} icon="grid" color="#e94560" />
          </View>

          <View style={styles.heroCard}>
            <Text style={styles.heroTitle}>Task completion</Text>
            <Text style={styles.heroText}>
              Demo assigned tasks are tracked here. Tick the checkboxes to mark a task done and watch the completion graph update instantly.
            </Text>
            <View style={styles.heroRow}>
              <View style={styles.heroChip}>
                <Text style={styles.heroChipLabel}>Done</Text>
                <Text style={styles.heroChipValue}>{taskCompletionRate}%</Text>
              </View>
              <View style={styles.heroChip}>
                <Text style={styles.heroChipLabel}>Open</Text>
                <Text style={styles.heroChipValue}>{tasks.length - tasks.filter((task) => task.completed).length}</Text>
              </View>
            </View>
          </View>

          <View style={styles.heroCard}>
            <Text style={styles.heroTitle}>Meeting health</Text>
            <Text style={styles.heroText}>
              {metrics.completionRate}% of records are completed, with the busiest day landing on {metrics.topDayLabel}.
            </Text>
            <View style={styles.heroRow}>
              <View style={styles.heroChip}>
                <Text style={styles.heroChipLabel}>Completion</Text>
                <Text style={styles.heroChipValue}>{metrics.completionRate}%</Text>
              </View>
              <View style={styles.heroChip}>
                <Text style={styles.heroChipLabel}>Peak day</Text>
                <Text style={styles.heroChipValue}>{metrics.topDayLabel}</Text>
              </View>
            </View>
          </View>

          <View style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Meeting activity</Text>
              <Text style={styles.sectionMeta}>Last 7 recorded days</Text>
            </View>
            {metrics.dayBars.length === 0 ? (
              <Text style={styles.emptyText}>No meeting activity to chart yet.</Text>
            ) : (
              <View style={styles.barChart}>
                {metrics.dayBars.map((item) => (
                  <View key={`${item.label}-${item.value}`} style={styles.barColumn}>
                    <View style={styles.barTrack}>
                      <View
                        style={[
                          styles.barFill,
                          { height: `${(item.value / maxBarValue) * 100}%` },
                        ]}
                      />
                    </View>
                    <Text style={styles.barValue}>{item.value}</Text>
                    <Text style={styles.barLabel}>{item.label}</Text>
                  </View>
                ))}
              </View>
            )}
          </View>

          <View style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Status breakdown</Text>
              <Text style={styles.sectionMeta}>{metrics.totalMeetings} total</Text>
            </View>
            <View style={styles.statusList}>
              {Object.entries(metrics.statusCounts).length === 0 ? (
                <Text style={styles.emptyText}>No status data yet.</Text>
              ) : (
                Object.entries(metrics.statusCounts).map(([status, count]) => (
                  <View key={status} style={styles.statusRow}>
                    <View style={styles.statusLabelRow}>
                      <View style={[styles.statusDot, { backgroundColor: statusColors[status] || "#70a1ff" }]} />
                      <Text style={styles.statusLabel}>{status}</Text>
                    </View>
                    <Text style={styles.statusValue}>{count}</Text>
                  </View>
                ))
              )}
            </View>
          </View>

          <View style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Assigned tasks</Text>
              <Text style={styles.sectionMeta}>{tasks.length} demo tasks</Text>
            </View>

            <View style={styles.taskList}>
              {tasks.map((task) => (
                <TouchableOpacity
                  key={task.id}
                  style={[styles.taskCard, task.completed && styles.taskCardCompleted]}
                  onPress={() => toggleTask(task.id)}
                  activeOpacity={0.85}
                >
                  <View style={styles.taskLeft}>
                    <View style={[styles.taskCheck, task.completed && styles.taskCheckDone]}>
                      <Ionicons
                        name={task.completed ? "checkmark" : "ellipse-outline"}
                        size={18}
                        color={task.completed ? "#0f172a" : "#8ea0c8"}
                      />
                    </View>
                    <View style={styles.taskTextWrap}>
                      <Text style={[styles.taskTitle, task.completed && styles.taskTitleDone]} numberOfLines={1}>
                        {task.title}
                      </Text>
                      <Text style={styles.taskMeta}>
                        Assigned to {task.assignee} · Due {task.due}
                      </Text>
                    </View>
                  </View>
                  <View style={[styles.priorityPill, task.priority === "High" ? styles.priorityHigh : task.priority === "Medium" ? styles.priorityMedium : styles.priorityLow]}>
                    <Text style={styles.priorityText}>{task.priority}</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Task completion graph</Text>
              <Text style={styles.sectionMeta}>By assignee</Text>
            </View>

            <View style={styles.taskChart}>
              {taskGraph.map((item) => (
                <View key={item.assignee} style={styles.taskChartRow}>
                  <Text style={styles.taskChartLabel}>{item.assignee}</Text>
                  <View style={styles.taskBarTrack}>
                    <View style={[styles.taskBarPending, { width: `${(item.pending / maxTaskBarValue) * 100}%` }]} />
                    <View style={[styles.taskBarDone, { width: `${(item.done / maxTaskBarValue) * 100}%` }]} />
                  </View>
                  <Text style={styles.taskChartValue}>{item.done}/{item.total}</Text>
                </View>
              ))}
            </View>
          </View>

          <View style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Insights highlights</Text>
            </View>
            <InsightLine icon="layers" text={`Most used room: ${metrics.topRoomLabel}`} />
            <InsightLine icon="trending-up" text={`Current streak: ${metrics.streak} meeting(s) on the busiest day`} />
            <InsightLine icon="stats-chart" text={`Average meeting duration: ${Math.round(metrics.averageMinutes)} minute(s)`} />
            <InsightLine icon="people" text={`In-progress meetings: ${metrics.inProgressMeetings}`} />
          </View>

          <TouchableOpacity style={styles.secondaryButton} onPress={() => navigation.navigate("Records") }>
            <Text style={styles.secondaryButtonText}>Open Records</Text>
          </TouchableOpacity>
        </ScrollView>
      </LinearGradient>
    </View>
  );
}

function MetricCard({ label, value, icon, color }) {
  return (
    <View style={styles.metricCard}>
      <View style={[styles.metricIcon, { backgroundColor: `${color}20` }]}>
        <Ionicons name={icon} size={18} color={color} />
      </View>
      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.metricLabel}>{label}</Text>
    </View>
  );
}

function InsightLine({ icon, text }) {
  return (
    <View style={styles.insightRow}>
      <View style={styles.insightIcon}>
        <Ionicons name={icon} size={16} color="#70a1ff" />
      </View>
      <Text style={styles.insightText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  gradient: { flex: 1, paddingHorizontal: 16, paddingTop: 54, paddingBottom: 14 },
  centerContent: { flex: 1, justifyContent: "center", alignItems: "center" },
  loadingText: { color: "#8892b0", marginTop: 12, fontSize: 16 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 16 },
  headerLeft: { flexDirection: "row", alignItems: "center", flex: 1 },
  headerActions: { flexDirection: "row", alignItems: "center", gap: 10 },
  headerTitleBlock: { flexShrink: 1 },
  title: { color: "white", fontSize: 28, fontWeight: "800" },
  subtitle: { color: "#8892b0", marginTop: 4, fontSize: 13, maxWidth: 260 },
  backButton: { width: 42, height: 42, borderRadius: 21, backgroundColor: "rgba(255,255,255,0.08)", justifyContent: "center", alignItems: "center", marginRight: 12 },
  chatButton: { width: 46, height: 46, borderRadius: 23, backgroundColor: "rgba(155,89,182,0.22)", justifyContent: "center", alignItems: "center" },
  seedButton: { width: 46, height: 46, borderRadius: 23, backgroundColor: "#e94560", justifyContent: "center", alignItems: "center" },
  errorBanner: { flexDirection: "row", alignItems: "center", backgroundColor: "rgba(255,107,107,0.12)", borderLeftWidth: 4, borderLeftColor: "#ff6b6b", borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10, marginBottom: 12 },
  errorText: { color: "#ff6b6b", marginLeft: 8, flex: 1 },
  scrollContent: { paddingBottom: 18 },
  metricGrid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", gap: 12 },
  metricCard: { width: "48%", backgroundColor: "rgba(255,255,255,0.06)", borderWidth: 1, borderColor: "rgba(255,255,255,0.1)", borderRadius: 16, padding: 14, marginBottom: 12 },
  metricIcon: { width: 34, height: 34, borderRadius: 17, justifyContent: "center", alignItems: "center", marginBottom: 12 },
  metricValue: { color: "white", fontSize: 22, fontWeight: "800" },
  metricLabel: { color: "#8892b0", fontSize: 12, marginTop: 4 },
  heroCard: { backgroundColor: "rgba(110,161,255,0.12)", borderColor: "rgba(110,161,255,0.2)", borderWidth: 1, borderRadius: 18, padding: 16, marginBottom: 12 },
  heroTitle: { color: "white", fontSize: 18, fontWeight: "800", marginBottom: 8 },
  heroText: { color: "#d9e2f2", fontSize: 14, lineHeight: 22 },
  heroRow: { flexDirection: "row", gap: 10, marginTop: 14 },
  heroChip: { flex: 1, backgroundColor: "rgba(255,255,255,0.08)", borderRadius: 12, padding: 12 },
  heroChipLabel: { color: "#8892b0", fontSize: 11, marginBottom: 4 },
  heroChipValue: { color: "white", fontSize: 15, fontWeight: "700" },
  sectionCard: { backgroundColor: "rgba(255,255,255,0.05)", borderWidth: 1, borderColor: "rgba(255,255,255,0.08)", borderRadius: 18, padding: 16, marginBottom: 12 },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "baseline", marginBottom: 14 },
  sectionTitle: { color: "white", fontSize: 17, fontWeight: "800" },
  sectionMeta: { color: "#8892b0", fontSize: 12 },
  emptyText: { color: "#8892b0", fontSize: 13 },
  barChart: { flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", height: 180 },
  barColumn: { flex: 1, alignItems: "center", marginHorizontal: 3 },
  barTrack: { width: 18, height: 130, borderRadius: 999, backgroundColor: "rgba(255,255,255,0.08)", justifyContent: "flex-end", overflow: "hidden" },
  barFill: { width: "100%", borderRadius: 999, backgroundColor: "#70a1ff", minHeight: 6 },
  barValue: { color: "white", fontSize: 12, marginTop: 8 },
  barLabel: { color: "#8892b0", fontSize: 11, marginTop: 4 },
  statusList: { gap: 12 },
  statusRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  statusLabelRow: { flexDirection: "row", alignItems: "center" },
  statusDot: { width: 10, height: 10, borderRadius: 5, marginRight: 8 },
  statusLabel: { color: "#d9e2f2", fontSize: 14, textTransform: "capitalize" },
  statusValue: { color: "white", fontSize: 14, fontWeight: "700" },
  taskList: { gap: 10 },
  taskCard: { backgroundColor: "rgba(255,255,255,0.05)", borderColor: "rgba(255,255,255,0.08)", borderWidth: 1, borderRadius: 16, padding: 12, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  taskCardCompleted: { backgroundColor: "rgba(46,213,115,0.12)", borderColor: "rgba(46,213,115,0.24)" },
  taskLeft: { flexDirection: "row", alignItems: "center", flex: 1, paddingRight: 10 },
  taskCheck: { width: 30, height: 30, borderRadius: 15, borderWidth: 1, borderColor: "rgba(142,160,200,0.4)", justifyContent: "center", alignItems: "center", marginRight: 10, backgroundColor: "rgba(255,255,255,0.04)" },
  taskCheckDone: { backgroundColor: "#2ed573", borderColor: "#2ed573" },
  taskTextWrap: { flex: 1 },
  taskTitle: { color: "white", fontSize: 14, fontWeight: "700" },
  taskTitleDone: { color: "#d8ffe7", textDecorationLine: "line-through" },
  taskMeta: { color: "#8892b0", fontSize: 12, marginTop: 4 },
  priorityPill: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 6 },
  priorityHigh: { backgroundColor: "rgba(233,69,96,0.18)" },
  priorityMedium: { backgroundColor: "rgba(255,165,2,0.18)" },
  priorityLow: { backgroundColor: "rgba(112,161,255,0.18)" },
  priorityText: { color: "white", fontSize: 11, fontWeight: "700" },
  taskChart: { gap: 12 },
  taskChartRow: { flexDirection: "row", alignItems: "center" },
  taskChartLabel: { width: 72, color: "#d9e2f2", fontSize: 12, fontWeight: "700" },
  taskBarTrack: { flex: 1, height: 14, borderRadius: 999, backgroundColor: "rgba(255,255,255,0.08)", overflow: "hidden", flexDirection: "row" },
  taskBarPending: { height: "100%", backgroundColor: "rgba(255,165,2,0.75)" },
  taskBarDone: { height: "100%", backgroundColor: "rgba(46,213,115,0.9)" },
  taskChartValue: { width: 52, textAlign: "right", color: "white", fontSize: 12, fontWeight: "700", marginLeft: 10 },
  insightRow: { flexDirection: "row", alignItems: "center", marginBottom: 12 },
  insightIcon: { width: 28, height: 28, borderRadius: 14, backgroundColor: "rgba(112,161,255,0.14)", justifyContent: "center", alignItems: "center", marginRight: 10 },
  insightText: { color: "#d9e2f2", fontSize: 13, lineHeight: 20, flex: 1 },
  secondaryButton: { backgroundColor: "rgba(255,255,255,0.08)", borderRadius: 14, borderWidth: 1, borderColor: "rgba(255,255,255,0.1)", paddingVertical: 14, alignItems: "center", marginTop: 4 },
  secondaryButtonText: { color: "white", fontSize: 15, fontWeight: "700" },
});
