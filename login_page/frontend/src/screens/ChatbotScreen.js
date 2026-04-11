import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  TouchableOpacity,
  TextInput,
  ScrollView,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import api from "../services/api";

const quickPrompts = [
  "What are the latest meeting insights?",
  "Summarize my recent meetings.",
  "What notes do I have for client calls?",
  "What should I follow up on this week?",
];

export default function ChatbotScreen({ navigation, route }) {
  const initialMeetingId = route?.params?.meetingId || null;
  const [meetingId, setMeetingId] = useState(initialMeetingId);
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([
    {
      id: "welcome",
      role: "assistant",
      text: "Ask me anything about your meetings, notes, or follow-ups.",
    },
  ]);
  const [loading, setLoading] = useState(false);

  const handleBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
      return;
    }
    navigation.navigate("Home");
  };

  const canSend = useMemo(() => question.trim().length > 0 && !loading, [question, loading]);

  const sendQuestion = async (overrideQuestion) => {
    const text = (overrideQuestion ?? question).trim();
    if (!text || loading) return;

    const userMessage = { id: `user-${Date.now()}`, role: "user", text };
    setMessages((current) => [...current, userMessage]);
    setQuestion("");
    setLoading(true);

    try {
      const response = await api.post("/api/chat/ask", {
        question: text,
        meeting_id: meetingId || null,
      });

      const answerMessage = {
        id: `assistant-${Date.now()}`,
        role: "assistant",
        text: response.data?.answer || "I could not generate an answer.",
        sources: response.data?.sources || [],
      };
      setMessages((current) => [...current, answerMessage]);
    } catch (error) {
      setMessages((current) => [
        ...current,
        {
          id: `error-${Date.now()}`,
          role: "assistant",
          text:
            error?.response?.data?.detail ||
            "Chat is not available right now. Make sure the Gemini API key is configured.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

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
              <Text style={styles.title}>MeetMind Chatbot</Text>
              <Text style={styles.subtitle}>Ask questions about meetings and notes</Text>
            </View>
          </View>
        </View>

        <View style={styles.scopeCard}>
          <Text style={styles.scopeLabel}>Scope</Text>
          <Text style={styles.scopeValue}>{meetingId ? `Single meeting: ${meetingId}` : "All meetings and notes"}</Text>
        </View>

        <ScrollView style={styles.messagesList} contentContainerStyle={styles.messagesContent} showsVerticalScrollIndicator={false}>
          {messages.map((message) => (
            <View
              key={message.id}
              style={[styles.bubbleRow, message.role === "user" ? styles.userRow : styles.assistantRow]}
            >
              <View style={[styles.bubble, message.role === "user" ? styles.userBubble : styles.assistantBubble]}>
                <Text style={styles.bubbleText}>{message.text}</Text>
                {message.sources?.length ? (
                  <Text style={styles.sourceText}>Sources: {message.sources.slice(0, 3).join(", ")}</Text>
                ) : null}
              </View>
            </View>
          ))}
          {loading ? (
            <View style={[styles.bubbleRow, styles.assistantRow]}>
              <View style={[styles.bubble, styles.assistantBubble]}>
                <ActivityIndicator color="#70a1ff" />
                <Text style={styles.sourceText}>Thinking with Gemini...</Text>
              </View>
            </View>
          ) : null}
        </ScrollView>

        <View style={styles.quickPromptWrap}>
          <Text style={styles.quickTitle}>Quick prompts</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.quickPromptRow}>
            {quickPrompts.map((prompt) => (
              <TouchableOpacity key={prompt} style={styles.quickPromptChip} onPress={() => sendQuestion(prompt)}>
                <Text style={styles.quickPromptText}>{prompt}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined}>
          <View style={styles.inputBar}>
            <TouchableOpacity
              style={[styles.scopeToggle, meetingId ? styles.scopeToggleActive : null]}
              onPress={() => setMeetingId((current) => (current ? null : initialMeetingId || null))}
            >
              <Ionicons name={meetingId ? "document-text" : "albums"} size={16} color="white" />
              <Text style={styles.scopeToggleText}>{meetingId ? "Single" : "All"}</Text>
            </TouchableOpacity>
            <TextInput
              style={styles.input}
              placeholder="Ask about meetings, notes, decisions, follow-ups..."
              placeholderTextColor="#7280a0"
              value={question}
              onChangeText={setQuestion}
              multiline
            />
            <TouchableOpacity style={[styles.sendButton, !canSend && styles.sendButtonDisabled]} onPress={() => sendQuestion()} disabled={!canSend}>
              <Ionicons name="send" size={18} color="white" />
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  gradient: { flex: 1, paddingHorizontal: 16, paddingTop: 54, paddingBottom: 14 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  headerLeft: { flexDirection: "row", alignItems: "center", flex: 1 },
  backButton: { width: 42, height: 42, borderRadius: 21, backgroundColor: "rgba(255,255,255,0.08)", justifyContent: "center", alignItems: "center", marginRight: 12 },
  title: { color: "white", fontSize: 24, fontWeight: "800" },
  subtitle: { color: "#8892b0", marginTop: 4, fontSize: 13 },
  scopeCard: { backgroundColor: "rgba(255,255,255,0.06)", borderWidth: 1, borderColor: "rgba(255,255,255,0.08)", borderRadius: 16, padding: 14, marginBottom: 12 },
  scopeLabel: { color: "#8892b0", fontSize: 11, marginBottom: 4, textTransform: "uppercase", letterSpacing: 1 },
  scopeValue: { color: "white", fontSize: 15, fontWeight: "700" },
  messagesList: { flex: 1 },
  messagesContent: { paddingBottom: 14 },
  bubbleRow: { marginBottom: 10, flexDirection: "row" },
  userRow: { justifyContent: "flex-end" },
  assistantRow: { justifyContent: "flex-start" },
  bubble: { maxWidth: "86%", borderRadius: 18, paddingVertical: 12, paddingHorizontal: 14 },
  userBubble: { backgroundColor: "#e94560", borderBottomRightRadius: 4 },
  assistantBubble: { backgroundColor: "rgba(255,255,255,0.08)", borderBottomLeftRadius: 4 },
  bubbleText: { color: "white", fontSize: 14, lineHeight: 21 },
  sourceText: { color: "#9fb0d1", fontSize: 11, marginTop: 8 },
  quickPromptWrap: { marginTop: 4, marginBottom: 10 },
  quickTitle: { color: "#d9e2f2", fontSize: 12, fontWeight: "700", marginBottom: 8 },
  quickPromptRow: { gap: 10, paddingRight: 4 },
  quickPromptChip: { backgroundColor: "rgba(112,161,255,0.14)", borderColor: "rgba(112,161,255,0.24)", borderWidth: 1, borderRadius: 999, paddingVertical: 10, paddingHorizontal: 14 },
  quickPromptText: { color: "white", fontSize: 12, fontWeight: "600" },
  inputBar: { flexDirection: "row", alignItems: "flex-end", gap: 10, backgroundColor: "rgba(255,255,255,0.06)", borderColor: "rgba(255,255,255,0.1)", borderWidth: 1, borderRadius: 18, padding: 10 },
  scopeToggle: { minWidth: 62, height: 42, borderRadius: 14, backgroundColor: "rgba(255,255,255,0.08)", justifyContent: "center", alignItems: "center", gap: 4, paddingHorizontal: 10 },
  scopeToggleActive: { backgroundColor: "rgba(46,213,115,0.22)" },
  scopeToggleText: { color: "white", fontSize: 11, fontWeight: "700" },
  input: { flex: 1, minHeight: 42, maxHeight: 120, color: "white", paddingTop: 10, paddingBottom: 10, textAlignVertical: "top" },
  sendButton: { width: 42, height: 42, borderRadius: 14, backgroundColor: "#70a1ff", justifyContent: "center", alignItems: "center" },
  sendButtonDisabled: { opacity: 0.5 },
});
