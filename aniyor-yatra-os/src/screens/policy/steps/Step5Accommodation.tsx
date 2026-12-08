import React from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import { Text } from "../../../components/Text";
import { PolicyInfoBox, PolicyRadioCard } from "../PolicyComponents";

export const Step5Accommodation: React.FC<{
  hotelType: string;
  roomSharing: string;
  onChange: (fields: any) => void;
}> = ({ hotelType, roomSharing, onChange }) => (
  <View>
    <Text style={styles.title}>Accommodation Policy</Text>
    <Text style={styles.subtitle}>
      Choose the booking arrangement and room allocation rules.
    </Text>

    <PolicyInfoBox text="Accommodation is included by the organizer. Confirm the arrangement and room-sharing policy below." />

    <PolicyRadioCard
      icon="🏨"
      title="Hotel (Standard)"
      subtitle="Clean and comfortable hotels"
      selected={hotelType === "hotel"}
      onSelect={() => onChange({ hotelType: "hotel" })}
    />
    <PolicyRadioCard
      icon="📄"
      title="Ashram / Guest House"
      subtitle="Simple accommodation"
      selected={hotelType === "ashram"}
      onSelect={() => onChange({ hotelType: "ashram" })}
    />
    <PolicyRadioCard
      icon="👥"
      title="Dormitory"
      subtitle="Shared room (basic)"
      selected={hotelType === "dorm"}
      onSelect={() => onChange({ hotelType: "dorm" })}
    />

    <Text style={styles.sectionHeading}>Room Sharing</Text>
    <TouchableOpacity
      style={styles.sharingDropdown}
      onPress={() => onChange({ roomSharing: "Twin Sharing" })}
    >
      <Text style={{ marginRight: 8, fontSize: 16 }}>👥</Text>
      <Text style={styles.sharingText}>
        {roomSharing || "Twin Sharing"} <Text style={styles.tapText}>(tap to change)</Text>
      </Text>
      <Text style={{ marginLeft: "auto", fontSize: 12, color: "#868E96" }}>▼</Text>
    </TouchableOpacity>
  </View>
);

const styles = StyleSheet.create({
  title: { fontSize: 22, fontWeight: "700", color: "#212529" },
  subtitle: { fontSize: 13, color: "#6C757D", marginTop: 4, marginBottom: 12 },
  sectionHeading: { fontSize: 14, fontWeight: "700", color: "#212529", marginTop: 14, marginBottom: 8 },
  sharingDropdown: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E9ECEF",
    borderRadius: 14,
    padding: 14,
  },
  sharingText: { fontSize: 14, color: "#1864AB", fontWeight: "600" },
  tapText: { fontSize: 11, color: "#868E96", fontWeight: "400" },
});