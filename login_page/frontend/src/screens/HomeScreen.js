import React, { useState, useEffect, useRef, useContext } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  StatusBar,
  Alert,
  ScrollView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { getProfile, startMeeting, getTaskBoard } from "../services/api";
import { removeToken } from "../utils/storage";
import CustomDrawer from "../components/CustomDrawer";
import { ThemeContext } from "../context/ThemeContext";

export default function HomeScreen({ navigation }) {
  const { isDarkMode } = useContext(ThemeContext);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [taskStats, setTaskStats] = useState({ total: 10, done: 0 });

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    loadUserData();
    fetchTasks();
  }, []);

  useEffect(() => {
    if (user) {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 600,
          useNativeDriver: true,
        }),
      ]).start();
      
      const completionFraction = taskStats.total > 0 ? (taskStats.done / taskStats.total) * 100 : 0;
      Animated.timing(progressAnim, {
        toValue: completionFraction,
        duration: 1000,
        useNativeDriver: false, // width animation doesn't support native driver easily
      }).start();
    }
  }, [user, taskStats]);

  const loadUserData = async () => {
    try {
      const profileData = await getProfile();
      setUser(profileData);
    } catch {
      await removeToken();
      navigation.replace("Login");
    } finally {
      setLoading(false);
    }
  };

  const fetchTasks = async () => {
    try {
      const data = await getTaskBoard();
      if (data.total === 0) {
        setTaskStats({ total: 4, done: 1 }); // fallback demo data matching TaskBoard
      } else {
        setTaskStats({ total: data.total, done: data.done.length });
      }
    } catch {
      setTaskStats({ total: 4, done: 1 });
    }
  };

  const handleLogout = () => {
    Alert.alert("Logout", "Are you sure you want to log out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        style: "destructive",
        onPress: async () => {
          await removeToken();
          navigation.replace("Login");
        },
      },
    ]);
  };

  const getInitials = (name) => {
    if (!name) return "?";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 18) return "Good Afternoon";
    return "Good Evening";
  };

  const launchMeetingRoom = async () => {
    try {
      const meeting = await startMeeting();
      navigation.navigate("MeetingRoom", { roomId: meeting.meeting_id });
    } catch (error) {
      const message = error?.response?.data?.detail || "Could not start meeting right now.";
      Alert.alert("Unable to start meeting", message);
    }
  };

  const dynamicGradients = isDarkMode ? ["#1a1a2e", "#16213e", "#0f3460"] : ["#f1f5f9", "#e2e8f0", "#cbd5e1"];
  const dynamicText = isDarkMode ? "#ffffff" : "#0f172a";
  const dynamicSubtext = isDarkMode ? "#8892b0" : "#475569";
  const dynamicCard = isDarkMode ? "rgba(255, 255, 255, 0.05)" : "rgba(255, 255, 255, 0.7)";
  const dynamicBorder = isDarkMode ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.05)";

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <LinearGradient colors={dynamicGradients} style={styles.gradient}>
          <Animated.View style={styles.loadingContent}>
            <View style={styles.logoCircleSmall}>
              <Ionicons name="people" size={32} color="#e94560" />
            </View>
            <Text style={[styles.loadingText, { color: dynamicSubtext }]}>Loading...</Text>
          </Animated.View>
        </LinearGradient>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle={isDarkMode ? "light-content" : "dark-content"} backgroundColor={dynamicGradients[0]} />
      <LinearGradient colors={dynamicGradients} style={styles.gradient}>
        
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => setIsDrawerOpen(true)} style={styles.menuButton}>
            <Ionicons name="menu-outline" size={28} color="#e94560" />
          </TouchableOpacity>
          <View style={styles.headerTitles}>
            <Text style={[styles.greeting, { color: dynamicSubtext }]}>{getGreeting()} 👋</Text>
            <Text style={[styles.userName, { color: dynamicText }]}>{user?.name || "User"}</Text>
          </View>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {/* Profile Card */}
          <Animated.View style={[styles.profileCard, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
            <LinearGradient colors={["rgba(233,69,96,0.15)", "rgba(233,69,96,0.05)"]} style={styles.profileCardGradient}>
              <View style={styles.avatarCircle}>
                <Text style={styles.avatarText}>{getInitials(user?.name)}</Text>
              </View>
              <View style={styles.profileInfo}>
                <Text style={[styles.profileName, { color: dynamicText }]}>{user?.name}</Text>
                <Text style={[styles.profileEmail, { color: dynamicSubtext }]}>{user?.email}</Text>
              </View>
              <View style={styles.profileBadge}>
                <Ionicons name="checkmark-circle" size={16} color="#2ed573" />
                <Text style={styles.badgeText}>Verified</Text>
              </View>
            </LinearGradient>
          </Animated.View>

          {/* Productivity Metrics Graph */}
          <Animated.View style={[styles.sectionContainer, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
            <Text style={[styles.sectionTitle, { color: dynamicText }]}>My Productivity</Text>
            <View style={[styles.metricsCard, { backgroundColor: dynamicCard, borderColor: dynamicBorder }]}>
              <View style={styles.metricsHeaderRow}>
                <Text style={[styles.detailLabel, { color: dynamicSubtext }]}>Task Completion Rate</Text>
                <Text style={[styles.detailValue, { color: dynamicText }]}>
                  {taskStats.done} / {taskStats.total}
                </Text>
              </View>
              <View style={[styles.graphTrack, { backgroundColor: isDarkMode ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)" }]}>
                <Animated.View
                  style={[
                    styles.graphFill,
                    {
                      width: progressAnim.interpolate({
                        inputRange: [0, 100],
                        outputRange: ["0%", "100%"]
                      }),
                      backgroundColor: "#08bdbd"
                    }
                  ]}
                />
              </View>
              <Text style={[styles.graphFooterText, { color: dynamicSubtext }]}>
                 {taskStats.done === taskStats.total ? "All caught up! 🎉" : "Keep going, you're almost there!"}
              </Text>
            </View>
          </Animated.View>

          {/* Last Meeting Widget */}
          <Animated.View style={[styles.sectionContainer, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
             <Text style={[styles.sectionTitle, { color: dynamicText }]}>Latest Activity</Text>
             <TouchableOpacity 
               style={[styles.meetingCard, { backgroundColor: dynamicCard, borderColor: dynamicBorder }]} 
               onPress={() => navigation.navigate("MeetingSummary", { meetingId: null })} // Passing null defaults to Demo
             >
                <View style={styles.meetingCardHeader}>
                  <Ionicons name="documents-outline" size={24} color="#7bed9f" />
                  <View style={{ marginLeft: 12 }}>
                    <Text style={[styles.meetingCardTitle, { color: dynamicText }]}>Demo Frontend Sync</Text>
                    <Text style={[styles.detailLabel, { color: dynamicSubtext }]}>Auto-summarized</Text>
                  </View>
                </View>
                <Ionicons name="chevron-forward-outline" size={20} color={dynamicSubtext} />
             </TouchableOpacity>
          </Animated.View>

          {/* Quick Actions (Horizontal Scroll to avoid clutter) */}
          <Animated.View style={[styles.sectionContainer, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
            <Text style={[styles.sectionTitle, { color: dynamicText }]}>Quick Actions</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.actionsHGrid}>
              {[
                { icon: "videocam-outline", label: "Meeting Room", color: "#e94560", onPress: launchMeetingRoom },
                { icon: "mic-outline", label: "Recordings", color: "#ffa502", onPress: () => navigation.navigate("Recordings") },
                { icon: "time-outline", label: "History", color: "#7bed9f", onPress: () => navigation.navigate("MeetingHistory") },
                { icon: "albums-outline", label: "Task Board", color: "#70a1ff", onPress: () => navigation.navigate("TaskBoard") },
                { icon: "chatbubbles-outline", label: "Chatbot", color: "#8dd3ff", onPress: () => navigation.navigate("Chatbot") },
              ].map((action, index) => (
                <TouchableOpacity
                  key={index}
                  style={[styles.hActionCard, { backgroundColor: dynamicCard, borderColor: dynamicBorder }]}
                  activeOpacity={0.7}
                  onPress={action.onPress}
                >
                  <View style={[styles.actionIconCircle, { backgroundColor: `${action.color}20` }]}>
                    <Ionicons name={action.icon} size={28} color={action.color} />
                  </View>
                  <Text style={[styles.actionLabel, { color: dynamicSubtext }]}>{action.label}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </Animated.View>
          
          <View style={{ height: 40 }} />
        </ScrollView>
      </LinearGradient>

      <CustomDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        navigation={navigation}
        user={user}
        onLogout={handleLogout}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  gradient: { flex: 1, paddingHorizontal: 20 },
  loadingContainer: { flex: 1 },
  loadingContent: { flex: 1, justifyContent: "center", alignItems: "center" },
  logoCircleSmall: {
    width: 64, height: 64, borderRadius: 32,
    backgroundColor: "rgba(233, 69, 96, 0.15)", justifyContent: "center", alignItems: "center",
    marginBottom: 16, borderWidth: 2, borderColor: "rgba(233, 69, 96, 0.3)",
  },
  loadingText: { fontSize: 16 },
  header: {
    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
    paddingTop: 60, paddingBottom: 16,
  },
  greeting: { fontSize: 15, marginBottom: 4 },
  userName: { fontSize: 26, fontWeight: "800" },
  menuButton: { padding: 5 },
  headerTitles: { flex: 1, marginLeft: 15 },
  scrollContent: { paddingBottom: 40 },
  profileCard: { borderRadius: 24, overflow: "hidden", marginBottom: 24 },
  profileCardGradient: {
    flexDirection: "row", alignItems: "center", padding: 22,
    borderRadius: 24, borderWidth: 1, borderColor: "rgba(233, 69, 96, 0.15)",
  },
  avatarCircle: {
    width: 60, height: 60, borderRadius: 30,
    backgroundColor: "#e94560", justifyContent: "center", alignItems: "center",
  },
  avatarText: { color: "#fff", fontSize: 22, fontWeight: "800" },
  profileInfo: { flex: 1, marginLeft: 16 },
  profileName: { fontSize: 20, fontWeight: "700", marginBottom: 4 },
  profileEmail: { fontSize: 14 },
  profileBadge: {
    flexDirection: "row", alignItems: "center",
    backgroundColor: "rgba(46, 213, 115, 0.1)", paddingHorizontal: 10, paddingVertical: 6,
    borderRadius: 20, gap: 4,
  },
  badgeText: { color: "#2ed573", fontSize: 11, fontWeight: "600" },
  sectionContainer: { marginBottom: 28 },
  sectionTitle: { fontSize: 18, fontWeight: "700", marginBottom: 14 },
  
  metricsCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 4,
  },
  metricsHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  graphTrack: {
    height: 12,
    borderRadius: 6,
    overflow: "hidden",
    marginBottom: 10,
  },
  graphFill: {
    height: "100%",
    borderRadius: 6,
  },
  graphFooterText: {
    fontSize: 12,
    fontWeight: "500",
  },

  meetingCard: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    padding: 16, borderRadius: 16, borderWidth: 1
  },
  meetingCardHeader: { flexDirection: "row", alignItems: "center" },
  meetingCardTitle: { fontSize: 16, fontWeight: "600", marginBottom: 2 },
  
  actionsHGrid: { gap: 14, paddingRight: 20 },
  hActionCard: {
    width: 110,
    borderRadius: 18, padding: 18, alignItems: "center", borderWidth: 1,
  },
  actionIconCircle: {
    width: 52, height: 52, borderRadius: 16,
    justifyContent: "center", alignItems: "center", marginBottom: 10,
  },
  actionLabel: { fontSize: 13, fontWeight: "600", textAlign: "center" },
  
  detailLabel: { fontSize: 14 },
  detailValue: { fontSize: 14, fontWeight: "700" },
});
