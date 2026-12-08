import React from "react";
import {
  Image,
  Keyboard,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { MapPin, Search, X } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Text } from "../../components/Text";
import { searchOlaPlaces, type OlaPlaceSuggestion } from "../../services/olaPlaces";
import { CalendarDateField } from "./CalendarDateField";

export interface SetupFormData {
  destination: string;
  durationDays: number;
  startDate: string;
  endDate: string;
  yatriCount: number;
  audience: string;
}

interface Props {
  formData: SetupFormData;
  onChange: (fields: Partial<SetupFormData>) => void;
}

const DESTINATIONS = [
  {
    id: "vrindavan",
    name: "Vrindavan Dham",
    tag: "Braj 84 Kos",
    desc: "Govardhan, Banke Bihari & Yamuna ghats",
    highlight: "Kartik Masa ongoing",
    image:
      "https://images.unsplash.com/photo-1545126178-862d225a1b85?w=500&q=80",
  },
  {
    id: "mayapur",
    name: "Mayapur Dham",
    tag: "Navadvip",
    desc: "Vedic Planetarium, Ganga aarti & temples",
    highlight: "Ganga Snan ideal",
    image:
      "https://images.unsplash.com/photo-1590076215667-875d4ef2d7ee?w=500&q=80",
  },
];

const AUDIENCES = [
  { id: "children", label: "Children", sub: "Age 6-13yrs" },
  { id: "youth", label: "Youth", sub: "15-30 yrs" },
  { id: "congregation", label: "Congregation", sub: "Any Age" },
  { id: "senior", label: "Senior Citizens", sub: "60+" },
  { id: "leaders", label: "Leaders & Sevaks", sub: "Anyone with Approval" },
];

function addDays(value: string, days: number): string {
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day + days);
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

function daysBetweenInclusive(startDate: string, endDate: string): number {
  const [startYear, startMonth, startDay] = startDate.split("-").map(Number);
  const [endYear, endMonth, endDay] = endDate.split("-").map(Number);
  const start = Date.UTC(startYear, startMonth - 1, startDay);
  const end = Date.UTC(endYear, endMonth - 1, endDay);
  return Math.floor((end - start) / 86_400_000) + 1;
}

function tomorrowDate(): string {
  const today = new Date();
  return addDays(
    `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`,
    1
  );
}

