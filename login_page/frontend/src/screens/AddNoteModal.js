import React, { useState } from "react";
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { createNote } from "../services/api";

const colorMap = {
  blue: "#3498db",
  green: "#2ecc71",
  yellow: "#f39c12",
  red: "#e74c3c",
  purple: "#9b59b6",
};

export default function AddNoteModal({ visible, onClose, meetingId, onNoteAdded }) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [selectedColor, setSelectedColor] = useState("blue");
  const [loading, setLoading] = useState(false);

  const handleAddNote = async () => {
    if (!title.trim()) {
      Alert.alert("Error", "Please enter a note title");
      return;
    }
    if (!content.trim()) {
      Alert.alert("Error", "Please enter note content");
      return;
    }

    try {
      setLoading(true);
      const newNote = await createNote(
        title.trim(),
        content.trim(),
        meetingId,
        selectedColor
      );
      onNoteAdded(newNote);
      setTitle("");
      setContent("");
      setSelectedColor("blue");
    } catch (err) {
      Alert.alert("Error", err?.response?.data?.detail || "Failed to create note");
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setTitle("");
    setContent("");
    setSelectedColor("blue");
    onClose();
  };

  const colors = ["blue", "green", "yellow", "red", "purple"];

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={handleClose}>
      <View style={styles.modalOverlay}>
        <LinearGradient colors={["#1a1a2e", "#16213e", "#0f3460"]} style={styles.modalContent}>
          {/* Header */}
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={handleClose}>
              <Ionicons name="arrow-back" size={28} color="white" />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>New Note</Text>
            <View style={{ width: 28 }} /> {/* Spacer for alignment */}
          </View>

          {/* Form */}
          <ScrollView style={styles.formContainer} contentContainerStyle={styles.formContent}>
            {/* Title Input */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Title</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter note title..."
                placeholderTextColor="#5a6380"
                value={title}
                onChangeText={setTitle}
                editable={!loading}
                maxLength={200}
              />
              <Text style={styles.charCount}>{title.length}/200</Text>
            </View>

            {/* Content Input */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Content</Text>
              <TextInput
                style={[styles.input, styles.contentInput]}
                placeholder="Write your note here..."
                placeholderTextColor="#5a6380"
                value={content}
                onChangeText={setContent}
                editable={!loading}
                multiline
                textAlignVertical="top"
              />
            </View>

            {/* Color Picker */}
            <View style={styles.colorSection}>
              <Text style={styles.label}>Color</Text>
              <View style={styles.colorGrid}>
                {colors.map((color) => (
                  <TouchableOpacity
                    key={color}
                    style={[
                      styles.colorOption,
                      {
                        backgroundColor: colorMap[color],
                        borderWidth: selectedColor === color ? 3 : 0,
                        borderColor: selectedColor === color ? "white" : "transparent",
                      },
                    ]}
                    onPress={() => setSelectedColor(color)}
                    disabled={loading}
                  >
                    {selectedColor === color && (
                      <Ionicons name="checkmark" size={24} color="white" />
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </ScrollView>

          {/* Actions */}
          <View style={styles.actionBar}>
            <TouchableOpacity
              style={[styles.button, styles.cancelButton]}
              onPress={handleClose}
              disabled={loading}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.button, styles.createButton, loading && { opacity: 0.7 }]}
              onPress={handleAddNote}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="white" />
              ) : (
                <>
                  <Ionicons name="add-circle" size={20} color="white" />
                  <Text style={styles.createButtonText}>Create Note</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </LinearGradient>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.9)",
  },
  modalContent: {
    flex: 1,
    paddingTop: 54,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#2a2a4a",
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "600",
    color: "white",
  },
  formContainer: {
    flex: 1,
  },
  formContent: {
    paddingHorizontal: 16,
    paddingVertical: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "white",
    marginBottom: 8,
  },
  input: {
    backgroundColor: "#1a2a3e",
    color: "white",
    borderWidth: 1,
    borderColor: "#2a3a5a",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    minHeight: 44,
  },
  contentInput: {
    minHeight: 200,
    paddingTop: 12,
  },
  charCount: {
    fontSize: 11,
    color: "#5a6380",
    marginTop: 4,
    textAlign: "right",
  },
  colorSection: {
    marginBottom: 24,
  },
  colorGrid: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 12,
  },
  colorOption: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
  },
  actionBar: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingBottom: 20,
    gap: 12,
  },
  button: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
  },
  cancelButton: {
    backgroundColor: "#2a3a5a",
  },
  cancelButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
  createButton: {
    backgroundColor: "#e94560",
    gap: 8,
  },
  createButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
});
