import React from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  Linking,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";

export default function AboutScreen({ navigation }) {
  const features = [
    { icon: "mic-outline", label: "Live Transcription", color: "#e94560" },
    { icon: "sparkles-outline", label: "AI Summaries", color: "#ffa502" },
    { icon: "checkmark-done-outline", label: "Action Items", color: "#7bed9f" },
    { icon: "chatbubbles-outline", label: "AI Chat", color: "#70a1ff" },
    { icon: "analytics-outline", label: "Analytics", color: "#9b59b6" },
    { icon: "people-outline", label: "Team Mood", color: "#2ed573" },
  ];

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
          <Text style={styles.title}>About MeetMind</Text>
          <View style={{ width: 28 }} />
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* Hero Section */}
          <View style={styles.heroSection}>
            <View style={styles.logoCircle}>
              <Ionicons name="people" size={48} color="#e94560" />
            </View>
            <Text style={styles.appTitle}>MeetMind</Text>
            <Text style={styles.tagline}>Your Intelligent Meeting Companion</Text>
            <Text style={styles.version}>Version 1.0.0</Text>
          </View>

          {/* Description */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>About</Text>
            <Text style={styles.description}>
              MeetMind is an AI-powered meeting intelligence platform that transforms how teams
              collaborate. We help you get the most out of every meeting by providing real-time
              transcription, intelligent summaries, and actionable insights.
            </Text>
          </View>

          {/* Features */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Core Features</Text>
            <View style={styles.featuresGrid}>
              {features.map((feature, index) => (
                <View key={index} style={styles.featureItem}>
                  <View
                    style={[
                      styles.featureIcon,
                      { backgroundColor: `${feature.color}20` },
                    ]}
                  >
                    <Ionicons name={feature.icon} size={24} color={feature.color} />
                  </View>
                  <Text style={styles.featureLabel}>{feature.label}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Team */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Our Mission</Text>
            <Text style={styles.description}>
              Make every meeting count by turning spoken conversations into structured,
              searchable, actionable intelligence. We believe that better meetings lead to better
              work and happier teams.
            </Text>
          </View>

          {/* Links */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Resources</Text>
            <TouchableOpacity style={styles.linkButton}>
              <Ionicons name="globe-outline" size={20} color="#70a1ff" />
              <Text style={styles.linkText}>Visit Website</Text>
              <Ionicons name="open-outline" size={18} color="#5a6b7f" />
            </TouchableOpacity>
            <TouchableOpacity style={[styles.linkButton, styles.linkButtonMargin]}>
              <Ionicons name="logo-twitter" size={20} color="#1DA1F2" />
              <Text style={styles.linkText}>Follow on Twitter</Text>
              <Ionicons name="open-outline" size={18} color="#5a6b7f" />
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.linkButton, styles.linkButtonMargin]}
              onPress={() =>
                Linking.openURL("https://www.linkedin.com/company/meetmind")
              }
            >
              <Ionicons name="logo-linkedin" size={20} color="#0A66C2" />
              <Text style={styles.linkText}>LinkedIn Company</Text>
              <Ionicons name="open-outline" size={18} color="#5a6b7f" />
            </TouchableOpacity>
          </View>

          {/* Legal */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Legal</Text>
            <TouchableOpacity style={styles.legalLink}>
              <Text style={styles.legalText}>Privacy Policy</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.legalLink}>
              <Text style={styles.legalText}>Terms of Service</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.legalLink}>
              <Text style={styles.legalText}>Cookie Policy</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.copyright}>© 2025 MeetMind. All rights reserved.</Text>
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
    paddingHorizontal: 20,
    paddingBottom: 60,
  },
  heroSection: {
    alignItems: "center",
    marginBottom: 40,
    paddingTop: 16,
  },
  logoCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "rgba(233, 69, 96, 0.15)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
    borderWidth: 2,
    borderColor: "#e94560",
  },
  appTitle: {
    fontSize: 36,
    fontWeight: "900",
    color: "#fff",
    marginBottom: 8,
  },
  tagline: {
    fontSize: 15,
    color: "#8892b0",
    marginBottom: 12,
    textAlign: "center",
  },
  version: {
    color: "#5a6b7f",
    fontSize: 12,
    fontWeight: "600",
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#8892b0",
    marginBottom: 14,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  description: {
    color: "#a0aec0",
    fontSize: 14,
    lineHeight: 22,
  },
  featuresGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  featureItem: {
    flex: 1,
    minWidth: "48%",
    alignItems: "center",
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.08)",
  },
  featureIcon: {
    width: 50,
    height: 50,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },
  featureLabel: {
    color: "#c8cfe0",
    fontSize: 13,
    fontWeight: "600",
    textAlign: "center",
  },
  linkButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.08)",
    gap: 12,
  },
  linkButtonMargin: {
    marginTop: 8,
  },
  linkText: {
    flex: 1,
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  legalLink: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255, 255, 255, 0.06)",
  },
  legalText: {
    color: "#70a1ff",
    fontSize: 14,
    fontWeight: "600",
  },
  copyright: {
    textAlign: "center",
    color: "#5a6b7f",
    fontSize: 12,
    marginTop: 24,
  },
});
