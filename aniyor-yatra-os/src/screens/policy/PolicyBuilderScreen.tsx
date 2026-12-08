import React, { useCallback, useEffect, useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import { Text } from "../../components/Text";
import { useNav } from "../../navigation/NavContext";
import { apiRequest } from "../../services/api";

import { PolicyHeader } from "./PolicyComponents";
import { Step1General } from "./steps/Step1General";
import { Step2Eligibility } from "./steps/Step2Eligibility";
import { Step3Registration } from "./steps/Step3Registration";
import { Step4Fees } from "./steps/Step4Fees";
import { Step5Accommodation } from "./steps/Step5Accommodation";
import { Step6Cancellation } from "./steps/Step6Cancellation";
import { Step7Substitution } from "./steps/Step7Substitution";
import { Step8Travel } from "./steps/Step8Travel";
import { Step9Meals } from "./steps/Step9Meals";
import { Step10Conduct } from "./steps/Step10Conduct";
import { Step11ChildrenHealth } from "./steps/Step11ChildrenHealth";
import { Step12ForceMajeure } from "./steps/Step12ForceMajeure";
import { Step13Privacy } from "./steps/Step13Privacy";
import { Step14Liability } from "./steps/Step14Liability";
import { Step15CustomClauses } from "./steps/Step15CustomClauses";
import { Step16ReviewPublish } from "./steps/Step16ReviewPublish";
import { FullPolicyPreviewModal } from "./FullPolicyPreviewModal";

interface PolicyBuilderProps {
  yatraId: string;
  yatraTitle?: string;
}

function createInitialPolicyData() {
  return {
    inclusions: {
      accommodation: true,
      mainTravel: false,
      localTransport: true,
      yatraKit: true,
      activities: true,
      food: true,
    },
    eligibility: "age",
    minAge: "12",
    maxAge: "65",
    regType: "online" as "online" | "offline",
    regRules: { waitlist: true, lateReg: false, transfer: true },
    hotelType: "hotel",
    roomSharing: "Twin Sharing",
    refundModel: "strict",
    allowSub: true,
    mealPlan: "all",
    requireMedAssistance: false,
    allowPromo: true,
    shareContact: false,
    keepConfidential: true,
    checkOptions: {
      "fees.payment.upi": true,
      "fees.payment.bankTransfer": true,
      "fees.payment.card": true,
      "fees.inclusion.accommodation": true,
      "fees.inclusion.meals": true,
      "fees.inclusion.mainTravel": false,
      "fees.inclusion.localTransport": true,
      "fees.inclusion.yatraKit": true,
      "fees.inclusion.activities": true,
      "refund.deductGatewayCharges": true,
      "refund.exceptionalApprovalRequired": true,
      "substitution.immediateFamilyOnly": true,
      "substitution.priorApprovalRequired": true,
      "substitution.noAdditionalFee": false,
      "substitution.eligibilityVerification": true,
      "travel.pickupDrop": true,
      "travel.scheduledMovements": true,
      "travel.missedTransportSelfArranged": true,
      "meals.vegetarian": true,
      "meals.jainFood": false,
      "meals.noOnionGarlic": false,
      "meals.chargeOutsidePlan": false,
      "conduct.vaishnavaEtiquette": true,
      "conduct.avoidNonVeg": true,
      "conduct.noIntoxication": true,
      "conduct.maintainCleanliness": true,
      "conduct.respectTempleTraditions": true,
      "disciplinary.warning": true,
      "disciplinary.restrictionFromActivities": true,
      "disciplinary.removalFromYatra": true,
      "children.minorGuardianConsent": true,
      "health.fitnessDeclaration": true,
      "health.carryMedicines": true,
      "health.emergencyContacts": true,
      "health.insuranceRequired": true,
      "health.accessibilityRequests": true,
      "forceMajeure.naturalDisasters": true,
      "forceMajeure.politicalUnrest": true,
      "forceMajeure.weatherConditions": true,
      "forceMajeure.governmentRegulations": true,
      "communication.yatraApp": true,
      "communication.email": true,
      "communication.sms": false,
      "communication.whatsapp": true,
      "privacy.separatePromoConsent": true,
      "privacy.noPhotographyInSanctum": true,
      "liability.participantResponsibility": true,
      "liability.noPersonalLossLiability": true,
      "liability.followLocalLaws": true,
      "liability.reportLostProperty": true,
      "liability.escalateComplaints": true,
    } as Record<string, boolean>,
    customClauses: [
      { id: "1", label: "Photography usage rights", enabled: true },
      { id: "2", label: "Volunteer participation", enabled: false },
      { id: "3", label: "COVID-19 guidelines", enabled: true },
    ],
    isPublished: false,
  };
}

type PolicyFormState = ReturnType<typeof createInitialPolicyData>;
type PolicyRecord = Record<string, unknown>;

const inclusionCheckKeys = {
  accommodation: "fees.inclusion.accommodation",
  food: "fees.inclusion.meals",
  mainTravel: "fees.inclusion.mainTravel",
  localTransport: "fees.inclusion.localTransport",
  yatraKit: "fees.inclusion.yatraKit",
  activities: "fees.inclusion.activities",
} satisfies Record<keyof PolicyFormState["inclusions"], string>;

function asRecord(value: unknown): PolicyRecord {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? value as PolicyRecord
    : {};
}

function mergeBooleanValues<T extends Record<string, boolean>>(
  defaults: T,
  ...sources: PolicyRecord[]
): T {
  const merged: Record<string, boolean> = { ...defaults };
  for (const source of sources) {
    for (const key of Object.keys(defaults)) {
      const value = source[key];
      if (typeof value === "boolean") merged[key] = value;
    }
  }
  return merged as T;
}

function readClauses(
  value: unknown,
  fallback: PolicyFormState["customClauses"]
): PolicyFormState["customClauses"] {
  if (!Array.isArray(value)) return fallback;
  return value.filter((clause): clause is PolicyFormState["customClauses"][number] =>
    !!clause &&
    typeof clause === "object" &&
    typeof clause.id === "string" &&
    typeof clause.label === "string" &&
    typeof clause.enabled === "boolean"
  );
}

function policyDataFromRecord(policy: PolicyRecord | null): PolicyFormState {
  const defaults = createInitialPolicyData();
  if (!policy) return defaults;

  const formData = asRecord(policy.form_data);
  const inclusions = asRecord(policy.inclusions);
  const regRules = asRecord(policy.reg_rules);
  const substitution = asRecord(policy.substitution_conditions);
  const transport = asRecord(policy.local_transport_rules);
  const dietary = asRecord(policy.dietary_preferences);
  const conduct = asRecord(policy.conduct_guidelines);
  const discipline = asRecord(policy.disciplinary_actions);
  const health = asRecord(policy.health_requirements);
  const acceptedPaymentOptions = Array.isArray(policy.accepted_payment_options)
    ? policy.accepted_payment_options
    : [];
  const forceMajeureEvents = Array.isArray(policy.covered_force_majeure_events)
    ? policy.covered_force_majeure_events
    : [];
  const communicationChannels = Array.isArray(policy.official_comm_channels)
    ? policy.official_comm_channels
    : [];
  const legacyChecks: PolicyRecord = {
    "fees.payment.upi": acceptedPaymentOptions.includes("UPI"),
    "fees.payment.bankTransfer": acceptedPaymentOptions.includes("Bank Transfer"),
    "fees.payment.card": acceptedPaymentOptions.includes("Credit / Debit Card"),
    "fees.inclusion.accommodation": inclusions.accommodation,
    "fees.inclusion.meals": inclusions.food,
    "fees.inclusion.mainTravel": inclusions.mainTravel,
    "fees.inclusion.localTransport": inclusions.localTransport,
    "fees.inclusion.yatraKit": inclusions.yatraKit,
    "fees.inclusion.activities": inclusions.activities,
    "refund.deductGatewayCharges": policy.deduct_gateway_charges,
    "refund.exceptionalApprovalRequired": policy.exceptional_approval_required,
    "substitution.immediateFamilyOnly": substitution.immediateFamilyOnly,
    "substitution.priorApprovalRequired": substitution.priorApprovalRequired,
    "substitution.noAdditionalFee": substitution.noAdditionalFee,
    "substitution.eligibilityVerification": substitution.eligibilityVerification,
    "travel.pickupDrop": transport.pickupDrop,
    "travel.scheduledMovements": transport.scheduledMovements,
    "travel.missedTransportSelfArranged": transport.missedTransportSelfArranged,
    "meals.vegetarian": dietary.vegetarian,
    "meals.jainFood": dietary.jainFood,
    "meals.noOnionGarlic": dietary.noOnionGarlic,
    "meals.chargeOutsidePlan": dietary.chargeOutsidePlan,
    "conduct.vaishnavaEtiquette": conduct.vaishnavaEtiquette,
    "conduct.avoidNonVeg": conduct.avoidNonVeg,
    "conduct.noIntoxication": conduct.noIntoxication,
    "conduct.maintainCleanliness": conduct.maintainCleanliness,
    "conduct.respectTempleTraditions": conduct.respectTempleTraditions,
    "disciplinary.warning": discipline.warning,
    "disciplinary.restrictionFromActivities": discipline.restrictionFromActivities,
    "disciplinary.removalFromYatra": discipline.removalFromYatra,
    "children.minorGuardianConsent": policy.minor_guardian_consent,
    "health.fitnessDeclaration": health.fitnessDeclaration,
    "health.carryMedicines": health.carryMedicines,
    "health.emergencyContacts": health.emergencyContacts,
    "health.insuranceRequired": health.insuranceRequired,
    "forceMajeure.naturalDisasters": forceMajeureEvents.includes("Natural disasters"),
    "forceMajeure.politicalUnrest": forceMajeureEvents.includes("Political unrest"),
    "forceMajeure.weatherConditions": forceMajeureEvents.includes("Weather conditions"),
    "forceMajeure.governmentRegulations": forceMajeureEvents.includes("Government regulations"),
    "communication.yatraApp": communicationChannels.includes("Yatra app"),
    "communication.email": communicationChannels.includes("Email"),
    "communication.sms": communicationChannels.includes("SMS"),
    "communication.whatsapp": communicationChannels.includes("WhatsApp"),
    "privacy.separatePromoConsent": policy.separate_promo_consent,
    "privacy.noPhotographyInSanctum": policy.no_photography_in_sanctum,
  };
  const savedFormInclusions = asRecord(formData.inclusions);
  const savedRegRules = asRecord(formData.regRules);
  const savedCheckOptions = asRecord(formData.checkOptions);

  return {
    ...defaults,
    inclusions: mergeBooleanValues(
      defaults.inclusions,
      inclusions,
      savedFormInclusions
    ),
    eligibility: typeof formData.eligibility === "string"
      ? formData.eligibility
      : typeof policy.eligibility_type === "string"
        ? policy.eligibility_type
        : defaults.eligibility,
    minAge: String(formData.minAge ?? policy.min_age ?? defaults.minAge),
    maxAge: String(formData.maxAge ?? policy.max_age ?? defaults.maxAge),
    regType: formData.regType === "offline" || policy.reg_type === "offline"
      ? "offline"
      : "online",
    regRules: mergeBooleanValues(
      defaults.regRules,
      {
        waitlist: regRules.enableWaitingList,
        lateReg: regRules.allowLateRegistration,
        transfer: regRules.allowRegistrationTransfer,
      },
      savedRegRules
    ),
    hotelType: typeof formData.hotelType === "string"
      ? formData.hotelType
      : typeof policy.accommodation_type === "string"
        ? policy.accommodation_type
        : defaults.hotelType,
    roomSharing: typeof formData.roomSharing === "string"
      ? formData.roomSharing
      : typeof policy.room_sharing === "string"
        ? policy.room_sharing
        : defaults.roomSharing,
    refundModel: typeof formData.refundModel === "string"
      ? formData.refundModel
      : typeof policy.refund_model === "string"
        ? policy.refund_model
        : defaults.refundModel,
    allowSub: typeof formData.allowSub === "boolean"
      ? formData.allowSub
      : typeof policy.allow_substitution === "boolean"
        ? policy.allow_substitution
        : defaults.allowSub,
    mealPlan: typeof formData.mealPlan === "string"
      ? formData.mealPlan
      : typeof policy.meal_plan === "string"
        ? policy.meal_plan
        : defaults.mealPlan,
    requireMedAssistance: typeof formData.requireMedAssistance === "boolean"
      ? formData.requireMedAssistance
      : typeof policy.require_medical_assistance === "boolean"
        ? policy.require_medical_assistance
        : defaults.requireMedAssistance,
    allowPromo: typeof formData.allowPromo === "boolean"
      ? formData.allowPromo
      : typeof policy.allow_promotional_media === "boolean"
        ? policy.allow_promotional_media
        : defaults.allowPromo,
    shareContact: typeof formData.shareContact === "boolean"
      ? formData.shareContact
      : typeof policy.share_contact_with_group === "boolean"
        ? policy.share_contact_with_group
        : defaults.shareContact,
    keepConfidential: typeof formData.keepConfidential === "boolean"
      ? formData.keepConfidential
      : typeof policy.keep_participant_data_confidential === "boolean"
        ? policy.keep_participant_data_confidential
        : defaults.keepConfidential,
    checkOptions: mergeBooleanValues(
      defaults.checkOptions,
      legacyChecks,
      savedCheckOptions
    ),
    customClauses: readClauses(
      formData.customClauses ?? policy.custom_clauses,
      defaults.customClauses
    ),
    isPublished: typeof formData.isPublished === "boolean"
      ? formData.isPublished
      : policy.is_published === true,
  };
}

function buildPolicyPayload(data: PolicyFormState, isPublished: boolean) {
  const checked = (key: string) => data.checkOptions[key] === true;
  const selected = (options: Array<[string, string]>) =>
    options.filter(([key]) => checked(key)).map(([, value]) => value);

  return {
    inclusions: data.inclusions,
    eligibilityType: data.eligibility,
    minAge: Number(data.minAge),
    maxAge: Number(data.maxAge),
    regType: data.regType,
    regRules: {
      enableWaitingList: data.regRules.waitlist,
      allowLateRegistration: data.regRules.lateReg,
      allowRegistrationTransfer: data.regRules.transfer,
    },
    yatraFee: 18000,
    acceptedPaymentOptions: selected([
      ["fees.payment.upi", "UPI"],
      ["fees.payment.bankTransfer", "Bank Transfer"],
      ["fees.payment.card", "Credit / Debit Card"],
    ]),
    accommodationType: data.hotelType,
    roomSharing: data.roomSharing,
    refundModel: data.refundModel,
    deductGatewayCharges: checked("refund.deductGatewayCharges"),
    exceptionalApprovalRequired: checked("refund.exceptionalApprovalRequired"),
    allowSubstitution: data.allowSub,
    substitutionConditions: {
      immediateFamilyOnly: checked("substitution.immediateFamilyOnly"),
      priorApprovalRequired: checked("substitution.priorApprovalRequired"),
      noAdditionalFee: checked("substitution.noAdditionalFee"),
      eligibilityVerification: checked("substitution.eligibilityVerification"),
    },
    mainTravelSelfArranged: true,
    localTransportRules: {
      pickupDrop: checked("travel.pickupDrop"),
      scheduledMovements: checked("travel.scheduledMovements"),
      missedTransportSelfArranged: checked("travel.missedTransportSelfArranged"),
    },
    mealPlan: data.mealPlan,
    dietaryPreferences: {
      vegetarian: checked("meals.vegetarian"),
      jainFood: checked("meals.jainFood"),
      noOnionGarlic: checked("meals.noOnionGarlic"),
      chargeOutsidePlan: checked("meals.chargeOutsidePlan"),
    },
    conductGuidelines: {
      vaishnavaEtiquette: checked("conduct.vaishnavaEtiquette"),
      avoidNonVeg: checked("conduct.avoidNonVeg"),
      noIntoxication: checked("conduct.noIntoxication"),
      maintainCleanliness: checked("conduct.maintainCleanliness"),
      respectTempleTraditions: checked("conduct.respectTempleTraditions"),
    },
    disciplinaryActions: {
      warning: checked("disciplinary.warning"),
      restrictionFromActivities: checked("disciplinary.restrictionFromActivities"),
      removalFromYatra: checked("disciplinary.removalFromYatra"),
    },
    minorGuardianConsent: checked("children.minorGuardianConsent"),
    requireMedicalAssistance: data.requireMedAssistance,
    healthRequirements: {
      fitnessDeclaration: checked("health.fitnessDeclaration"),
      carryMedicines: checked("health.carryMedicines"),
      emergencyContacts: checked("health.emergencyContacts"),
      insuranceRequired: checked("health.insuranceRequired"),
      accessibilityRequests: checked("health.accessibilityRequests"),
    },
    coveredForceMajeureEvents: selected([
      ["forceMajeure.naturalDisasters", "Natural disasters"],
      ["forceMajeure.politicalUnrest", "Political unrest"],
      ["forceMajeure.weatherConditions", "Weather conditions"],
      ["forceMajeure.governmentRegulations", "Government regulations"],
    ]),
    officialCommChannels: selected([
      ["communication.yatraApp", "Yatra app"],
      ["communication.email", "Email"],
      ["communication.sms", "SMS"],
      ["communication.whatsapp", "WhatsApp"],
    ]),
    allowPromotionalMedia: data.allowPromo,
    separatePromoConsent: checked("privacy.separatePromoConsent"),
    noPhotographyInSanctum: checked("privacy.noPhotographyInSanctum"),
    shareContactWithGroup: data.shareContact,
    keepParticipantDataConfidential: data.keepConfidential,
    customClauses: data.customClauses,
    isPublished,
    formData: { ...data, isPublished },
  };
}

export default function PolicyBuilderScreen({ yatraId, yatraTitle }: PolicyBuilderProps) {
  const { pop, resetTo } = useNav();
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(true);
  const [policyLoaded, setPolicyLoaded] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [showPreviewModal, setShowPreviewModal] = useState<boolean>(false);
  const [policyData, setPolicyData] = useState<PolicyFormState>(createInitialPolicyData);

  const loadPolicy = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const response = await apiRequest<{ policy: PolicyRecord | null }>(
        `/yatras/${yatraId}/policies`
      );
      setPolicyData(policyDataFromRecord(response.policy));
      setPolicyLoaded(true);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to load policy.";
      setLoadError(message);
      Alert.alert("Unable to Load Policy", message);
    } finally {
      setLoading(false);
    }
  }, [yatraId]);

  useEffect(() => {
    void loadPolicy();
  }, [loadPolicy]);

  const savePolicy = async (isPublished = policyData.isPublished) => {
    await apiRequest(`/yatras/${yatraId}/policies`, "POST", buildPolicyPayload(policyData, isPublished));
  };

  const toggleInclusion = (key: keyof PolicyFormState["inclusions"]) =>
    setPolicyData((current) => {
      const value = !current.inclusions[key];
      return {
        ...current,
        inclusions: { ...current.inclusions, [key]: value },
        checkOptions: {
          ...current.checkOptions,
          [inclusionCheckKeys[key]]: value,
        },
      };
    });

  const toggleCheckOption = (key: string) =>
    setPolicyData((current) => {
      const inclusionKey = (
        Object.keys(inclusionCheckKeys) as Array<keyof PolicyFormState["inclusions"]>
      ).find((inclusion) => inclusionCheckKeys[inclusion] === key);
      const value = !current.checkOptions[key];
      return {
        ...current,
        checkOptions: { ...current.checkOptions, [key]: value },
        ...(inclusionKey
          ? { inclusions: { ...current.inclusions, [inclusionKey]: value } }
          : {}),
      };
    });

  const handleNext = async () => {
    if (loading) return;
    if (loadError) {
      await loadPolicy();
      return;
    }
    if (currentStep === 16) {
      await publishFinalPolicy();
      return;
    }

    setLoading(true);
    try {
      await savePolicy();
      setCurrentStep((current) => current + 1);
    } catch (error) {
      Alert.alert(
        "Unable to Save Policy",
        error instanceof Error ? error.message : "Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const publishFinalPolicy = async () => {
    try {
      setLoading(true);
      await savePolicy(true);
      setPolicyData((current) => ({ ...current, isPublished: true }));
      setShowPreviewModal(false);
      Alert.alert(
        "Policy Published",
        "Your Yatra Policy document has been saved and is visible to all yatris!",
        [{ text: "Go to Dashboard", onPress: () => resetTo("Places") }]
      );
    } catch (err) {
      Alert.alert(
        "Unable to Save Policy",
        err instanceof Error ? err.message : "Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    if (loading) return;
    if (!policyLoaded) {
      pop();
      return;
    }
    void (async () => {
      setLoading(true);
      try {
        await savePolicy();
        if (currentStep > 1) setCurrentStep((current) => current - 1);
        else pop();
      } catch (error) {
        Alert.alert(
          "Unable to Save Policy",
          error instanceof Error ? error.message : "Please try again."
        );
      } finally {
        setLoading(false);
      }
    })();
  };

  return (
    <View style={styles.container}>
      <PolicyHeader step={currentStep} total={16} onBack={handleBack} />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        pointerEvents={loading || loadError ? "none" : "auto"}
      >
        {currentStep === 1 && (
          <Step1General
            yatraName={yatraTitle || "Yatra"}
            inclusions={policyData.inclusions}
            onToggleInclusion={toggleInclusion}
          />
        )}
        {currentStep === 2 && (
          <Step2Eligibility
            eligibility={policyData.eligibility}
            minAge={policyData.minAge}
            maxAge={policyData.maxAge}
            onChange={(fields) => setPolicyData((p) => ({ ...p, ...fields }))}
          />
        )}
        {currentStep === 3 && (
          <Step3Registration
            regType={policyData.regType}
            rules={policyData.regRules}
            onToggleRule={(k) =>
              setPolicyData((p) => ({
                ...p,
                regRules: { ...p.regRules, [k]: !p.regRules[k] },
              }))
            }
            onChangeRegType={(t) => setPolicyData((p) => ({ ...p, regType: t }))}
          />
        )}
        {currentStep === 4 && (
          <Step4Fees
            checks={policyData.checkOptions}
            onToggleCheck={toggleCheckOption}
          />
        )}
        {currentStep === 5 && (
          <Step5Accommodation
            hotelType={policyData.hotelType}
            roomSharing={policyData.roomSharing}
            onChange={(f) => setPolicyData((p) => ({ ...p, ...f }))}
          />
        )}
        {currentStep === 6 && (
          <Step6Cancellation
            refundModel={policyData.refundModel}
            onSelectModel={(m) => setPolicyData((p) => ({ ...p, refundModel: m }))}
            checks={policyData.checkOptions}
            onToggleCheck={toggleCheckOption}
          />
        )}
        {currentStep === 7 && (
          <Step7Substitution
            allowSub={policyData.allowSub}
            onToggleSub={(v) => setPolicyData((p) => ({ ...p, allowSub: v }))}
            checks={policyData.checkOptions}
            onToggleCheck={toggleCheckOption}
          />
        )}
        {currentStep === 8 && (
          <Step8Travel
            checks={policyData.checkOptions}
            onToggleCheck={toggleCheckOption}
          />
        )}
        {currentStep === 9 && (
          <Step9Meals
            mealPlan={policyData.mealPlan}
            onSelectMeal={(m) => setPolicyData((p) => ({ ...p, mealPlan: m }))}
            checks={policyData.checkOptions}
            onToggleCheck={toggleCheckOption}
          />
        )}
        {currentStep === 10 && (
          <Step10Conduct
            checks={policyData.checkOptions}
            onToggleCheck={toggleCheckOption}
          />
        )}
        {currentStep === 11 && (
          <Step11ChildrenHealth
            requireMedAssistance={policyData.requireMedAssistance}
            onToggleMed={(v) =>
              setPolicyData((p) => ({ ...p, requireMedAssistance: v }))
            }
            checks={policyData.checkOptions}
            onToggleCheck={toggleCheckOption}
          />
        )}
        {currentStep === 12 && (
          <Step12ForceMajeure
            checks={policyData.checkOptions}
            onToggleCheck={toggleCheckOption}
          />
        )}
        {currentStep === 13 && (
          <Step13Privacy
            allowPromo={policyData.allowPromo}
            shareContact={policyData.shareContact}
            keepConfidential={policyData.keepConfidential}
            checks={policyData.checkOptions}
            onToggleCheck={toggleCheckOption}
            onTogglePromo={(v) => setPolicyData((p) => ({ ...p, allowPromo: v }))}
            onToggleContact={(v) =>
              setPolicyData((p) => ({ ...p, shareContact: v }))
            }
            onToggleConfidential={(v) =>
              setPolicyData((p) => ({ ...p, keepConfidential: v }))
            }
          />
        )}
        {currentStep === 14 && (
          <Step14Liability
            checks={policyData.checkOptions}
            onToggleCheck={toggleCheckOption}
          />
        )}
        {currentStep === 15 && (
          <Step15CustomClauses
            clauses={policyData.customClauses}
            onToggleClause={(id) =>
              setPolicyData((p) => ({
                ...p,
                customClauses: p.customClauses.map((c) =>
                  c.id === id ? { ...c, enabled: !c.enabled } : c
                ),
              }))
            }
            onAddClause={(text) =>
              setPolicyData((p) => ({
                ...p,
                customClauses: [
                  ...p.customClauses,
                  { id: Date.now().toString(), label: text, enabled: true },
                ],
              }))
            }
          />
        )}
        {currentStep === 16 && (
          <Step16ReviewPublish
            yatraName={yatraTitle || "Yatra"}
            datesText="12 – 18 Nov 2026"
            capacity={50}
            totalFee="₹ 18,000"
            onOpenPreview={() => setShowPreviewModal(true)}
          />
        )}
      </ScrollView>

      {/* Sticky Bottom Actions */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.btnBack} onPress={handleBack} activeOpacity={0.8}>
          <Text style={styles.btnBackText}>← Back</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.btnContinue}
          onPress={handleNext}
          activeOpacity={0.85}
          disabled={loading}
        >
          <Text style={styles.btnContinueText}>
            {loading
              ? policyLoaded ? "Saving..." : "Loading..."
              : loadError
              ? "Retry loading"
              : currentStep === 16
              ? "Publish Policy"
              : "Continue →"}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Full Document Preview Modal */}
      <FullPolicyPreviewModal
        visible={showPreviewModal}
        onClose={() => setShowPreviewModal(false)}
        onPublish={publishFinalPolicy}
        state={policyData}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    paddingTop: 14,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 32,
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
  btnBack: {
    flex: 1,
    height: 48,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "#CED4DA",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
  },
  btnBackText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#212529",
  },
  btnContinue: {
    flex: 2,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#E60050",
    alignItems: "center",
    justifyContent: "center",
  },
  btnContinueText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#FFFFFF",
  },
});