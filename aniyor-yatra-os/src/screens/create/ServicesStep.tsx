import React from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import { Text } from "../../components/Text";

export interface ServiceOption {
  id: string;
  name: string;
  icon: string;
}

const AVAILABLE_SERVICES: ServiceOption[] = [
  { id: "local_transport", name: "Local Transport", icon: "🚌" },
  { id: "travel", name: "Travel", icon: "🚆" },
  { id: "stay", name: "Stay", icon: "🏨" },
  { id: "prasadam", name: "Prasadam", icon: "🍱" },
  { id: "seva_roles", name: "Seva Roles", icon: "🙏" },
  { id: "yatra_kit", name: "Yatra Kit", icon: "🎒" },
  { id: "activities", name: "Activities & Sthala", icon: "🏛️" },
];

interface Props {
  selectedServices: string[];
  onToggleService: (id: string) => void;
}

export const ServicesStep: React.FC<Props> = ({
  selectedServices,
  onToggleService,
}) => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>What will the Yatra provide?</Text>
      <Text style={styles.subtitle}>
        Only selected services generate setup steps. Unselected ones become
        explicit exclusions.
      </Text>

      <View style={styles.grid}>
        {AVAILABLE_SERVICES.map((s) => {
          const isSelected = selectedServices.includes(s.id);
          return (
            <TouchableOpacity
              key={s.id}
              activeOpacity={0.8}
              style={[styles.serviceCard, isSelected && styles.serviceCardSelected]}
              onPress={() => onToggleService(s.id)}
            >
              <Text style={styles.serviceIcon}>{s.icon}</Text>
              <Text style={styles.serviceName}>{s.name}</Text>
              <View
                style={[
                  styles.checkBubble,
                  isSelected && styles.checkBubbleSelected,
                ]}
              >
                {isSelected && <Text style={styles.checkText}>✓</Text>}
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 10,
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    color: "#212529",
  },
  subtitle: {
    fontSize: 12,
    color: "#6C757D",
    marginTop: 4,
    marginBottom: 20,
    lineHeight: 18,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 10,
  },
  serviceCard: {
    width: "48%",
    height: 64,
    backgroundColor: "#F8F9FA",
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: "#E9ECEF",
  },
  serviceCardSelected: {
    backgroundColor: "#FFFFFF",
    borderColor: "#CED4DA",
  },
  serviceIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  serviceName: {
    flex: 1,
    fontSize: 12,
    fontWeight: "600",
    color: "#212529",
  },
  checkBubble: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: "#E9ECEF",
    alignItems: "center",
    justifyContent: "center",
  },
  checkBubbleSelected: {
    backgroundColor: "#E60050",
  },
  checkText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "700",
  },
});