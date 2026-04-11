import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  StatusBar,
  TextInput,
  Modal,
  ScrollView,
  Alert,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { deleteMeeting, getMeetings, seedDemoMeetings } from "../services/api";

function formatDuration(seconds) {
  const total = Number(seconds || 0);
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const remainingSeconds = total % 60;

  if (hours > 0) {
    return `${hours}h ${minutes}m ${remainingSeconds}s`;
  }
  if (minutes > 0) {
    return `${minutes}m ${remainingSeconds}s`;
  }
  return `${remainingSeconds}s`;
}

function formatDate(value) {
  if (!value) return "Unknown";
  return new Date(value).toLocaleString();
}

const statusColors = {
  completed: "#2ed573",
  in_progress: "#ffa502",
  active: "#ffa502",
};

export default function RecordsScreen({ navigation }) {
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedMeeting, setSelectedMeeting] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [seedingDemo, setSeedingDemo] = useState(false);
  const [error, setError] = useState("");

  const fetchMeetings = useCallback(async () => {
    try {
      setError("");
      const data = await getMeetings(search.trim() || null, 0, 100);
      setMeetings(data);
    } catch (err) {
      setError(err?.response?.data?.detail || "Failed to load meeting records");
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    fetchMeetings();
  }, [fetchMeetings]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchMeetings().finally(() => setRefreshing(false));
  }, [fetchMeetings]);

  const filteredCount = useMemo(() => meetings.length, [meetings]);

  const handleBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
      return;
    }
    navigation.navigate("Home");
  };

  const handleSeedDemoMeetings = async () => {
    try {
      setSeedingDemo(true);
      const result = await seedDemoMeetings();
      Alert.alert("Demo data", result?.message || `${result?.created || 0} demo meetings ready.`);
      await fetchMeetings();
    } catch (err) {
      Alert.alert("Error", err?.response?.data?.detail || "Could not create demo meetings");
    } finally {
      setSeedingDemo(false);
    }
  };

  const handleDeleteMeeting = (meetingId) => {
    Alert.alert("Delete Record", "This will permanently delete the meeting record.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            setDeletingId(meetingId);
            await deleteMeeting(meetingId);
            setMeetings((current) => current.filter((item) => item.id !== meetingId));
            setShowDetailModal(false);
          } catch (err) {
            Alert.alert("Error", err?.response?.data?.detail || "Failed to delete record");
          } finally {
            setDeletingId(null);
          }
        },
      },
    ]);
  };

  const renderMeeting = ({ item }) => {
    const badgeColor = statusColors[item.status] || "#70a1ff";

    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => {
          setSelectedMeeting(item);
          setShowDetailModal(true);
        }}
      >
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle} numberOfLines={1}>
            {item.title || "Untitled Meeting"}
          </Text>
          <View style={[styles.statusBadge, { backgroundColor: `${badgeColor}20`, borderColor: badgeColor }]}> 
            <Text style={[styles.statusText, { color: badgeColor }]}>{item.status}</Text>
          </View>
        </View>

        <Text style={styles.metaText}>Room: {item.room_id}</Text>
        <Text style={styles.metaText}>Started: {formatDate(item.started_at)}</Text>
        <Text style={styles.metaText}>Duration: {formatDuration(item.duration_seconds)}</Text>

        <View style={styles.cardFooter}>
          <View style={styles.footerLeft}>
            <Ionicons name="time-outline" size={16} color="#8892b0" />
            <Text style={styles.footerText}>
              {item.ended_at ? `Ended ${formatDate(item.ended_at)}` : "In progress"}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color="#5a6380" />
        </View>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <LinearGradient colors={["#1a1a2e", "#16213e", "#0f3460"]} style={styles.gradient}>
          <View style={styles.centerContent}>
            <ActivityIndicator size="large" color="#e94560" />
            <Text style={styles.loadingText}>Loading records...</Text>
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
            <View>
            <Text style={styles.headerTitle}>Past Meetings</Text>
            <Text style={styles.headerSubtitle}>{filteredCount} saved records</Text>
          </View>
          </View>
          <View style={styles.headerActions}>
            <TouchableOpacity style={styles.demoButton} onPress={handleSeedDemoMeetings} disabled={seedingDemo}>
              {seedingDemo ? (
                <ActivityIndicator size="small" color="white" />
              ) : (
                <Ionicons name="sparkles" size={20} color="white" />
              )}
            </TouchableOpacity>
            <TouchableOpacity style={styles.addButton} onPress={() => navigation.navigate("MeetingRoom")}>
              <Ionicons name="videocam" size={24} color="white" />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.searchBar}>
          <Ionicons name="search" size={18} color="#8892b0" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by title or room"
            placeholderTextColor="#5a6380"
            value={search}
            onChangeText={setSearch}
            onSubmitEditing={fetchMeetings}
            returnKeyType="search"
          />
        </View>

        {error ? (
          <View style={styles.errorBanner}>
            <Ionicons name="alert-circle" size={18} color="#ff6b6b" />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        {meetings.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="document-text-outline" size={64} color="#5a6380" />
            <Text style={styles.emptyStateTitle}>No meeting records yet</Text>
            <Text style={styles.emptyStateDesc}>
              Join a meeting room first. Your past sessions will appear here.
            </Text>
          </View>
        ) : (
          <FlatList
            data={meetings}
            keyExtractor={(item) => item.id}
            renderItem={renderMeeting}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#e94560" />
            }
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          />
        )}
      </LinearGradient>

      <Modal visible={showDetailModal} transparent animationType="slide" onRequestClose={() => setShowDetailModal(false)}>
        {selectedMeeting ? (
          <View style={styles.modalOverlay}>
            <LinearGradient colors={["#1a1a2e", "#16213e", "#0f3460"]} style={styles.modalCard}>
              <View style={styles.modalHeader}>
                <TouchableOpacity onPress={() => setShowDetailModal(false)}>
                  <Ionicons name="close" size={28} color="white" />
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => handleDeleteMeeting(selectedMeeting.id)}
                  disabled={deletingId === selectedMeeting.id}
                >
                  {deletingId === selectedMeeting.id ? (
                    <ActivityIndicator color="#ff6b6b" />
                  ) : (
                    <Ionicons name="trash" size={24} color="#ff6b6b" />
                  )}
                </TouchableOpacity>
              </View>

              <ScrollView contentContainerStyle={styles.modalContent}>
                <Text style={styles.detailTitle}>{selectedMeeting.title}</Text>
                <Text style={styles.detailLine}>Room: {selectedMeeting.room_id}</Text>
                <Text style={styles.detailLine}>Status: {selectedMeeting.status}</Text>
                <Text style={styles.detailLine}>Started: {formatDate(selectedMeeting.started_at)}</Text>
                <Text style={styles.detailLine}>Ended: {selectedMeeting.ended_at ? formatDate(selectedMeeting.ended_at) : "Still running"}</Text>
                <Text style={styles.detailLine}>Duration: {formatDuration(selectedMeeting.duration_seconds)}</Text>
                <TouchableOpacity
                  style={styles.openRoomButton}
                  onPress={() => {
                    setShowDetailModal(false);
                    navigation.navigate("MeetingRoom");
                  }}
                >
                  <Text style={styles.openRoomButtonText}>Open Meeting Room</Text>
                </TouchableOpacity>
              </ScrollView>
            </LinearGradient>
          </View>
        ) : null}
      </Modal>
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
  backButton: { width: 42, height: 42, borderRadius: 21, backgroundColor: "rgba(255,255,255,0.08)", justifyContent: "center", alignItems: "center", marginRight: 12 },
  headerTitle: { color: "white", fontSize: 28, fontWeight: "800" },
  headerSubtitle: { color: "#8892b0", marginTop: 4, fontSize: 13 },
  addButton: { width: 46, height: 46, borderRadius: 23, backgroundColor: "#e94560", justifyContent: "center", alignItems: "center" },
  demoButton: { width: 46, height: 46, borderRadius: 23, backgroundColor: "#70a1ff", justifyContent: "center", alignItems: "center" },
  searchBar: { flexDirection: "row", alignItems: "center", backgroundColor: "rgba(255,255,255,0.06)", borderWidth: 1, borderColor: "rgba(255,255,255,0.1)", borderRadius: 14, paddingHorizontal: 12, marginBottom: 12 },
  searchInput: { flex: 1, color: "white", paddingVertical: 12, marginLeft: 8 },
  errorBanner: { flexDirection: "row", alignItems: "center", backgroundColor: "rgba(255,107,107,0.12)", borderLeftWidth: 4, borderLeftColor: "#ff6b6b", borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10, marginBottom: 12 },
  errorText: { color: "#ff6b6b", marginLeft: 8, flex: 1 },
  listContent: { paddingBottom: 12 },
  card: { backgroundColor: "#16213e", borderRadius: 14, padding: 14, marginBottom: 12, borderWidth: 1, borderColor: "rgba(255,255,255,0.08)" },
  cardHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 8 },
  cardTitle: { color: "white", fontSize: 16, fontWeight: "700", flex: 1, paddingRight: 10 },
  statusBadge: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  statusText: { fontSize: 11, fontWeight: "700", textTransform: "uppercase" },
  metaText: { color: "#8892b0", fontSize: 13, marginTop: 4 },
  cardFooter: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 12 },
  footerLeft: { flexDirection: "row", alignItems: "center", flex: 1 },
  footerText: { color: "#8892b0", marginLeft: 6, fontSize: 12, flex: 1 },
  emptyState: { flex: 1, justifyContent: "center", alignItems: "center", paddingHorizontal: 32 },
  emptyStateTitle: { color: "white", fontSize: 20, fontWeight: "700", marginTop: 16, textAlign: "center" },
  emptyStateDesc: { color: "#8892b0", fontSize: 14, marginTop: 8, textAlign: "center" },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.9)", paddingTop: 54 },
  modalCard: { flex: 1 },
  modalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: "#2a2a4a" },
  modalContent: { paddingHorizontal: 16, paddingVertical: 20 },
  detailTitle: { color: "white", fontSize: 24, fontWeight: "800", marginBottom: 16 },
  detailLine: { color: "#d9e2f2", fontSize: 15, marginBottom: 10, lineHeight: 22 },
  openRoomButton: { backgroundColor: "#e94560", borderRadius: 12, paddingVertical: 14, alignItems: "center", marginTop: 18 },
  openRoomButtonText: { color: "white", fontWeight: "700", fontSize: 16 },
});
