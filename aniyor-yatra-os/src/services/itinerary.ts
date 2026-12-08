import { apiRequest } from "./api";
import {
  DESTINATION_KNOWLEDGE_BASE,
  type DestinationKnowledgeNode,
} from "../data/destinationKnowledge";

export type StopCategory =
  | "Travel"
  | "Rest"
  | "Darshan"
  | "Food"
  | "Stay"
  | "Activity";

export type ItineraryEngine =
  | "destination_discovery"
  | "geographic_route"
  | "experience_activity"
  | "time_schedule"
  | "yatra_context"
  | "learning";

export interface ResearchReview {
  status: "complete" | "needs_review";
  unresolvedQuestions: string[];
  unverifiedFacts: string[];
}

export interface ItineraryResearchFact {
  topic: string;
  value: string;
  sourceUrl: string | null;
  verificationStatus: "verified" | "community_reported" | "ai_established";
  lastChecked: string | null;
  seasonalValidity: string | null;
  confidenceScore: number;
  unresolvedQuestions: string[];
}

export interface StopDurationBreakdown {
  travelMinutes?: number;
  entryOrientationMinutes?: number;
  internalMovementMinutes?: number;
  darshanExperienceMinutes?: number;
  plannedActivityMinutes?: number;
  waitingGroupBufferMinutes?: number;
}

export interface ActivityLogistics {
  speaker?: string | null;
  seatingNeeds?: string | null;
  equipmentNeeds?: string[];
  weatherExposure?: string | null;
  permissionStatus?: "confirmed" | "required" | "unknown";
  capacityStatus?: "available" | "limited" | "unknown";
}

export interface RouteLogistics {
  startLocation?: string | null;
  endLocation?: string | null;
  vehicleAccess?: "large_vehicle" | "restricted" | "unknown";
  practicalDropOff?: string | null;
  lastMileMode?: "walk" | "e_rickshaw" | "small_vehicle" | "unknown";
  lastMileDistance?: string | null;
  lastMileMinutes?: number | null;
  accessibilityNotes?: string | null;
}

export interface SelectedExperience {
  id: string;
  name: string;
  category: string;
  kind?: "darshan" | "parikrama" | "kirtan" | "japa" | "class" | "discussion" | "other";
  logistics?: ActivityLogistics;
}

export interface ItineraryStop {
  id?: string;
  stopOrder?: number;
  time: string;
  title: string;
  category: StopCategory;
  icon: string;
  duration: string;
  notes?: string | null;
  locationName?: string | null;
  locationGeo?: {
    latitude?: number | string;
    longitude?: number | string;
    lat?: number | string;
    lng?: number | string;
  } | null;
  durationBreakdown?: StopDurationBreakdown;
  activityLogistics?: ActivityLogistics;
  routeLogistics?: RouteLogistics;
  researchReview?: ResearchReview;
  researchFacts?: ItineraryResearchFact[];
  destinationNodeId?: string | null;
  fixedCommitment?: boolean;
}

const DURATION_COMPONENTS: (keyof StopDurationBreakdown)[] = [
  "travelMinutes",
  "entryOrientationMinutes",
  "internalMovementMinutes",
  "darshanExperienceMinutes",
  "plannedActivityMinutes",
  "waitingGroupBufferMinutes",
];

export function getStopDurationTotalMinutes(
  breakdown?: StopDurationBreakdown
): number | null {
  if (!breakdown) return null;
  const values = DURATION_COMPONENTS.map((component) => breakdown[component]);
  if (values.some((value) => value === undefined || !Number.isFinite(value) || value < 0)) {
    return null;
  }
  return values.reduce<number>((total, value) => total + (value ?? 0), 0);
}

