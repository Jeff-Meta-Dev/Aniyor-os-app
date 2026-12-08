import { apiRequest } from "./api";

export type LogisticsStatus =
  | "to_be_booked"
  | "not_booked"
  | "booked"
  | "confirmed"
  | "cancelled";

export type TransportMode =
  | "minibus"
  | "car_taxi"
  | "auto_rickshaw"
  | "bus"
  | "train"
  | "flight"
  | "walk";

export type LodgingType = "ashram" | "hotel" | "homestay" | "dormitory";
export type RoomTier = "deluxe_ac" | "standard_ac" | "dormitory_hall" | "non_ac_basic";
export type PaymentMode = "upi" | "cash_ashram" | "imps_neft" | "card_pos" | "gateway_link";

export interface TransportBooking {
  id: string;
  dayNumber: number | null;
  title: string;
  subtitle: string | null;
  mode: TransportMode;
  vehicleModel: string | null;
  vehicleVariant: string | null;
  travelsAgency: string | null;
  status: LogisticsStatus;
  departureTime: string | null;
  arrivalTime: string | null;
  durationLabel: string | null;
  routeName: string | null;
  pickupPoint: string | null;
  dropoffPoint: string | null;
  stoppages: string[];
  groupSize: number;
  luggageSpaceBags: number;
  estimatedFare: number;
  fareAutoSplitPerYatri: number;
  fareStatus: string | null;
  driverName: string | null;
  driverAgency: string | null;
  driverPhone: string | null;
  driverInstructions: string | null;
}

export interface RoomAllocation {
  id: string;
  accommodationId: string;
  roomNumber: string;
  floorWing: string | null;
  tier: RoomTier;
  capacityBeds: number;
  beddingFormat: string | null;
  isAssigned: boolean;
  assignedGroupName: string | null;
  assignedGuestsCount: number;
  specialNotes: string | null;
}

export interface LogisticsPayment {
  id: string;
  accommodationId: string | null;
  transportId: string | null;
  amount: number;
  paymentMode: PaymentMode;
  referenceId: string;
  paymentDate: string;
  paidByNote: string | null;
  receiptAttachmentUrl: string | null;
}

export interface AccommodationBooking {
  id: string;
  propertyName: string;
  locationAddress: string | null;
  lodgingType: LodgingType;
  status: LogisticsStatus;
  photos: string[];
  checkInDate: string | null;
  checkInTime: string | null;
  checkOutDate: string | null;
  checkOutTime: string | null;
  nightsCount: number;
  curfewRules: string | null;
  amenities: string[];
  caretakerName: string | null;
  caretakerRole: string | null;
  caretakerPhone: string | null;
  specialRequests: string | null;
  totalTariff: number;
  advancePaid: number;
  balanceDue: number;
  rooms: RoomAllocation[];
  payments: LogisticsPayment[];
}

export interface YatraLogistics {
  transports: TransportBooking[];
  accommodations: AccommodationBooking[];
  payments: LogisticsPayment[];
}

interface YatraLogisticsResponse extends YatraLogistics {
  success: boolean;
}

interface TransportResponse {
  success: boolean;
  transport: TransportBooking;
}

interface AccommodationResponse {
  success: boolean;
  accommodation: AccommodationBooking;
}

interface RoomResponse {
  success: boolean;
  room: RoomAllocation;
}

interface PaymentResponse {
  success: boolean;
  payment: LogisticsPayment;
}

export async function getYatraLogistics(yatraId: string): Promise<YatraLogistics> {
  const response = await apiRequest<YatraLogisticsResponse>(`/yatras/${yatraId}/logistics`);
  return {
    transports: response.transports,
    accommodations: response.accommodations,
    payments: response.payments,
  };
}

export async function saveTransportBooking(
  yatraId: string,
  booking: Omit<TransportBooking, "dayNumber" | "id"> & {
    id?: string;
    dayNumber?: number | null;
  }
): Promise<TransportBooking> {
  const response = await apiRequest<TransportResponse>(
    `/yatras/${yatraId}/logistics/transport`,
    "PUT",
    booking
  );
  return response.transport;
}

export type AccommodationInput = Omit<
  AccommodationBooking,
  "id" | "advancePaid" | "balanceDue" | "rooms" | "payments" | "photos"
> & { id?: string; amenities: string[] };

export async function saveAccommodationBooking(
  yatraId: string,
  booking: AccommodationInput
): Promise<AccommodationBooking> {
  const response = await apiRequest<AccommodationResponse>(
    `/yatras/${yatraId}/logistics/accommodations`,
    "PUT",
    booking
  );
  return response.accommodation;
}

export type RoomAllocationInput = Omit<RoomAllocation, "id" | "accommodationId"> & {
  id?: string;
  accommodationId: string;
};

export async function saveRoomAllocation(
  yatraId: string,
  room: RoomAllocationInput
): Promise<RoomAllocation> {
  const response = await apiRequest<RoomResponse>(
    `/yatras/${yatraId}/logistics/rooms`,
    "PUT",
    room
  );
  return response.room;
}

export async function recordAccommodationPayment(
  yatraId: string,
  payment: {
    accommodationId: string;
    amount: number;
    paymentMode: PaymentMode;
    referenceId: string;
    paidByNote: string;
    receiptAttachmentUrl?: string;
  }
): Promise<LogisticsPayment> {
  const response = await apiRequest<PaymentResponse>(
    `/yatras/${yatraId}/logistics/payments`,
    "POST",
    payment
  );
  return response.payment;
}
