export type DestinationNodeLevel =
  | "pilgrimage_region"
  | "destination"
  | "complex_circuit"
  | "individual_place"
  | "experience_activity";

export type DestinationClassification =
  | "temple"
  | "sacred_forest"
  | "kund"
  | "ghat"
  | "samadhi"
  | "complex"
  | "circuit"
  | "unknown";

export interface DestinationCoordinates {
  latitude: number;
  longitude: number;
}

export interface DestinationFact {
  topic: string;
  value: string;
  sourceUrl: string | null;
  verificationStatus: "verified" | "community_reported" | "ai_established";
  lastChecked: string | null;
  seasonalValidity: string | null;
  confidenceScore: number;
  unresolvedQuestions: string[];
}

export interface DestinationKnowledgeNode {
  id: string;
  parentId: string | null;
  level: DestinationNodeLevel;
  name: string;
  classification: DestinationClassification;
  coordinates: DestinationCoordinates | null;
  internalAccessPath: string | null;
  children: string[];
  facts: DestinationFact[];
}

const unverifiedIdentity = (name: string): DestinationFact => ({
  topic: "identity_and_parent_relationship",
  value: name,
  sourceUrl: null,
  verificationStatus: "community_reported",
  lastChecked: null,
  seasonalValidity: null,
  confidenceScore: 0,
  unresolvedQuestions: [
    "Research an authoritative source and verify the place name and its parent relationship before scheduling.",
  ],
});

export const DESTINATION_KNOWLEDGE_BASE: {
  version: string;
  nodes: DestinationKnowledgeNode[];
} = {
  version: "1",
  nodes: [
    {
      id: "braj-84-kos",
      parentId: null,
      level: "pilgrimage_region",
      name: "Braj 84 Kos",
      classification: "circuit",
      coordinates: null,
      internalAccessPath: null,
      children: ["vrindavan-dham"],
      facts: [unverifiedIdentity("Braj 84 Kos")],
    },
    {
      id: "vrindavan-dham",
      parentId: "braj-84-kos",
      level: "destination",
      name: "Vrindavan Dham",
      classification: "unknown",
      coordinates: null,
      internalAccessPath: null,
      children: ["nidhivan"],
      facts: [unverifiedIdentity("Vrindavan Dham")],
    },
    {
      id: "nidhivan",
      parentId: "vrindavan-dham",
      level: "complex_circuit",
      name: "Nidhivan",
      classification: "unknown",
      coordinates: null,
      internalAccessPath: null,
      children: ["rang-mahal", "lalita-kund"],
      facts: [unverifiedIdentity("Nidhivan")],
    },
    {
      id: "rang-mahal",
      parentId: "nidhivan",
      level: "individual_place",
      name: "Rang Mahal",
      classification: "unknown",
      coordinates: null,
      internalAccessPath: null,
      children: [],
      facts: [unverifiedIdentity("Rang Mahal")],
    },
    {
      id: "lalita-kund",
      parentId: "nidhivan",
      level: "individual_place",
      name: "Lalita Kund",
      classification: "unknown",
      coordinates: null,
      internalAccessPath: null,
      children: [],
      facts: [unverifiedIdentity("Lalita Kund")],
    },
  ],
};