export function getStopDurationBreakdownLabel(
  breakdown?: StopDurationBreakdown
): string | null {
  const total = getStopDurationTotalMinutes(breakdown);
  if (total === null || !breakdown) return null;
  const components: [keyof StopDurationBreakdown, string][] = [
    ["travelMinutes", "Travel"],
    ["entryOrientationMinutes", "Entry/orientation"],
    ["internalMovementMinutes", "Internal movement"],
    ["darshanExperienceMinutes", "Darshan/experience"],
    ["plannedActivityMinutes", "Planned activity"],
    ["waitingGroupBufferMinutes", "Waiting/group buffer"],
  ];
  const detail = components
    .map(([key, label]) => `${label} ${breakdown[key]}m`)
    .join(" + ");
  return `${detail} = ${total} min`;
}

export interface ItineraryDay {
  id?: string;
  dayNumber: number;
  calendarDate?: string | null;
  title: string;
  subtitle?: string | null;
  distance?: string | null;
  daySummary?: string | null;
  paceTag?: string | null;
  anchorEvents?: string[];
  stops: ItineraryStop[];
}

interface ItineraryDaysResponse {
  success: boolean;
  count: number;
  itineraryDays: ItineraryDay[];
  researchReview?: ResearchReview;
  overallSummary?: string;
}

export interface ItineraryGenerationResponse extends ItineraryDaysResponse {}
export type ItinerarySnapshot = Pick<
  ItineraryDaysResponse,
  "itineraryDays" | "researchReview" | "overallSummary"
>;

export interface ItineraryOrchestrationRequest {
  selectedExperiences: SelectedExperience[];
  pace: string;
  fixedCommitments?: Array<{
    title: string;
    startTime: string;
    dayNumber?: number;
    date?: string;
    venue?: string;
  }>;
  orchestration: {
    version: 1;
    engines: ItineraryEngine[];
    knowledgeBase: {
      version: string;
      nodes: DestinationKnowledgeNode[];
    };
    research: {
      requiredBeforeScheduling: true;
      verifyOnline: true;
      doNotInferTimings: true;
      reportUnresolvedQuestions: true;
      requiredFactMetadata: [
        "sourceUrl",
        "verificationStatus",
        "lastChecked",
        "seasonalValidity",
        "confidenceScore",
        "unresolvedQuestions"
      ];
    };
    scheduling: {
      totalDurationComponents: [
        "travel",
        "entryOrientation",
        "internalMovement",
        "darshanExperience",
        "plannedActivity",
        "waitingGroupBuffer"
      ];
      conflictPriority: [
        "fixedSpiritualCommitments",
        "fixedLogistics",
        "timeSensitiveWindows",
        "geographicOptimization",
        "flexibleExperiencesAndRest",
        "movementAndQueueBuffers"
      ];
      keepArrivalDepartureDaysLight: true;
      useAnchorProgrammes: true;
      calculateLastMileFromActualStart: true;
      flagUnknownGroupAndMobilityNeeds: true;
      synchronizeOverallAndDayWiseViews: true;
      contextSources: ["yatraRecord", "accommodationBookings", "groupRoster", "transportBookings"];
      requiredContext: ["actualStartLocation", "groupSize", "mobilityNeeds", "arrivalDepartureTimes"];
    };
    response: {
      includeOverallSummary: true;
      includeDayWiseSchedule: true;
      includeResearchReview: true;
      includeActivityLogistics: true;
      includeRouteLogistics: true;
    };
  };
}

const ITINERARY_ENGINES: ItineraryEngine[] = [
  "destination_discovery",
  "geographic_route",
  "experience_activity",
  "time_schedule",
  "yatra_context",
  "learning",
];

