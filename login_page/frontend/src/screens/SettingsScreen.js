import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Switch,
  StatusBar,
  Alert,
  Linking,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { removeToken, removeUser } from "../utils/storage";

export default function SettingsScreen({ navigation }) {
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [darkMode, setDarkMode] = useState(true);
  const [autoSave, setAutoSave] = useState(true);

  const handleLogout = () => {
    Alert.alert("Logout", "Are you sure you want to log out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        style: "destructive",
        onPress: async () => {
          await removeToken();
          await removeUser();
          navigation.replace("Login");
        },
      },
    ]);
  };

  const SettingItem = ({ icon, label, hasToggle, value, onToggle, onPress }) => (
    <TouchableOpacity
      style={styles.settingItem}
      onPress={() => !hasToggle && onPress && onPress()}
      activeOpacity={hasToggle ? 1 : 0.7}
    >
      <View style={styles.settingLeft}>
        <View style={[styles.iconBox, { backgroundColor: `${icon.color}20` }]}>
          <Ionicons name={icon.name} size={22} color={icon.color} />
        </View>
        <Text style={styles.settingLabel}>{label}</Text>
      </View>
      {hasToggle ? (
        <Switch
          value={value}
          onValueChange={onToggle}
          trackColor={{ false: "#3a4557", true: "#e945601a" }}
          thumbColor={value ? "#e94560" : "#5a6b7f"}
        />
      ) : (
        <Ionicons name="chevron-forward" size={20} color="#5a6b7f" />
      )}
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1a1a2e" />
      <LinearGradient
        colors={["#1a1a2e", "#16213e", "#0f3460"]}
        style={styles.gradient}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name="chevron-back" size={28} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.title}>Settings</Text>
          <View style={{ width: 28 }} />
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* Preferences Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Preferences</Text>
            <View style={styles.sectionContent}>
              <SettingItem
                icon={{ name: "notifications-outline", color: "#ffa502" }}
                label="Push Notifications"
                hasToggle={true}
                value={notificationsEnabled}
                onToggle={setNotificationsEnabled}
              />
              <View style={styles.divider} />
              <SettingItem
                icon={{ name: "moon-outline", color: "#9b59b6" }}
                label="Dark Mode"
                hasToggle={true}
                value={darkMode}
                onToggle={setDarkMode}
              />
              <View style={styles.divider} />
              <SettingItem
                icon={{ name: "save-outline", color: "#2ed573" }}
                label="Auto-save Notes"
                hasToggle={true}
                value={autoSave}
                onToggle={setAutoSave}
              />
            </View>
          </View>

          {/* Account Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Account</Text>
            <View style={styles.sectionContent}>
              <SettingItem
                icon={{ name: "person-outline", color: "#70a1ff" }}
                label="Edit Profile"
                onPress={() => navigation.navigate("Profile")}
              />
              <View style={styles.divider} />
              <SettingItem
                icon={{ name: "lock-closed-outline", color: "#e94560" }}
                label="Change Password"
              />
              <View style={styles.divider} />
              <SettingItem
                icon={{ name: "card-outline", color: "#ffa502" }}
                label="Billing & Plan"
              />
            </View>
          </View>

          {/* Support Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Support</Text>
            <View style={styles.sectionContent}>
              <SettingItem
                icon={{ name: "help-circle-outline", color: "#70a1ff" }}
                label="Help & Support"
                onPress={() => navigation.navigate("Help")}
              />
              <View style={styles.divider} />
              <SettingItem
                icon={{ name: "document-text-outline", color: "#7bed9f" }}
                label="Privacy Policy"
                onPress={() => Linking.openURL("https://example.com/privacy")}
              />
              <View style={styles.divider} />
              <SettingItem
                icon={{ name: "information-circle-outline", color: "#9b59b6" }}
                label="About MeetMind"
                onPress={() => navigation.navigate("About")}
              />
            </View>
          </View>

          {/* Logout */}
          <TouchableOpacity
            style={styles.logoutButton}
            onPress={handleLogout}
            activeOpacity={0.8}
          >
            <Ionicons name="log-out-outline" size={20} color="#fff" />
            <Text style={styles.logoutText}>Log Out</Text>
          </TouchableOpacity>

          <Text style={styles.version}>MeetMind v1.0.0</Text>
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
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: "800",
    color: "#fff",
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 40,
  },
  section: {
    marginBottom: 28,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#8892b0",
    marginBottom: 12,
    marginLeft: 8,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  sectionContent: {
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    borderRadius: 16,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.08)",
  },
  settingItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  settingLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    gap: 14,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  settingLabel: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "600",
  },
  divider: {
    height: 1,
    backgroundColor: "rgba(255, 255, 255, 0.06)",
    marginHorizontal: 16,
  },
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(233, 69, 96, 0.15)",
    borderRadius: 14,
    paddingVertical: 14,
    marginTop: 20,
    gap: 10,
    borderWidth: 1,
    borderColor: "rgba(233, 69, 96, 0.3)",
  },
  logoutText: {
    color: "#e94560",
    fontSize: 16,
    fontWeight: "700",
  },
  version: {
    textAlign: "center",
    color: "#5a6b7f",
    fontSize: 12,
    marginTop: 24,
  },
});
