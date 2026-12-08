import React, { useState } from "react";
import { Alert, Platform, StyleSheet, TouchableOpacity, View } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Text } from "../../components/Text";
import { useNav } from "../../navigation/NavContext";
import { apiRequest, setStoredToken } from "../../services/api";
import { storage } from "../../services/storage";
import { uploadYatraCover } from "../../services/uploads";

import { StepIndicator } from "./StepIndicator";
import { QuickYatraSetupStep, type SetupFormData } from "./QuickYatraSetupStep";
import { YatraDetailsStep, type DetailsFormData } from "./YatraDetailsStep";
import { ServicesStep } from "./ServicesStep";
import { PaymentMethodStep, type PaymentFormData } from "./PaymentMethodStep";
import { YatraReviewStep } from "./YatraReviewStep";
import { SuccessStep } from "./SuccessStep";

function dateToIso(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function addDays(value: string, days: number): string {
  const [year, month, day] = value.split("-").map(Number);
  return dateToIso(new Date(year, month - 1, day + days));
}

function formatDate(value: string): string {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function createInitialSetupData(): SetupFormData {
  const startDate = addDays(dateToIso(new Date()), 1);
  const durationDays = 4;
  return {
    destination: "Vrindavan Dham",
    durationDays,
    startDate,
    endDate: addDays(startDate, durationDays - 1),
    yatriCount: 10,
    audience: "Youth",
  };
}

export default function CreateYatraScreen() {
  const { pop, resetTo, setUser } = useNav();
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [createdYatraId, setCreatedYatraId] = useState<string | null>(null);

  // Step 1 State: Merged Setup Screen
  const [setupData, setSetupData] = useState<SetupFormData>(createInitialSetupData);

  // Step 2 State: Details
  const [detailsData, setDetailsData] = useState<DetailsFormData>({
    yatraName: "Vrindavan Dham Yatra",
    description: "Kartik Masa sacred pilgrimage with full parikrama.",
    registrationAccess: "Open Registration",
  });
  const [customYatraName, setCustomYatraName] = useState(false);

  // Step 3 State: Services
  const [selectedServices, setSelectedServices] = useState<string[]>([
    "local_transport",
    "travel",
    "stay",
  ]);

  // Step 4 State: Payment
  const [paymentData, setPaymentData] = useState<PaymentFormData>({
    upiId: "vrindavan.yatra@apl",
    upiPhone: "+91 98765 43210",
    accountHolder: "Yatra Sevak Trust",
    accountNumber: "123456789012",
    ifscCode: "HDFC0001234",
    bankBranch: "Mathura Main",
    paymentUrl: "https://rzp.io/l/vrindavan",
    buttonLabel: "Pay via Gateway",
  });

  const handleSetupChange = (fields: Partial<SetupFormData>) => {
    setSetupData((previous) => ({ ...previous, ...fields }));
    if (fields.destination?.trim() && !customYatraName) {
      const shortDestination = fields.destination.split(",")[0].trim();
      setDetailsData((previous) => ({
        ...previous,
        yatraName: `${shortDestination} Yatra`,
      }));
    }
  };

  const handleDetailsChange = (fields: Partial<DetailsFormData>) => {
    setDetailsData((previous) => ({ ...previous, ...fields }));
    if (fields.yatraName !== undefined) setCustomYatraName(true);
  };

  const toggleService = (id: string) => {
    setSelectedServices((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  };

  const handlePickCover = async () => {
    try {
      if (Platform.OS !== "web") {
        const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!permission.granted) {
          Alert.alert("Photo access required", "Allow photo access to choose a Yatra cover image.");
          return;
        }
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [16, 9],
        quality: 0.85,
      });
      if (result.canceled || !result.assets[0]) return;

      setUploadingCover(true);
      const coverImage = await uploadYatraCover(result.assets[0]);
      setDetailsData((current) => ({ ...current, coverImage }));
    } catch (error) {
      Alert.alert(
        "Cover image upload failed",
        error instanceof Error ? error.message : "Please try again."
      );
    } finally {
      setUploadingCover(false);
    }
  };

  const handleNext = async () => {
    if (currentStep === 1 && !setupData.destination.trim()) {
      Alert.alert(
        "Choose a destination",
        "Select a popular Yatra or choose a place from Ola Maps search."
      );
      return;
    }

    if (currentStep < 5) {
      setCurrentStep((c) => c + 1);
    } else if (currentStep === 5) {
      const today = dateToIso(new Date());
      if (
        setupData.startDate <= today ||
        setupData.endDate <= today ||
        setupData.endDate < setupData.startDate
      ) {
        Alert.alert("Select future dates", "Choose Yatra dates that start after today.");
        setCurrentStep(1);
        return;
      }

      // Create on Backend
      try {
        setLoading(true);
        const response = await apiRequest("/yatras", "POST", {
          title: detailsData.yatraName,
          description: detailsData.description,
          coverImage: detailsData.coverImage,
          destinationLocation: setupData.destination,
          locationDetails: {
            audience: setupData.audience,
            month: new Date(`${setupData.startDate}T00:00:00`).toLocaleDateString("en-US", {
              month: "short",
              year: "2-digit",
            }),
          },
          durationDays: setupData.durationDays,
          startDate: setupData.startDate,
          endDate: setupData.endDate,
          maxPeople: setupData.yatriCount,
          registrationAccess: detailsData.registrationAccess,
          services: selectedServices,
          payment: paymentData,
        });

        setCreatedYatraId(response.yatra.id);
        if (response.token) {
          await setStoredToken(response.token);
        }
        const storedUser = await storage.getItem("yatra_user");
        if (response.user) {
          const updatedUser = {
            ...(storedUser ? JSON.parse(storedUser) : {}),
            ...response.user,
          };
          await storage.setItem("yatra_user", JSON.stringify(updatedUser));
          setUser(updatedUser);
        }
        setCurrentStep(6); // Go to Success Screen
      } catch (err: any) {
        Alert.alert("Submission Error", err.message || "Failed to create draft Yatra.");
      } finally {
        setLoading(false);
      }
    }
  };

  const handleBack = () => {
    if (currentStep > 1 && currentStep <= 5) {
      setCurrentStep((c) => c - 1);
    } else {
      pop();
    }
  };

  // Header Title
  const getHeaderTitle = () => {
    switch (currentStep) {
      case 1:
        return "Quick Yatra Setup";
      case 2:
        return "Yatra Details";
      case 3:
        return "Services";
      case 4:
        return "Payment Method";
      case 5:
        return "Yatra Review";
      default:
        return "";
    }
  };

  if (currentStep === 6) {
    return (
      <View style={styles.container}>
        <SuccessStep
          yatraName={detailsData.yatraName}
          yatraId={createdYatraId || ""}
          destination={setupData.destination}
          datesText={`${formatDate(setupData.startDate)} – ${formatDate(setupData.endDate)}`}
          onGoHome={() => resetTo("Places")}
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Top Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backArrow}>
          <Text style={styles.backArrowText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{getHeaderTitle()}</Text>
        {currentStep === 1 ? (
          <TouchableOpacity
            onPress={() =>
              handleSetupChange(createInitialSetupData())
            }
          >
            <Text style={styles.resetText}>Reset</Text>
          </TouchableOpacity>
        ) : (
          <View style={{ width: 40 }} />
        )}
      </View>

      {/* 5-Step Bar */}
      <StepIndicator currentStep={currentStep} totalSteps={5} />

      {/* Body Screen */}
      <View style={styles.body}>
        {currentStep === 1 && (
          <QuickYatraSetupStep
            formData={setupData}
            onChange={handleSetupChange}
          />
        )}
        {currentStep === 2 && (
          <YatraDetailsStep
            destination={setupData.destination}
            durationDays={setupData.durationDays}
            startDate={`${formatDate(setupData.startDate)} – ${formatDate(setupData.endDate)}`}
            formData={detailsData}
            onChange={handleDetailsChange}
            uploadingCover={uploadingCover}
            onPickCover={() => void handlePickCover()}
          />
        )}
        {currentStep === 3 && (
          <ServicesStep
            selectedServices={selectedServices}
            onToggleService={toggleService}
          />
        )}
        {currentStep === 4 && (
          <PaymentMethodStep
            formData={paymentData}
            onChange={(fields) => setPaymentData((prev) => ({ ...prev, ...fields }))}
          />
        )}
        {currentStep === 5 && (
          <YatraReviewStep
            yatraName={detailsData.yatraName}
            description={detailsData.description}
            destination={setupData.destination}
            datesText={`${formatDate(setupData.startDate)} – ${formatDate(setupData.endDate)}`}
            accessType={detailsData.registrationAccess}
            servicesSummary={selectedServices.join(", ")}
            paymentSummary={paymentData.upiId || paymentData.accountHolder}
          />
        )}
      </View>

      {/* Bottom Sticky Action Bar */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.btnSecondary} onPress={handleBack}>
          <Text style={styles.btnSecondaryText}>Back</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.btnPrimary}
          onPress={handleNext}
          disabled={loading || (currentStep === 2 && uploadingCover)}
        >
          <Text style={styles.btnPrimaryText}>
            {loading
              ? "Creating..."
              : currentStep === 2 && uploadingCover
              ? "Uploading cover..."
              : currentStep === 5
              ? "Create Draft Yatra"
              : currentStep === 4
              ? "Continue to Review"
              : "Continue"}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    paddingTop: 16,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  backArrow: {
    padding: 6,
  },
  backArrowText: {
    fontSize: 22,
    color: "#212529",
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#212529",
  },
  resetText: {
    fontSize: 13,
    color: "#6C757D",
    fontWeight: "500",
  },
  body: {
    flex: 1,
    paddingHorizontal: 16,
  },
  footer: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderColor: "#F1F3F5",
    backgroundColor: "#FFFFFF",
    gap: 12,
  },
  btnSecondary: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#CED4DA",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
  },
  btnSecondaryText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#495057",
  },
  btnPrimary: {
    flex: 2,
    height: 48,
    borderRadius: 12,
    backgroundColor: "#E60050",
    alignItems: "center",
    justifyContent: "center",
  },
  btnPrimaryText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#FFFFFF",
  },
});