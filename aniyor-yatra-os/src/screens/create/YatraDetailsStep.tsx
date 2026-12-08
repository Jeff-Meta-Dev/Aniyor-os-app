import React from "react";
import { ActivityIndicator, Image, StyleSheet, TextInput, TouchableOpacity, View } from "react-native";
import { Text } from "../../components/Text";

export interface DetailsFormData {
  yatraName: string;
  description: string;
  coverImage?: string;
  registrationAccess: string;
}

interface Props {
  destination: string;
  durationDays: number;
  startDate: string;
  formData: DetailsFormData;
  onChange: (fields: Partial<DetailsFormData>) => void;
  uploadingCover: boolean;
  onPickCover: () => void;
}

export const YatraDetailsStep: React.FC<Props> = ({
  destination,
  durationDays,
  startDate,
  formData,
  onChange,
  uploadingCover,
  onPickCover,
}) => {
  return (
    <View style={styles.container}>
      <Text style={styles.heading}>{destination}</Text>
      <Text style={styles.subheading}>
        {startDate}, {durationDays} Days.
      </Text>

      {/* Yatra Name */}
      <View style={styles.fieldGroup}>
        <Text style={styles.label}>YATRA NAME</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. Vrindavan Dham Yatra"
          placeholderTextColor="#ADB5BD"
          value={formData.yatraName}
          onChangeText={(v) => onChange({ yatraName: v })}
        />
      </View>

      {/* Purpose / Description */}
      <View style={styles.fieldGroup}>
        <Text style={styles.label}>PURPOSE / DESCRIPTION</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Briefly describe the purpose of this Yatra..."
          placeholderTextColor="#ADB5BD"
          multiline
          numberOfLines={4}
          value={formData.description}
          onChangeText={(v) => onChange({ description: v })}
        />
      </View>

      {/* Cover Image */}
      <View style={styles.fieldGroup}>
        <Text style={styles.label}>COVER IMAGE (OPTIONAL)</Text>
        <TouchableOpacity
          style={styles.uploadBox}
          activeOpacity={0.7}
          onPress={onPickCover}
          disabled={uploadingCover}
        >
          {formData.coverImage ? (
            <Image source={{ uri: formData.coverImage }} style={styles.coverPreview} />
          ) : null}
          <View style={styles.uploadOverlay}>
            {uploadingCover ? (
              <ActivityIndicator color="#E60050" />
            ) : (
              <Text style={{ fontSize: 26, marginBottom: 4 }}>🖼️</Text>
            )}
            <Text style={styles.uploadText}>
              {uploadingCover
                ? "Uploading image…"
                : formData.coverImage
                  ? "Tap to change cover image"
                  : "Choose a cover image"}
            </Text>
          </View>
        </TouchableOpacity>
      </View>

      {/* Registration Access */}
      <View style={styles.fieldGroup}>
        <Text style={styles.label}>REGISTRATION ACCESS</Text>
        <View style={styles.selectBox}>
          {["Open Registration", "Invite Only", "Approval Required"].map((opt) => {
            const isSelected = formData.registrationAccess === opt;
            return (
              <TouchableOpacity
                key={opt}
                style={[styles.selectOption, isSelected && styles.selectOptionActive]}
                onPress={() => onChange({ registrationAccess: opt })}
              >
                <Text style={[styles.selectOptionText, isSelected && styles.selectOptionTextActive]}>
                  {opt}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 10,
  },
  heading: {
    fontSize: 22,
    fontWeight: "700",
    color: "#212529",
  },
  subheading: {
    fontSize: 13,
    color: "#6C757D",
    marginTop: 4,
    marginBottom: 20,
  },
  fieldGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 11,
    fontWeight: "700",
    color: "#6C757D",
    marginBottom: 6,
    letterSpacing: 0.5,
  },
  input: {
    height: 48,
    borderWidth: 1,
    borderColor: "#E9ECEF",
    borderRadius: 10,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 14,
    fontSize: 14,
    color: "#212529",
  },
  textArea: {
    height: 90,
    paddingTop: 10,
    textAlignVertical: "top",
  },
  uploadBox: {
    height: 120,
    borderWidth: 1.5,
    borderColor: "#CED4DA",
    borderStyle: "dashed",
    borderRadius: 12,
    backgroundColor: "#FAFAFA",
    alignItems: "center",
    justifyContent: "center",
  },
  uploadText: {
    fontSize: 12,
    color: "#868E96",
  },
  coverPreview: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    width: "100%",
    height: "100%",
  },
  uploadOverlay: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.68)",
  },
  selectBox: {
    flexDirection: "row",
    gap: 8,
  },
  selectOption: {
    flex: 1,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: "#E9ECEF",
    borderRadius: 8,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
  },
  selectOptionActive: {
    borderColor: "#E60050",
    backgroundColor: "#FFF0F4",
  },
  selectOptionText: {
    fontSize: 11,
    color: "#495057",
    fontWeight: "600",
  },
  selectOptionTextActive: {
    color: "#E60050",
  },
});