export const QuickYatraSetupStep: React.FC<Props> = ({ formData, onChange }) => {
  const [placeQuery, setPlaceQuery] = useState("");
  const [selectedSearchValue, setSelectedSearchValue] = useState<string | null>(null);
  const [placeSuggestions, setPlaceSuggestions] = useState<OlaPlaceSuggestion[]>([]);
  const [searchingPlaces, setSearchingPlaces] = useState(false);
  const [placeSearchError, setPlaceSearchError] = useState<string | null>(null);
  const olaMapsKey = process.env.EXPO_PUBLIC_OLA_MAPS_API_KEY?.trim() || "";

  useEffect(() => {
    const query = placeQuery.trim();
    if (query.length < 2 || query === selectedSearchValue) {
      setPlaceSuggestions([]);
      setSearchingPlaces(false);
      setPlaceSearchError(null);
      return;
    }
    if (!olaMapsKey) {
      setPlaceSearchError("Add EXPO_PUBLIC_OLA_MAPS_API_KEY to enable Ola Maps place search.");
      return;
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => {
      setSearchingPlaces(true);
      setPlaceSearchError(null);
      void searchOlaPlaces(query, olaMapsKey, controller.signal)
        .then((suggestions) => {
          setPlaceSuggestions(suggestions);
          if (!suggestions.length) setPlaceSearchError("No matching places found.");
        })
        .catch((error: unknown) => {
          if (!controller.signal.aborted) {
            setPlaceSearchError(
              error instanceof Error ? error.message : "Unable to search places."
            );
          }
        })
        .finally(() => {
          if (!controller.signal.aborted) setSearchingPlaces(false);
        });
    }, 350);

    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [olaMapsKey, placeQuery, selectedSearchValue]);

  const selectOlaPlace = (suggestion: OlaPlaceSuggestion) => {
    Keyboard.dismiss();
    setPlaceQuery(suggestion.description);
    setSelectedSearchValue(suggestion.description);
    setPlaceSuggestions([]);
    setPlaceSearchError(null);
    onChange({ destination: suggestion.description });
  };

  const selectPopularYatra = (destination: string) => {
    Keyboard.dismiss();
    setPlaceQuery("");
    setSelectedSearchValue(null);
    setPlaceSuggestions([]);
    setPlaceSearchError(null);
    onChange({ destination });
  };

  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.container}>
      {/* Start Planning / Destination */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Start Planning</Text>
        <View style={styles.searchContainer}>
          <Text style={styles.searchLabel}>Search and add a destination</Text>
          <View style={styles.searchBox}>
            <Search size={18} color="#6C757D" />
            <TextInput
              accessibilityLabel="Search destination with Ola Maps"
              style={styles.searchInput}
              placeholder="Search places, temples, or cities"
              placeholderTextColor="#ADB5BD"
              value={placeQuery}
              onChangeText={(value) => {
                setPlaceQuery(value);
                setSelectedSearchValue(null);
                setPlaceSuggestions([]);
                setPlaceSearchError(null);
                setSearchingPlaces(false);
                onChange({ destination: "" });
              }}
              autoCorrect={false}
              returnKeyType="search"
            />
            {placeQuery ? (
              <TouchableOpacity
                accessibilityLabel="Clear destination search"
                onPress={() => {
                  setPlaceQuery("");
                  setSelectedSearchValue(null);
                  setPlaceSuggestions([]);
                  setPlaceSearchError(null);
                  setSearchingPlaces(false);
                }}
              >
                <X size={17} color="#6C757D" />
              </TouchableOpacity>
            ) : null}
          </View>
          {placeQuery.trim().length === 1 ? (
            <Text style={styles.searchHint}>Type one more character to search places.</Text>
          ) : null}
          {searchingPlaces ? (
            <Text style={styles.searchHint}>Searching Ola Maps…</Text>
          ) : null}
          {placeSearchError ? (
            <Text style={styles.searchError}>{placeSearchError}</Text>
          ) : null}
          {placeSuggestions.length > 0 ? (
            <View style={styles.suggestions}>
              {placeSuggestions.map((suggestion) => (
                <TouchableOpacity
                  key={suggestion.placeId}
                  accessibilityRole="button"
                  style={styles.suggestion}
                  onPress={() => selectOlaPlace(suggestion)}
                >
                  <MapPin size={17} color="#E60050" />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.suggestionTitle} numberOfLines={1}>
                      {suggestion.primaryText}
                    </Text>
                    <Text style={styles.suggestionSubtitle} numberOfLines={2}>
                      {suggestion.secondaryText || suggestion.description}
                    </Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          ) : null}
          {formData.destination ? (
            <Text style={styles.selectedDestination} numberOfLines={2}>
              Selected destination: {formData.destination}
            </Text>
          ) : null}
        </View>
        <Text style={styles.popularLabel}>Or choose a popular Yatra</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.cardScroll}>
          {DESTINATIONS.map((d) => {
            const isSelected = formData.destination === d.name;
            return (
              <TouchableOpacity
                key={d.id}
                activeOpacity={0.85}
                style={[styles.destCard, isSelected && styles.destCardSelected]}
                onPress={() => selectPopularYatra(d.name)}
              >
                <Image source={{ uri: d.image }} style={styles.destImage} />
                <View style={styles.destBadge}>
                  <Text style={styles.destBadgeText}>• {d.tag}</Text>
                </View>
                {isSelected && (
                  <View style={styles.checkIcon}>
                    <Text style={styles.checkText}>✓</Text>
                  </View>
                )}
                <View style={styles.destInfo}>
                  <Text style={styles.destName}>{d.name}</Text>
                  <Text style={styles.destDesc} numberOfLines={1}>
                    {d.desc}
                  </Text>
                  <Text style={styles.destHighlight}>🌸 {d.highlight}</Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Travel dates</Text>
        <View style={styles.dateFields}>
          <CalendarDateField
            label="Start date"
            value={formData.startDate}
            minimumDate={tomorrowDate()}
            onChange={(startDate) => {
              const endDate =
                formData.endDate >= startDate ? formData.endDate : startDate;
              onChange({
                startDate,
                endDate,
                durationDays: daysBetweenInclusive(startDate, endDate),
              });
            }}
          />
          <CalendarDateField
            label="End date"
            value={formData.endDate}
            minimumDate={formData.startDate}
            onChange={(endDate) =>
              onChange({
                endDate,
                durationDays: daysBetweenInclusive(formData.startDate, endDate),
              })
            }
          />
          <Text style={styles.dateHint}>
            {formData.durationDays} {formData.durationDays === 1 ? "day" : "days"} total
          </Text>
        </View>
      </View>

      {/* Number of Yatris */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Number of Yatris</Text>
        <View style={styles.counterRow}>
          <TouchableOpacity
            style={styles.counterBtn}
            onPress={() =>
              onChange({ yatriCount: Math.max(1, formData.yatriCount - 1) })
            }
          >
            <Text style={styles.counterBtnText}>-</Text>
          </TouchableOpacity>
          <View style={styles.counterDisplay}>
            <Text style={styles.counterDisplayText}>{formData.yatriCount}</Text>
          </View>
          <TouchableOpacity
            style={styles.counterBtn}
            onPress={() => onChange({ yatriCount: formData.yatriCount + 1 })}
          >
            <Text style={styles.counterBtnText}>+</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Audience */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Audience</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.audienceScroll}>
          {AUDIENCES.map((aud) => {
            const selected = formData.audience === aud.label;
            return (
              <TouchableOpacity
                key={aud.id}
                style={[styles.audienceChip, selected && styles.audienceChipSelected]}
                onPress={() => onChange({ audience: aud.label })}
              >
                <Text style={[styles.audienceTitle, selected && styles.audienceTextSelected]}>
                  {aud.label}
                </Text>
                <Text style={[styles.audienceSub, selected && styles.audienceTextSelected]}>
                  {aud.sub}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingBottom: 24,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#212529",
    marginBottom: 10,
  },
  popularLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#6C757D",
    marginBottom: 8,
  },
  searchContainer: {
    gap: 7,
    marginBottom: 14,
  },
  searchLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#495057",
  },
  searchBox: {
    minHeight: 50,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    paddingHorizontal: 13,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E9ECEF",
    backgroundColor: "#FFFFFF",
  },
  searchInput: {
    flex: 1,
    minWidth: 0,
    height: 48,
    color: "#212529",
    fontSize: 14,
    outlineStyle: "none",
  } as object,
  searchHint: {
    fontSize: 12,
    color: "#6C757D",
    paddingHorizontal: 4,
  },
  searchError: {
    fontSize: 12,
    color: "#B42318",
    paddingHorizontal: 4,
  },
  suggestions: {
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#E9ECEF",
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
  },
  suggestion: {
    minHeight: 56,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#E9ECEF",
  },
  suggestionTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: "#212529",
  },
  suggestionSubtitle: {
    fontSize: 11,
    color: "#6C757D",
    marginTop: 2,
  },
  selectedDestination: {
    fontSize: 12,
    color: "#495057",
    fontWeight: "600",
    paddingHorizontal: 4,
  },
  cardScroll: {
    flexDirection: "row",
    paddingRight: 16,
  },
  destCard: {
    width: 210,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: "#E9ECEF",
    marginRight: 12,
    overflow: "hidden",
  },
  destCardSelected: {
    borderColor: "#E60050",
  },
  destImage: {
    width: "100%",
    height: 105,
    backgroundColor: "#F1F3F5",
  },
  destBadge: {
    position: "absolute",
    top: 8,
    left: 8,
    backgroundColor: "rgba(0,0,0,0.65)",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  destBadgeText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "600",
  },
  checkIcon: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: "#E60050",
    alignItems: "center",
    justifyContent: "center",
  },
  checkText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700",
  },
  destInfo: {
    padding: 10,
  },
  destName: {
    fontSize: 14,
    fontWeight: "700",
    color: "#212529",
  },
  destDesc: {
    fontSize: 11,
    color: "#6C757D",
    marginTop: 2,
  },
  destHighlight: {
    fontSize: 10,
    color: "#E60050",
    marginTop: 4,
    fontWeight: "600",
  },
  dateFields: {
    gap: 12,
  },
  dateHint: {
    color: "#6C757D",
    fontSize: 12,
    fontWeight: "600",
  },
  counterRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  counterBtn: {
    width: 44,
    height: 44,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: "#E9ECEF",
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  counterBtnText: {
    fontSize: 22,
    fontWeight: "600",
    color: "#E60050",
  },
  counterDisplay: {
    flex: 1,
    height: 44,
    marginHorizontal: 10,
    borderWidth: 1.5,
    borderColor: "#E9ECEF",
    borderRadius: 10,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  counterDisplayText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#212529",
  },
  audienceScroll: {
    flexDirection: "row",
  },
  audienceChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#E9ECEF",
    backgroundColor: "#FFFFFF",
    marginRight: 8,
    alignItems: "center",
  },
  audienceChipSelected: {
    backgroundColor: "#E60050",
    borderColor: "#E60050",
  },
  audienceTitle: {
    fontSize: 12,
    fontWeight: "600",
    color: "#212529",
  },
  audienceSub: {
    fontSize: 9,
    color: "#868E96",
    marginTop: 1,
  },
  audienceTextSelected: {
    color: "#FFFFFF",
  },
});