export function createItineraryOrchestrationRequest(
  selectedExperiences: SelectedExperience[],
  pace: string
): ItineraryOrchestrationRequest {
  return {
    selectedExperiences,
    pace,
    orchestration: {
      version: 1,
      engines: ITINERARY_ENGINES,
      knowledgeBase: {
        version: DESTINATION_KNOWLEDGE_BASE.version,
        nodes: DESTINATION_KNOWLEDGE_BASE.nodes,
      },
      research: {
        requiredBeforeScheduling: true,
        verifyOnline: true,
        doNotInferTimings: true,
        reportUnresolvedQuestions: true,
        requiredFactMetadata: [
          "sourceUrl",
          "verificationStatus",
          "lastChecked",
          "seasonalValidity",
          "confidenceScore",
          "unresolvedQuestions",
        ],
      },
      scheduling: {
        totalDurationComponents: [
          "travel",
          "entryOrientation",
          "internalMovement",
          "darshanExperience",
          "plannedActivity",
          "waitingGroupBuffer",
        ],
        conflictPriority: [
          "fixedSpiritualCommitments",
          "fixedLogistics",
          "timeSensitiveWindows",
          "geographicOptimization",
          "flexibleExperiencesAndRest",
          "movementAndQueueBuffers",
        ],
        keepArrivalDepartureDaysLight: true,
        useAnchorProgrammes: true,
        calculateLastMileFromActualStart: true,
        flagUnknownGroupAndMobilityNeeds: true,
        synchronizeOverallAndDayWiseViews: true,
        contextSources: [
          "yatraRecord",
          "accommodationBookings",
          "groupRoster",
          "transportBookings",
        ],
        requiredContext: [
          "actualStartLocation",
          "groupSize",
          "mobilityNeeds",
          "arrivalDepartureTimes",
        ],
      },
      response: {
        includeOverallSummary: true,
        includeDayWiseSchedule: true,
        includeResearchReview: true,
        includeActivityLogistics: true,
        includeRouteLogistics: true,
      },
    },
  };
}

export async function generateItinerary(
  yatraId: string,
  selectedExperiences: SelectedExperience[],
  pace = "Balanced pace",
  fixedCommitments?: ItineraryOrchestrationRequest["fixedCommitments"]
): Promise<ItineraryGenerationResponse> {
  return apiRequest(`/yatras/${yatraId}/itinerary/generate-ai`, "POST", {
    ...createItineraryOrchestrationRequest(selectedExperiences, pace),
    ...(fixedCommitments ? { fixedCommitments } : {}),
  });
}

export async function getItinerary(yatraId: string): Promise<ItineraryDay[]> {
  const snapshot = await getItinerarySnapshot(yatraId);
  return snapshot.itineraryDays;
}

export async function getItinerarySnapshot(
  yatraId: string
): Promise<ItinerarySnapshot> {
  const response = await apiRequest<ItineraryDaysResponse>(
    `/yatras/${yatraId}/itinerary`
  );
  return response;
}

export interface AddItineraryStopInput {
  dayNumber: number;
  time: string;
  title: string;
  category: StopCategory;
  icon: string;
  duration: string;
  notes: string;
}

const SCHEDULE_SYNC_POLICY = {
  recalculateDependentTimes: true,
  regenerateDaySummaries: true,
  regenerateOverallSummary: true,
  preserveFixedAnchors: true,
} as const;

export async function addItineraryStop(
  yatraId: string,
  stop: AddItineraryStopInput
): Promise<void> {
  await apiRequest(`/yatras/${yatraId}/itinerary/stops`, "POST", {
    ...stop,
    scheduleSync: SCHEDULE_SYNC_POLICY,
  });
}

export async function updateItineraryStop(
  yatraId: string,
  dayNumber: number,
  stopId: string,
  stop: Omit<AddItineraryStopInput, "dayNumber">
): Promise<void> {
  await apiRequest(
    `/yatras/${yatraId}/itinerary/days/${dayNumber}/stops/${stopId}`,
    "PUT",
    { ...stop, scheduleSync: SCHEDULE_SYNC_POLICY }
  );
}

export async function removeItineraryStop(
  yatraId: string,
  dayNumber: number,
  stopId: string
): Promise<void> {
  await apiRequest(
    `/yatras/${yatraId}/itinerary/days/${dayNumber}/stops/${stopId}`,
    "DELETE",
    { scheduleSync: SCHEDULE_SYNC_POLICY }
  );
}

export async function moveItineraryStop(
  yatraId: string,
  dayNumber: number,
  stopId: string,
  direction: "up" | "down"
): Promise<void> {
  await apiRequest(
    `/yatras/${yatraId}/itinerary/days/${dayNumber}/stops/${stopId}`,
    "PATCH",
    { direction, scheduleSync: SCHEDULE_SYNC_POLICY }
  );
}
