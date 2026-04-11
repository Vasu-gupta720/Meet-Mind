import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  StatusBar,
  Modal,
  TextInput,
  ScrollView,
  Alert,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { getNotes, deleteNote } from "../services/api";
import AddNoteModal from "./AddNoteModal";

const colorMap = {
  blue: "#3498db",
  green: "#2ecc71",
  yellow: "#f39c12",
  red: "#e74c3c",
  purple: "#9b59b6",
};

export default function NotesScreen({ navigation }) {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedNote, setSelectedNote] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [error, setError] = useState("");

  // Fetch notes
  const fetchNotes = useCallback(async () => {
    try {
      setError("");
      const data = await getNotes(null, 0, 100);
      setNotes(data);
    } catch (err) {
      setError(err?.response?.data?.detail || "Failed to load notes");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNotes();
  }, [fetchNotes]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchNotes().finally(() => setRefreshing(false));
  }, [fetchNotes]);

  const handleDeleteNote = (noteId) => {
    Alert.alert("Delete Note", "Are you sure you want to delete this note?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteNote(noteId);
            setNotes(notes.filter((n) => n.id !== noteId));
            setShowDetailModal(false);
            Alert.alert("Success", "Note deleted successfully");
          } catch (err) {
            Alert.alert("Error", err?.response?.data?.detail || "Failed to delete note");
          }
        },
      },
    ]);
  };

  const handleNoteAdded = (newNote) => {
    setNotes([newNote, ...notes]);
    setShowAddModal(false);
  };

  const handleNoteUpdated = (updatedNote) => {
    setNotes(notes.map((n) => (n.id === updatedNote.id ? updatedNote : n)));
    setSelectedNote(updatedNote);
  };

  const handleBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
      return;
    }
    navigation.navigate("Home");
  };

  const renderNoteCard = ({ item }) => (
    <TouchableOpacity
      style={[styles.noteCard, { borderLeftColor: colorMap[item.color] || colorMap.blue }]}
      onPress={() => {
        setSelectedNote(item);
        setShowDetailModal(true);
        setEditMode(false);
      }}
    >
      <View style={styles.noteCardHeader}>
        <Text style={styles.noteTitle} numberOfLines={1}>
          {item.title}
        </Text>
        {item.is_pinned ? <Ionicons name="pin" size={16} color="#f39c12" /> : null}
      </View>
      <Text style={styles.notePreview} numberOfLines={2}>
        {item.content}
      </Text>
      <Text style={styles.noteDate}>
        {new Date(item.updated_at).toLocaleDateString()}
      </Text>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.container}>
        <LinearGradient colors={["#1a1a2e", "#16213e", "#0f3460"]} style={styles.gradient}>
          <View style={styles.centerContent}>
            <ActivityIndicator size="large" color="#e94560" />
            <Text style={styles.loadingText}>Loading notes...</Text>
          </View>
        </LinearGradient>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1a1a2e" />
      <LinearGradient colors={["#1a1a2e", "#16213e", "#0f3460"]} style={styles.gradient}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <TouchableOpacity style={styles.backButton} onPress={handleBack}>
              <Ionicons name="arrow-back" size={22} color="white" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>My Notes</Text>
          </View>
          <TouchableOpacity style={styles.addButton} onPress={() => setShowAddModal(true)}>
            <Ionicons name="add" size={28} color="white" />
          </TouchableOpacity>
        </View>

        {/* Error Message */}
        {error ? (
          <View style={styles.errorBanner}>
            <Ionicons name="alert-circle" size={18} color="#ff6b6b" />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        {/* Notes List */}
        {notes.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="document-text-outline" size={64} color="#5a6380" />
            <Text style={styles.emptyStateTitle}>No Notes Yet</Text>
            <Text style={styles.emptyStateDesc}>
              Create your first note to get started
            </Text>
          </View>
        ) : (
          <FlatList
            data={notes}
            renderItem={renderNoteCard}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={styles.notesList}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                tintColor="#e94560"
              />
            }
            scrollEnabled={true}
            nestedScrollEnabled={true}
          />
        )}
      </LinearGradient>

      {/* Add Note Modal */}
      <AddNoteModal
        visible={showAddModal}
        onClose={() => setShowAddModal(false)}
        onNoteAdded={handleNoteAdded}
      />

      {/* Note Detail Modal */}
      <Modal
        visible={showDetailModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowDetailModal(false)}
      >
        {selectedNote && (
          <View style={styles.modalContainer}>
            <LinearGradient
              colors={["#1a1a2e", "#16213e", "#0f3460"]}
              style={styles.modalContent}
            >
              <View style={styles.modalHeader}>
                <TouchableOpacity onPress={() => setShowDetailModal(false)}>
                  <Ionicons name="close" size={28} color="white" />
                </TouchableOpacity>
                <View style={styles.modalActions}>
                  <TouchableOpacity
                    onPress={() => setEditMode(!editMode)}
                    style={styles.modalActionButton}
                  >
                    <Ionicons
                      name={editMode ? "checkmark" : "pencil"}
                      size={24}
                      color={editMode ? "#2ecc71" : "#e94560"}
                    />
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => handleDeleteNote(selectedNote.id)}
                    style={styles.modalActionButton}
                  >
                    <Ionicons name="trash" size={24} color="#e74c3c" />
                  </TouchableOpacity>
                </View>
              </View>

              <ScrollView
                style={styles.modalScroll}
                contentContainerStyle={styles.modalScrollContent}
              >
                {editMode ? (
                  <EditNoteForm
                    note={selectedNote}
                    onSave={(updatedNote) => {
                      handleNoteUpdated(updatedNote);
                      setEditMode(false);
                    }}
                  />
                ) : (
                  <>
                    <Text style={styles.detailTitle}>{selectedNote.title}</Text>
                    <View style={styles.detailMeta}>
                      <View
                        style={[
                          styles.colorTag,
                          { backgroundColor: colorMap[selectedNote.color] },
                        ]}
                      />
                      <Text style={styles.detailDate}>
                        {new Date(selectedNote.updated_at).toLocaleString()}
                      </Text>
                    </View>
                    <Text style={styles.detailContent}>{selectedNote.content}</Text>
                  </>
                )}
              </ScrollView>
            </LinearGradient>
          </View>
        )}
      </Modal>
    </View>
  );
}

