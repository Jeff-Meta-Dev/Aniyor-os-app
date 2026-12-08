import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Text } from "../../components/Text";
import { useNav } from "../../navigation/NavContext";
import {
  addItineraryStop,
  updateItineraryStop,
  type ItineraryStop,
  type StopCategory,
} from "../../services/itinerary";

interface Props {
  yatraId?: string;
  dayNumber?: number;
  category?: StopCategory;
  stop?: ItineraryStop;
}

const CATEGORIES: { value: StopCategory; label: string; icon: string }[] = [
  { value: "Darshan", label: "Darshan", icon: "🛕" },
  { value: "Travel", label: "Travel", icon: "🚌" },
  { value: "Food", label: "Food", icon: "🍱" },
  { value: "Rest", label: "Rest", icon: "🌿" },
  { value: "Stay", label: "Stay", icon: "🏨" },
  { value: "Activity", label: "Spiritual activity", icon: "🙏" },
];

export const AddActivityScreen: React.FC<Props> = ({
  yatraId,
  dayNumber = 1,
  category: initialCategory = "Darshan",
  stop,
}) => {
  const { pop } = useNav();
  const [activityName, setActivityName] = useState(stop?.title ?? "");
  const [category, setCategory] = useState<StopCategory>(stop?.category ?? initialCategory);
  const [startTime, setStartTime] = useState(stop?.time ?? "");
  const [duration, setDuration] = useState(stop?.duration ?? "");
  const [notes, setNotes] = useState(stop?.notes ?? "");
  const [saving, setSaving] = useState(false);
  const isEditing = Boolean(stop?.id);

  const saveActivity = async () => {
    if (!yatraId) {
      Alert.alert("Yatra required", "Open this form from a Yatra itinerary.");
      return;
    }
    if (!activityName.trim() || !startTime.trim() || !duration.trim()) {
      Alert.alert(
        "Complete the required fields",
        "Add an activity name, start time, and duration."
      );
      return;
    }

    setSaving(true);
    try {
      const activity = {
        time: startTime.trim(),
        title: activityName.trim(),
        category,
        icon:
          stop && category === stop.category
            ? stop.icon
            : CATEGORIES.find((item) => item.value === category)?.icon ?? "🛕",
        duration: duration.trim(),
        notes: notes.trim(),
      };
      if (stop?.id) {
        await updateItineraryStop(yatraId, dayNumber, stop.id, activity);
      } else {
        await addItineraryStop(yatraId, { dayNumber, ...activity });
      }
      pop();
    } catch (requestError) {
      Alert.alert(
        isEditing ? "Activity could not be updated" : "Activity could not be saved",
        requestError instanceof Error ? requestError.message : "Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.topNav}>
        <TouchableOpacity onPress={pop} style={styles.backBtn}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <View style={styles.heading}>
          <Text style={styles.navTitle}>{isEditing ? "Edit activity" : "Add an activity"}</Text>
          <Text style={styles.navSub}>Day {dayNumber} · itinerary schedule</Text>
        </View>
      </View>

      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
      >
        <View style={styles.introCard}>
          <Text style={styles.introEyebrow}>{isEditing ? "UPDATE YOUR DAY" : "BUILD YOUR DAY"}</Text>
          <Text style={styles.introTitle}>
            {isEditing ? "Update this activity" : "What’s on the schedule?"}
          </Text>
          <Text style={styles.introCopy}>
            {isEditing
              ? "Change the activity details in your itinerary."
              : `Add an activity to Day ${dayNumber}. It will appear in the itinerary timeline.`}
          </Text>
        </View>

        <Text style={styles.label}>ACTIVITY TYPE</Text>
        <View style={styles.categoryGrid}>
          {CATEGORIES.map((item) => {
            const selected = category === item.value;
            return (
              <TouchableOpacity
                key={item.value}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                style={[styles.categoryChip, selected && styles.categoryChipSelected]}
                onPress={() => setCategory(item.value)}
              >
                <Text style={styles.categoryIcon}>{item.icon}</Text>
                <Text style={[styles.categoryText, selected && styles.categoryTextSelected]}>
                  {item.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={[styles.label, styles.fieldLabel]}>ACTIVITY NAME *</Text>
        <TextInput
          style={styles.input}
          value={activityName}
          onChangeText={setActivityName}
          placeholder="e.g. Morning temple darshan"
          placeholderTextColor="#ADB5BD"
          maxLength={200}
          returnKeyType="next"
        />

        <View style={styles.fieldRow}>
          <View style={styles.fieldHalf}>
            <Text style={styles.label}>START TIME *</Text>
            <TextInput
              style={styles.input}
              value={startTime}
              onChangeText={setStartTime}
              placeholder="08:30 AM"
              placeholderTextColor="#ADB5BD"
              accessibilityLabel="Activity start time"
            />
          </View>
          <View style={styles.fieldHalf}>
            <Text style={styles.label}>DURATION *</Text>
            <TextInput
              style={styles.input}
              value={duration}
              onChangeText={setDuration}
              placeholder="1.5 hours"
              placeholderTextColor="#ADB5BD"
              accessibilityLabel="Activity duration"
            />
          </View>
        </View>

        <Text style={[styles.label, styles.fieldLabel]}>NOTES</Text>
        <TextInput
          style={[styles.input, styles.notesInput]}
          value={notes}
          onChangeText={setNotes}
          placeholder="Helpful details, meeting point, or guidance"
          placeholderTextColor="#ADB5BD"
          multiline
          textAlignVertical="top"
        />

        <TouchableOpacity
          style={[styles.submitButton, saving && styles.submitButtonDisabled]}
          onPress={() => void saveActivity()}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.submitButtonText}>
              {isEditing ? "Save changes" : `Add to Day ${dayNumber}`}
            </Text>
          )}
        </TouchableOpacity>
        {!isEditing && (
          <Text style={styles.footerNote}>
            Your new activity will be added to the end of the day.
          </Text>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8F9FA", paddingTop: 14 },
  topNav: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingBottom: 12, backgroundColor: "#FFFFFF" },
  backBtn: { padding: 4, marginRight: 10 },
  backIcon: { fontSize: 22, color: "#212529" },
  heading: { flex: 1 },
  navTitle: { fontSize: 15, fontWeight: "700", color: "#212529" },
  navSub: { fontSize: 10, color: "#868E96", marginTop: 2 },
  scroll: { padding: 16, paddingBottom: 36 },
  introCard: { backgroundColor: "#212529", borderRadius: 18, padding: 18, marginBottom: 20 },
  introEyebrow: { color: "#FF8EAC", fontSize: 10, fontWeight: "800", letterSpacing: 0.8 },
  introTitle: { color: "#FFFFFF", fontSize: 20, fontWeight: "800", marginTop: 7 },
  introCopy: { color: "#DEE2E6", fontSize: 12, lineHeight: 18, marginTop: 5 },
  label: { color: "#6C757D", fontSize: 10, fontWeight: "800", letterSpacing: 0.6, marginBottom: 8 },
  categoryGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 18 },
  categoryChip: { flexDirection: "row", alignItems: "center", backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: "#E9ECEF", paddingHorizontal: 11, paddingVertical: 9, borderRadius: 12 },
  categoryChipSelected: { backgroundColor: "#FFF0F4", borderColor: "#E60050" },
  categoryIcon: { fontSize: 14, marginRight: 6 },
  categoryText: { color: "#495057", fontSize: 11, fontWeight: "700" },
  categoryTextSelected: { color: "#C90046" },
  fieldLabel: { marginTop: 2 },
  input: { minHeight: 48, borderWidth: 1, borderColor: "#E1E5E9", borderRadius: 12, paddingHorizontal: 13, backgroundColor: "#FFFFFF", color: "#212529", fontSize: 13, marginBottom: 16 },
  fieldRow: { flexDirection: "row", gap: 10 },
  fieldHalf: { flex: 1 },
  notesInput: { height: 100, paddingTop: 12 },
  submitButton: { backgroundColor: "#E60050", borderRadius: 13, minHeight: 49, alignItems: "center", justifyContent: "center", marginTop: 8 },
  submitButtonDisabled: { opacity: 0.7 },
  submitButtonText: { color: "#FFFFFF", fontSize: 14, fontWeight: "800" },
  footerNote: { color: "#868E96", fontSize: 10, textAlign: "center", marginTop: 10 },
});
