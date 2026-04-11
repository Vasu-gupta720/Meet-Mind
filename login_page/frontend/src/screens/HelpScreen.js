import React, { useState } from "react";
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

export default function HelpScreen({ navigation }) {
  const [expandedId, setExpandedId] = useState(null);

  const faqs = [
    {
      id: 1,
      question: "How do I start recording a meeting?",
      answer:
        'Tap the "Start Meeting" button on the home screen. The app will begin recording audio and transcribing in real-time.',
      icon: "mic-outline",
      color: "#e94560",
    },
    {
      id: 2,
      question: "Can I use MeetMind offline?",
      answer:
        "Yes! The transcription works offline. Summaries and AI features require internet connection.",
      icon: "wifi-off-outline",
      color: "#ffa502",
    },
    {
      id: 3,
      question: "How are my recordings stored?",
      answer:
        "Recordings are encrypted and stored on secure servers. Raw audio files are deleted after transcription for privacy.",
      icon: "lock-closed-outline",
      color: "#7bed9f",
    },
    {
      id: 4,
      question: "Can I export meeting summaries?",
      answer:
        "Yes! You can export summaries as PDF, share via email, or integrate with Slack and Notion.",
      icon: "document-text-outline",
      color: "#70a1ff",
    },
    {
      id: 5,
      question: "How accurate is the transcription?",
      answer:
        "Our AI transcription is 95%+ accurate in English with clear audio. Accuracy improves with clearer speech.",
      icon: "checkmark-circle-outline",
      color: "#2ed573",
    },
    {
      id: 6,
      question: "What's included in the free plan?",
      answer:
        "5 meetings/month, 30 minutes max per meeting, basic summary, and 7-day history.",
      icon: "gift-outline",
      color: "#9b59b6",
    },
  ];

  const FAQ = ({ item }) => (
    <TouchableOpacity
      style={styles.faqItem}
      onPress={() =>
        setExpandedId(expandedId === item.id ? null : item.id)
      }
      activeOpacity={0.7}
    >
      <View style={styles.faqHeader}>
        <View style={[styles.iconBox, { backgroundColor: `${item.color}20` }]}>
          <Ionicons name={item.icon} size={20} color={item.color} />
        </View>
        <Text style={styles.faqQuestion}>{item.question}</Text>
        <Ionicons
          name={expandedId === item.id ? "chevron-up" : "chevron-down"}
          size={20}
          color="#8892b0"
        />
      </View>
      {expandedId === item.id && (
        <Text style={styles.faqAnswer}>{item.answer}</Text>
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
          <Text style={styles.title}>Help & Support</Text>
          <View style={{ width: 28 }} />
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* Quick Contact */}
          <View style={styles.contactSection}>
            <View style={styles.contactCard}>
              <Ionicons name="mail-outline" size={24} color="#e94560" />
              <Text style={styles.contactLabel}>Email Support</Text>
              <TouchableOpacity
                onPress={() => Linking.openURL("mailto:support@meetmind.app")}
              >
                <Text style={styles.contactLink}>support@meetmind.app</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.contactCard}>
              <Ionicons name="chatbubbles-outline" size={24} color="#70a1ff" />
              <Text style={styles.contactLabel}>Live Chat</Text>
              <Text style={styles.contactText}>Available 9 AM - 6 PM IST</Text>
            </View>
          </View>

          {/* FAQs */}
          <View>
            <Text style={styles.sectionTitle}>Frequently Asked Questions</Text>
            {faqs.map((faq) => (
              <FAQ key={faq.id} item={faq} />
            ))}
          </View>

          {/* Documentation */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Documentation</Text>
            <TouchableOpacity style={styles.linkItem}>
              <Ionicons name="book-outline" size={20} color="#70a1ff" />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.linkTitle}>User Guide</Text>
                <Text style={styles.linkDesc}>Learn all features</Text>
              </View>
              <Ionicons name="open-outline" size={18} color="#5a6b7f" />
            </TouchableOpacity>
            <TouchableOpacity style={[styles.linkItem, styles.linkItemMargin]}>
              <Ionicons name="hourglass-outline" size={20} color="#ffa502" />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.linkTitle}>Getting Started</Text>
                <Text style={styles.linkDesc}>First-time setup guide</Text>
              </View>
              <Ionicons name="open-outline" size={18} color="#5a6b7f" />
            </TouchableOpacity>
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
    paddingBottom: 40,
  },
  contactSection: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 28,
  },
  contactCard: {
    flex: 1,
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    borderRadius: 16,
    padding: 16,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.08)",
  },
  contactLabel: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "700",
    marginTop: 10,
    marginBottom: 4,
  },
  contactLink: {
    color: "#e94560",
    fontSize: 12,
    fontWeight: "600",
    marginTop: 4,
  },
  contactText: {
    color: "#8892b0",
    fontSize: 12,
    marginTop: 4,
  },
  section: {
    marginBottom: 28,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#8892b0",
    marginBottom: 16,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  faqItem: {
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    borderRadius: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.08)",
    overflow: "hidden",
  },
  faqHeader: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    gap: 12,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  faqQuestion: {
    flex: 1,
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  faqAnswer: {
    color: "#a0aec0",
    fontSize: 13,
    lineHeight: 20,
    paddingHorizontal: 14,
    paddingBottom: 14,
    borderTopWidth: 1,
    borderTopColor: "rgba(255, 255, 255, 0.06)",
  },
  linkItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.08)",
  },
  linkItemMargin: {
    marginTop: 8,
  },
  linkTitle: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "700",
  },
  linkDesc: {
    color: "#7c8fa6",
    fontSize: 12,
    marginTop: 2,
  },
});