function EditNoteForm({ note, onSave }) {
  const [title, setTitle] = useState(note.title);
  const [content, setContent] = useState(note.content);
  const [color, setColor] = useState(note.color);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!title.trim() || !content.trim()) {
      Alert.alert("Error", "Title and content cannot be empty");
      return;
    }

    try {
      setSaving(true);
      const { updateNote } = require("../services/api");
      const updated = await updateNote(note.id, {
        title,
        content,
        color,
        isPinned: note.is_pinned,
      });
      onSave(updated);
    } catch (err) {
      Alert.alert("Error", err?.response?.data?.detail || "Failed to update note");
    } finally {
      setSaving(false);
    }
  };

  const colors = ["blue", "green", "yellow", "red", "purple"];

  return (
    <View>
      <TextInput
        style={styles.editInput}
        placeholder="Note title"
        placeholderTextColor="#5a6380"
        value={title}
        onChangeText={setTitle}
        multiline
      />
      <TextInput
        style={[styles.editInput, styles.contentInput]}
        placeholder="Note content"
        placeholderTextColor="#5a6380"
        value={content}
        onChangeText={setContent}
        multiline
        textAlignVertical="top"
      />

      <Text style={styles.colorLabel}>Color</Text>
      <View style={styles.colorPicker}>
        {colors.map((c) => (
          <TouchableOpacity
            key={c}
            style={[
              styles.colorOption,
              { backgroundColor: colorMap[c] },
              color === c && styles.colorOptionSelected,
            ]}
            onPress={() => setColor(c)}
          >
            {color === c && <Ionicons name="checkmark" size={20} color="white" />}
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity
        style={[styles.saveButton, saving && { opacity: 0.6 }]}
        onPress={handleSave}
        disabled={saving}
      >
        {saving ? (
          <ActivityIndicator color="white" />
        ) : (
          <Text style={styles.saveButtonText}>Save Changes</Text>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0f0f1e",
  },
  gradient: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 54,
    paddingBottom: 20,
  },
  centerContent: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    color: "#8892b0",
    marginTop: 12,
    fontSize: 16,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "700",
    color: "white",
  },
  backButton: { width: 42, height: 42, borderRadius: 21, backgroundColor: "rgba(255,255,255,0.08)", justifyContent: "center", alignItems: "center", marginRight: 12 },
  addButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#e94560",
    justifyContent: "center",
    alignItems: "center",
  },
  errorBanner: {
    flexDirection: "row",
    backgroundColor: "#2d1f23",
    borderLeftWidth: 4,
    borderLeftColor: "#ff6b6b",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 6,
    marginBottom: 16,
    alignItems: "center",
  },
  errorText: {
    color: "#ff6b6b",
    marginLeft: 8,
    flex: 1,
    fontSize: 14,
  },
  notesList: {
    paddingBottom: 12,
  },
  noteCard: {
    backgroundColor: "#16213e",
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    borderLeftWidth: 4,
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  noteCardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  noteTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "white",
    flex: 1,
  },
  notePreview: {
    fontSize: 13,
    color: "#8892b0",
    marginBottom: 8,
    lineHeight: 18,
  },
  noteDate: {
    fontSize: 11,
    color: "#5a6380",
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 32,
  },
  emptyStateTitle: {
    fontSize: 20,
    fontWeight: "600",
    color: "white",
    marginTop: 16,
    textAlign: "center",
  },
  emptyStateDesc: {
    fontSize: 14,
    color: "#8892b0",
    marginTop: 8,
    textAlign: "center",
  },
  modalContainer: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.9)",
    paddingTop: 54,
  },
  modalContent: {
    flex: 1,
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
  modalActions: {
    flexDirection: "row",
    gap: 16,
  },
  modalActionButton: {
    padding: 8,
  },
  modalScroll: {
    flex: 1,
  },
  modalScrollContent: {
    paddingHorizontal: 16,
    paddingVertical: 20,
  },
  detailTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: "white",
    marginBottom: 12,
  },
  detailMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 20,
  },
  colorTag: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  detailDate: {
    fontSize: 12,
    color: "#8892b0",
  },
  detailContent: {
    fontSize: 15,
    color: "#e8f0f6",
    lineHeight: 24,
  },
  editInput: {
    backgroundColor: "#1a2a3e",
    color: "white",
    borderWidth: 1,
    borderColor: "#2a3a5a",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
    fontSize: 14,
    minHeight: 44,
  },
  contentInput: {
    minHeight: 200,
  },
  colorLabel: {
    color: "white",
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 10,
  },
  colorPicker: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 20,
    justifyContent: "center",
  },
  colorOption: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
  },
  colorOptionSelected: {
    borderWidth: 2,
    borderColor: "white",
  },
  saveButton: {
    backgroundColor: "#e94560",
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 20,
  },
  saveButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
});
