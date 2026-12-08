import React from "react";
import { StyleSheet, View } from "react-native";
import { Text } from "../../../components/Text";
import { PolicyCheckRow, PolicyInfoBox, PolicyRadioCard } from "../PolicyComponents";

export const Step9Meals: React.FC<{
  mealPlan: string;
  onSelectMeal: (m: string) => void;
  checks: Record<string, boolean>;
  onToggleCheck: (key: string) => void;
}> = ({ mealPlan, onSelectMeal, checks, onToggleCheck }) => (
  <View>
    <Text style={styles.title}>Meals & Prasadam</Text>
    <Text style={styles.subtitle}>
      Define meal arrangements and dietary preferences.
    </Text>

    <PolicyInfoBox text="Food and prasadam are included. Confirm the meal plan and supported preferences." />

    <Text style={styles.sectionHeading}>Meal Plan</Text>
    <PolicyRadioCard
      icon="🍴"
      title="All Meals Included"
      selected={mealPlan === "all"}
      onSelect={() => onSelectMeal("all")}
    />
    <PolicyRadioCard
      icon="⭕"
      title="Breakfast & Dinner Only"
      selected={mealPlan === "half"}
      onSelect={() => onSelectMeal("half")}
    />
    <PolicyRadioCard
      icon="⭕"
      title="Self Arrange"
      selected={mealPlan === "self"}
      onSelect={() => onSelectMeal("self")}
    />

    <Text style={[styles.sectionHeading, { marginTop: 14 }]}>Dietary Preferences</Text>
    <PolicyCheckRow label="Vegetarian (default)" checked={checks["meals.vegetarian"]} onToggle={() => onToggleCheck("meals.vegetarian")} />
    <PolicyCheckRow label="Jain Food" checked={checks["meals.jainFood"]} onToggle={() => onToggleCheck("meals.jainFood")} />
    <PolicyCheckRow label="No Onion & Garlic" checked={checks["meals.noOnionGarlic"]} onToggle={() => onToggleCheck("meals.noOnionGarlic")} />
    <PolicyCheckRow label="Charge for meals outside the published plan" checked={checks["meals.chargeOutsidePlan"]} onToggle={() => onToggleCheck("meals.chargeOutsidePlan")} />
  </View>
);

const styles = StyleSheet.create({
  title: { fontSize: 22, fontWeight: "700", color: "#212529" },
  subtitle: { fontSize: 13, color: "#6C757D", marginTop: 4, marginBottom: 12 },
  sectionHeading: { fontSize: 14, fontWeight: "700", color: "#212529", marginBottom: 10 },
});