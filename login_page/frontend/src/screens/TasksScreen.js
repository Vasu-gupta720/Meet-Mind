import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";

export default function TasksScreen({ navigation }) {
  const [tasks, setTasks] = useState([
    {
      id: "t1",
      title: "Finalize launch checklist",
      owner: "Manager",
      status: "pending",
      due: "Today",
    },
    {
      id: "t2",
      title: "Patch chatbot response handling",
      owner: "Employee",
      status: "in_progress",
      due: "Tomorrow",
    },
    {
      id: "t3",
      title: "Share sprint summary",
      owner: "Manager",
      status: "done",
      due: "Done",
    },
    {
      id: "t4",
      title: "Review analytics edge cases",
      owner: "Employee",
      status: "pending",
      due: "This week",
    },
  ]);

  const grouped = useMemo(() => {
    return {
      pending: tasks.filter((t) => t.status === "pending"),
      in_progress: tasks.filter((t) => t.status === "in_progress"),
      done: tasks.filter((t) => t.status === "done"),
    };
  }, [tasks]);

  const cycleStatus = (taskId) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== taskId) return t;
        if (t.status === "pending") return { ...t, status: "in_progress", due: "In progress" };
        if (t.status === "in_progress") return { ...t, status: "done", due: "Done" };
        return { ...t, status: "pending", due: "Today" };
      })
    );
  };

  const Stat = ({ label, value, color }) => (
    <View style={styles.statCard}>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );

  const TaskRow = ({ item, accent }) => (
    <TouchableOpacity
      style={styles.taskRow}
      onPress={() => cycleStatus(item.id)}
      activeOpacity={0.82}
    >
      <View style={[styles.taskDot, { backgroundColor: accent }]} />
      <View style={styles.taskBody}>
        <Text style={styles.taskTitle}>{item.title}</Text>
        <Text style={styles.taskMeta}>{item.owner} • {item.due}</Text>
      </View>
      <Ionicons
        name={item.status === "done" ? "checkmark-circle" : "ellipse-outline"}
        size={22}
        color={item.status === "done" ? "#2ed573" : "#8ea2ba"}
      />
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#161a2a" />
      <LinearGradient
        colors={["#161a2a", "#1d2842", "#12355b"]}
        style={styles.gradient}
      >
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name="chevron-back" size={28} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.title}>Tasks</Text>
          <View style={{ width: 28 }} />
        </View>

        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.statsRow}>
            <Stat label="Pending" value={grouped.pending.length} color="#ffa502" />
            <Stat label="Doing" value={grouped.in_progress.length} color="#70a1ff" />
            <Stat label="Done" value={grouped.done.length} color="#2ed573" />
          </View>

          <View style={styles.block}>
            <Text style={styles.blockTitle}>Pending</Text>
            {grouped.pending.map((item) => (
              <TaskRow key={item.id} item={item} accent="#ffa502" />
            ))}
            {grouped.pending.length === 0 ? <Text style={styles.empty}>No pending tasks</Text> : null}
          </View>

          <View style={styles.block}>
            <Text style={styles.blockTitle}>In Progress</Text>
            {grouped.in_progress.map((item) => (
              <TaskRow key={item.id} item={item} accent="#70a1ff" />
            ))}
            {grouped.in_progress.length === 0 ? <Text style={styles.empty}>No active tasks</Text> : null}
          </View>

          <View style={styles.block}>
            <Text style={styles.blockTitle}>Completed</Text>
            {grouped.done.map((item) => (
              <TaskRow key={item.id} item={item} accent="#2ed573" />
            ))}
            {grouped.done.length === 0 ? <Text style={styles.empty}>No completed tasks</Text> : null}
          </View>
        </ScrollView>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    paddingTop: 58,
    paddingBottom: 14,
  },
  title: {
    color: "#fff",
    fontSize: 24,
    fontWeight: "800",
  },
  content: {
    paddingHorizontal: 18,
    paddingBottom: 28,
    gap: 14,
  },
  statsRow: {
    flexDirection: "row",
    gap: 10,
  },
  statCard: {
    flex: 1,
    backgroundColor: "rgba(255,255,255,0.08)",
    borderColor: "rgba(255,255,255,0.11)",
    borderWidth: 1,
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: "center",
  },
  statValue: {
    fontSize: 24,
    fontWeight: "900",
  },
  statLabel: {
    color: "#9fb1c7",
    fontSize: 11,
    fontWeight: "700",
    marginTop: 2,
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },
  block: {
    backgroundColor: "rgba(255,255,255,0.06)",
    borderColor: "rgba(255,255,255,0.10)",
    borderWidth: 1,
    borderRadius: 16,
    padding: 12,
    gap: 8,
  },
  blockTitle: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "800",
    marginBottom: 2,
  },
  taskRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(17,24,39,0.36)",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.09)",
    paddingVertical: 10,
    paddingHorizontal: 10,
    gap: 10,
  },
  taskDot: {
    width: 8,
    height: 8,
    borderRadius: 8,
  },
  taskBody: {
    flex: 1,
  },
  taskTitle: {
    color: "#edf3ff",
    fontSize: 13,
    fontWeight: "700",
  },
  taskMeta: {
    color: "#8ea2ba",
    fontSize: 11,
    marginTop: 2,
  },
  empty: {
    color: "#8ea2ba",
    fontSize: 12,
    paddingVertical: 6,
  },
});
