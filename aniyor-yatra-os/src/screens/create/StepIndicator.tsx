import React from "react";
import { StyleSheet, View } from "react-native";
import { Text } from "../../components/Text";

interface StepIndicatorProps {
  currentStep: number; // 1 to 5
  totalSteps?: number;
}

export const StepIndicator: React.FC<StepIndicatorProps> = ({
  currentStep,
  totalSteps = 5,
}) => {
  return (
    <View style={styles.container}>
      {Array.from({ length: totalSteps }).map((_, i) => {
        const stepNum = i + 1;
        const isCompleted = stepNum < currentStep;
        const isActive = stepNum === currentStep;

        return (
          <React.Fragment key={stepNum}>
            <View
              style={[
                styles.circle,
                isCompleted && styles.circleCompleted,
                isActive && styles.circleActive,
              ]}
            >
              <Text
                style={[
                  styles.circleText,
                  (isCompleted || isActive) && styles.circleTextActive,
                ]}
              >
                {isCompleted ? "✓" : stepNum}
              </Text>
            </View>
            {i < totalSteps - 1 && (
              <View
                style={[
                  styles.line,
                  stepNum < currentStep && styles.lineCompleted,
                ]}
              />
            )}
          </React.Fragment>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
  },
  circle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#F1F3F5",
    alignItems: "center",
    justifyContent: "center",
  },
  circleActive: {
    backgroundColor: "#E60050",
  },
  circleCompleted: {
    backgroundColor: "#E60050",
  },
  circleText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#868E96",
  },
  circleTextActive: {
    color: "#FFFFFF",
  },
  line: {
    flex: 1,
    height: 2,
    backgroundColor: "#E9ECEF",
    marginHorizontal: 4,
    maxWidth: 38,
  },
  lineCompleted: {
    backgroundColor: "#E60050",
  },
});