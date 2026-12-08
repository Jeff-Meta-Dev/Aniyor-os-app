import { apiRequest } from "./api";

export type YatraMember = {
  id: string;
  fullName: string;
  role: string;
  joinedAt?: string;
};

export type YatraStop = {
  id: string;
  stopOrder: number;
  scheduledTime: string;
  title: string;
  category: string;
  durationLabel?: string | null;
  notes?: string | null;
  locationName?: string | null;
};

export type ItineraryDay = {
  id: string;
  dayNumber: number;
  calendarDate?: string | null;
  title: string;
  subtitle?: string | null;
  distanceLabel?: string | null;
  summary?: string | null;
  stops: YatraStop[];
};

export type YatraPolicy = {
  [key: string]: unknown;
  effective_date?: string | null;
  inclusions?: Record<string, boolean>;
  eligibility_type?: string;
  min_age?: number | null;
  max_age?: number | null;
  reg_start_date?: string | null;
  reg_end_date?: string | null;
  reg_type?: string;
  reg_rules?: Record<string, boolean>;
  yatra_fee?: number | string | null;
  accepted_payment_options?: string[];
  initial_payment_deadline?: string | null;
  full_payment_deadline?: string | null;
  accommodation_type?: string;
  room_sharing?: string;
  refund_model?: string;
  refund_deadlines?: unknown[];
  deduct_gateway_charges?: boolean;
  exceptional_approval_required?: boolean;
  refund_processing_days?: number | null;
  allow_substitution?: boolean;
  substitution_deadline_days?: number | null;
  substitution_conditions?: Record<string, boolean>;
  main_travel_self_arranged?: boolean;
  reporting_deadline?: string | null;
  local_transport_rules?: Record<string, boolean>;
  meal_plan?: string;
  dietary_preferences?: Record<string, boolean>;
  conduct_guidelines?: Record<string, boolean>;
  disciplinary_actions?: Record<string, boolean>;
  minor_guardian_consent?: boolean;
  require_medical_assistance?: boolean;
  health_requirements?: Record<string, boolean>;
  covered_force_majeure_events?: string[];
  official_comm_channels?: string[];
  allow_promotional_media?: boolean;
  separate_promo_consent?: boolean;
  no_photography_in_sanctum?: boolean;
  share_contact_with_group?: boolean;
  keep_participant_data_confidential?: boolean;
  organizer_contact_phone?: string;
  organizer_contact_email?: string;
  custom_clauses?: Array<{ id?: string; label: string; enabled: boolean }>;
  is_published?: boolean;
  version?: string;
  form_data?: {
    inclusions?: Record<string, boolean>;
    regRules?: Record<string, boolean>;
    checkOptions?: Record<string, boolean>;
    customClauses?: Array<{ label: string; enabled: boolean }>;
    allowSub?: boolean;
    requireMedAssistance?: boolean;
    allowPromo?: boolean;
    shareContact?: boolean;
    keepConfidential?: boolean;
  };
};

export type Yatra = {
  id: string;
  title: string;
  invite_code: string;
  description?: string | null;
  destination: string;
  cover_image?: string | null;
  start_date: string;
  end_date: string;
  duration_days: number;
  max_people: number;
  current_people_count: number;
  status: string;
  user_group_role: string;
  services?: string[] | null;
  members: YatraMember[];
  itinerary_days: ItineraryDay[];
  policy: YatraPolicy | null;
};

export type InviteGroupTransport = {
  title: string;
  mode: string;
  route_name: string | null;
  pickup_point: string | null;
  dropoff_point: string | null;
  departure_time: string | null;
  arrival_time: string | null;
};

export type InviteGroupAccommodation = {
  property_name: string;
  location_address: string | null;
  lodging_type: string;
  check_in_date: string | null;
  check_in_time: string | null;
  check_out_date: string | null;
  check_out_time: string | null;
  amenities: string[];
};

export type YatraInvitePreview = {
  id: string;
  title: string;
  destination: string;
  cover_image: string | null;
  start_date: string;
  end_date: string;
  duration_days: number;
  max_people: number;
  current_people_count: number;
  status: string;
  alreadyMember: boolean;
  groupTransport: InviteGroupTransport[];
  groupAccommodations: InviteGroupAccommodation[];
};

export type MemberPrebookingInput = {
  transportDetails?: {
    mode: string;
    provider?: string;
    reference?: string;
    from: string;
    to: string;
    departureDate?: string;
    arrivalDate?: string;
  };
  accommodationDetails?: {
    propertyName: string;
    reference?: string;
    address?: string;
    checkInDate: string;
    checkOutDate: string;
  };
};

type YatraListRecord = Omit<Yatra, "policy"> & {
  policy: Record<string, unknown> | null;
};

function isFullPolicy(policy: Record<string, unknown>): policy is YatraPolicy {
  return Object.prototype.hasOwnProperty.call(policy, "yatra_fee");
}

export async function getMyYatras(): Promise<Yatra[]> {
  const response = await apiRequest<{ yatras: YatraListRecord[] }>("/yatras/my-yatras");
  return Promise.all(
    response.yatras.map(async (yatra) => {
      if (!yatra.policy || isFullPolicy(yatra.policy)) {
        return { ...yatra, policy: yatra.policy };
      }

      const { policy } = await apiRequest<{ policy: YatraPolicy | null }>(
        `/yatras/${yatra.id}/policies`
      );
      return { ...yatra, policy };
    })
  );
}

export async function previewYatraInvite(
  inviteCode: string
): Promise<YatraInvitePreview> {
  const response = await apiRequest<{
    yatra: Omit<YatraInvitePreview, "groupTransport" | "groupAccommodations">;
    groupTransport: InviteGroupTransport[];
    groupAccommodations: InviteGroupAccommodation[];
  }>(`/yatras/join/${encodeURIComponent(inviteCode)}`);
  return {
    ...response.yatra,
    groupTransport: response.groupTransport,
    groupAccommodations: response.groupAccommodations,
  };
}

export async function joinYatraByInvite(
  inviteCode: string,
  prebookings: MemberPrebookingInput
): Promise<{ yatra: { id: string }; message: string }> {
  return apiRequest<{ yatra: { id: string }; message: string }>(
    `/yatras/join/${encodeURIComponent(inviteCode)}`,
    "POST",
    prebookings
  );
}
