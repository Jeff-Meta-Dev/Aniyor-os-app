import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  ActivityIndicator,
  Image,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import {
  Building2,
  ChevronRight,
  Crosshair,
  ExternalLink,
  HeartPulse,
  MapPin,
  Minus,
  Navigation,
  Plus,
  UtensilsCrossed,
} from "lucide-react-native";
import Svg, { Polyline } from "react-native-svg";
import { Text } from "./Text";
import type { ItineraryStop } from "../services/itinerary";

interface Props {
  dayTitle: string;
  area?: string | null;
  stops: ItineraryStop[];
}

interface MapCoordinate {
  latitude: number;
  longitude: number;
}

interface MappedStop {
  title: string;
  latitude: number;
  longitude: number;
}

interface MapViewport {
  centerLatitude: number;
  centerLongitude: number;
  zoom: number;
}

interface NearbyPlace {
  name: string;
  description: string;
  type: string;
  distanceMeters: number | null;
  latitude: number;
  longitude: number;
  category: "Hotel" | "Restaurant / dhaba" | "Hospital" | "Healthcare";
}

interface NearbyResponse {
  predictions?: Array<{
    description?: unknown;
    structured_formatting?: { main_text?: unknown };
    place_id?: unknown;
    types?: unknown;
    distance_meters?: unknown;
  }>;
}

interface AutocompleteResponse {
  predictions?: Array<{ place_id?: unknown }>;
}

interface PlaceDetailsResponse {
  result?: {
    formatted_address?: unknown;
    geometry?: {
      location?: {
        lat?: unknown;
        lng?: unknown;
      };
    };
  };
}

interface NearestRoadResponse {
  results?: Array<{
    distance?: unknown;
    status?: unknown;
  }>;
}

const MAP_WIDTH = 640;
const MAP_HEIGHT = 460;
const MAP_STYLE = "default-light-full";
const MAX_MERCATOR_LATITUDE = 85.0511;

const NEARBY_CATEGORIES = [
  { type: "lodging", label: "Hotel" },
  { type: "restaurant", label: "Restaurant / dhaba" },
  { type: "hospital", label: "Hospital" },
  { type: "health", label: "Healthcare" },
] as const;

type FilterCategory = "ALL" | "Hotel" | "Restaurant / dhaba" | "Hospital / Healthcare";

function distanceBetweenStops(first: MappedStop, second: MappedStop): number {
  const radians = (degrees: number) => (degrees * Math.PI) / 180;
  const latitudeDelta = radians(second.latitude - first.latitude);
  const longitudeDelta = radians(second.longitude - first.longitude);
  const haversine =
    Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(radians(first.latitude)) *
      Math.cos(radians(second.latitude)) *
      Math.sin(longitudeDelta / 2) ** 2;
  return 6371000 * 2 * Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine));
}

function formatDistance(meters: number): string {
  return meters >= 1000 ? `${(meters / 1000).toFixed(1)} km` : `${Math.round(meters)} m`;
}

function mercatorY(latitude: number): number {
  const clampedLatitude = Math.max(
    -MAX_MERCATOR_LATITUDE,
    Math.min(MAX_MERCATOR_LATITUDE, latitude)
  );
  const sine = Math.sin((clampedLatitude * Math.PI) / 180);
  return 0.5 - Math.log((1 + sine) / (1 - sine)) / (4 * Math.PI);
}

function latitudeFromMercatorY(y: number): number {
  return (Math.atan(Math.sinh(Math.PI * (1 - 2 * y))) * 180) / Math.PI;
}

function getMapViewport(stops: MappedStop[]): MapViewport {
  if (stops.length === 1) {
    return {
      centerLatitude: stops[0].latitude,
      centerLongitude: stops[0].longitude,
      zoom: 14,
    };
  }

  const longitudes = stops.map((stop) => stop.longitude);
  const projectedLatitudes = stops.map((stop) => mercatorY(stop.latitude));
  const west = Math.min(...longitudes);
  const east = Math.max(...longitudes);
  const south = Math.min(...projectedLatitudes);
  const north = Math.max(...projectedLatitudes);
  const longitudeSpanAtZoomZero = ((east - west) / 360) * 256;
  const latitudeSpanAtZoomZero = (north - south) * 256;
  const horizontalZoom = longitudeSpanAtZoomZero
    ? Math.log2((MAP_WIDTH - 96) / longitudeSpanAtZoomZero)
    : Number.POSITIVE_INFINITY;
  const verticalZoom = latitudeSpanAtZoomZero
    ? Math.log2((MAP_HEIGHT - 96) / latitudeSpanAtZoomZero)
    : Number.POSITIVE_INFINITY;
  const fittedZoom = Math.min(horizontalZoom, verticalZoom);

  return {
    centerLatitude: latitudeFromMercatorY((south + north) / 2),
    centerLongitude: (west + east) / 2,
    zoom: Number.isFinite(fittedZoom)
      ? Math.max(1, Math.min(18, Math.floor(fittedZoom)))
      : 14,
  };
}

function getStopPosition(stop: MapCoordinate, viewport: MapViewport) {
  const worldSize = 256 * 2 ** viewport.zoom;
  return {
    x: MAP_WIDTH / 2 + ((stop.longitude - viewport.centerLongitude) / 360) * worldSize,
    y: MAP_HEIGHT / 2 + (mercatorY(stop.latitude) - mercatorY(viewport.centerLatitude)) * worldSize,
  };
}

function createStaticMapUrl(viewport: MapViewport, apiKey: string): string {
  const coordinates = [
    viewport.centerLongitude.toFixed(6),
    viewport.centerLatitude.toFixed(6),
    viewport.zoom,
  ].join(",");
  return `https://api.olamaps.io/tiles/v1/styles/${MAP_STYLE}/static/${coordinates}/${MAP_WIDTH}x${MAP_HEIGHT}.png?api_key=${encodeURIComponent(apiKey)}`;
}

function getStopKey(stop: ItineraryStop, index: number): string {
  return stop.id ?? `${stop.stopOrder ?? index}-${stop.title}-${stop.locationName ?? ""}`;
}

function getSavedCoordinates(stop: ItineraryStop): MapCoordinate | null {
  const latitudeValue = stop.locationGeo?.latitude ?? stop.locationGeo?.lat;
  const longitudeValue = stop.locationGeo?.longitude ?? stop.locationGeo?.lng;
  const latitude =
    typeof latitudeValue === "string" && latitudeValue.trim()
      ? Number(latitudeValue)
      : latitudeValue;
  const longitude =
    typeof longitudeValue === "string" && longitudeValue.trim()
      ? Number(longitudeValue)
      : longitudeValue;
  if (
    typeof latitude !== "number" ||
    !Number.isFinite(latitude) ||
    latitude < -90 ||
    latitude > 90 ||
    typeof longitude !== "number" ||
    !Number.isFinite(longitude) ||
    longitude < -180 ||
    longitude > 180
  ) {
    return null;
  }
  return { latitude, longitude };
}

async function findOlaCoordinates(
  stop: ItineraryStop,
  area: string | null | undefined,
  apiKey: string,
  signal: AbortSignal
): Promise<MapCoordinate | null> {
  const searchText = [stop.locationName?.trim() || stop.title, area?.trim()]
    .filter(Boolean)
    .join(", ");
  const encodedKey = encodeURIComponent(apiKey);
  const requestId = `itinerary-geocode-${Math.random().toString(36).slice(2)}`;
  const autocompleteUrl =
    `https://api.olamaps.io/places/v1/autocomplete?input=${encodeURIComponent(searchText)}&api_key=${encodedKey}`;
  const autocompleteResponse = await fetch(autocompleteUrl, {
    headers: { "X-Request-Id": requestId },
    signal,
  });
  if (!autocompleteResponse.ok) return null;

  const autocomplete = (await autocompleteResponse.json()) as AutocompleteResponse;
  const placeId = autocomplete.predictions?.[0]?.place_id;
  if (typeof placeId !== "string" || !placeId) return null;

  const detailsUrl =
    `https://api.olamaps.io/places/v1/details?place_id=${encodeURIComponent(placeId)}&api_key=${encodedKey}`;
  const detailsResponse = await fetch(detailsUrl, {
    headers: { "X-Request-Id": `${requestId}-details` },
    signal,
  });
  if (!detailsResponse.ok) return null;

  const details = (await detailsResponse.json()) as PlaceDetailsResponse;
  const latitude = details.result?.geometry?.location?.lat;
  const longitude = details.result?.geometry?.location?.lng;
  if (
    typeof latitude !== "number" ||
    !Number.isFinite(latitude) ||
    latitude < -90 ||
    latitude > 90 ||
    typeof longitude !== "number" ||
    !Number.isFinite(longitude) ||
    longitude < -180 ||
    longitude > 180
  ) {
    return null;
  }
  return { latitude, longitude };
}

export function OlaDayMap({ dayTitle, area, stops }: Props) {
  const [imageError, setImageError] = useState(false);
  const [imageLoading, setImageLoading] = useState(true);
  const [zoomOverride, setZoomOverride] = useState<number | null>(null);
  const [focusPoint, setFocusPoint] = useState<MapCoordinate | null>(null);
  const [activePlaceName, setActivePlaceName] = useState<string | null>(null);
  const [nearbyPlaces, setNearbyPlaces] = useState<NearbyPlace[][]>([]);
  const [nearestRoadDistances, setNearestRoadDistances] = useState<Array<number | null>>([]);
  const [nearbyLoading, setNearbyLoading] = useState(false);
  const [placesError, setPlacesError] = useState<string | null>(null);
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<FilterCategory>("ALL");
  const [resolvedCoordinates, setResolvedCoordinates] = useState<Record<string, MapCoordinate>>({});
  const [coordinateLookupLoading, setCoordinateLookupLoading] = useState(false);
  const [coordinateLookupFailed, setCoordinateLookupFailed] = useState(false);

  const apiKey = process.env.EXPO_PUBLIC_OLA_MAPS_API_KEY?.trim();

  useEffect(() => {
    const controller = new AbortController();
    const stopsWithoutCoordinates = stops
      .map((stop, index) => ({ stop, key: getStopKey(stop, index) }))
      .filter(({ stop }) => !getSavedCoordinates(stop));

    if (!apiKey || stopsWithoutCoordinates.length === 0) {
      void Promise.resolve().then(() => {
        if (controller.signal.aborted) return;
        setResolvedCoordinates({});
        setCoordinateLookupFailed(false);
        setCoordinateLookupLoading(false);
      });
      return () => controller.abort();
    }

    void Promise.resolve()
      .then(() => {
        if (controller.signal.aborted) return [];
        setResolvedCoordinates({});
        setCoordinateLookupFailed(false);
        setCoordinateLookupLoading(true);
        return Promise.all(
          stopsWithoutCoordinates.map(async ({ stop, key }) => {
            try {
              return {
                key,
                coordinate: await findOlaCoordinates(stop, area, apiKey, controller.signal),
              };
            } catch (error) {
              if (controller.signal.aborted) throw error;
              return { key, coordinate: null };
            }
          })
        );
      })
      .then((results) => {
        if (controller.signal.aborted || !results) return;
        const coordinates: Record<string, MapCoordinate> = {};
        for (const result of results) {
          if (result.coordinate) coordinates[result.key] = result.coordinate;
        }
        setResolvedCoordinates(coordinates);
        setCoordinateLookupFailed(results.some((result) => !result.coordinate));
      })
      .catch(() => {
        if (!controller.signal.aborted) setCoordinateLookupFailed(true);
      })
      .finally(() => {
        if (!controller.signal.aborted) setCoordinateLookupLoading(false);
      });

    return () => controller.abort();
  }, [stops, area, apiKey]);

  const mappedStops = useMemo(
    () =>
      stops.flatMap((stop, index): MappedStop[] => {
        const coordinate =
          getSavedCoordinates(stop) ?? resolvedCoordinates[getStopKey(stop, index)];
        return coordinate
          ? [{ title: stop.title, ...coordinate }]
          : [];
      }),
    [stops, resolvedCoordinates]
  );

  const fittedViewport = useMemo(() => getMapViewport(mappedStops), [mappedStops]);
  const viewport = useMemo(
    () => ({
      ...fittedViewport,
      centerLatitude: focusPoint?.latitude ?? fittedViewport.centerLatitude,
      centerLongitude: focusPoint?.longitude ?? fittedViewport.centerLongitude,
      zoom: zoomOverride ?? (focusPoint ? 16 : fittedViewport.zoom),
    }),
    [fittedViewport, focusPoint, zoomOverride]
  );

  const staticMapUrl = useMemo(
    () => (apiKey && mappedStops.length ? createStaticMapUrl(viewport, apiKey) : null),
    [apiKey, mappedStops.length, viewport]
  );

  const requestId = useMemo(
    () => `itinerary-${Math.random().toString(36).slice(2)}`,
    [staticMapUrl]
  );

  const stopPositions = useMemo(() => {
    const markerOffsets = new Map<string, number>();
    return mappedStops.map((stop) => {
      const key = `${stop.latitude},${stop.longitude}`;
      const duplicateIndex = markerOffsets.get(key) ?? 0;
      markerOffsets.set(key, duplicateIndex + 1);
      return {
        ...getStopPosition(stop, viewport),
        markerOffset: duplicateIndex * 24,
      };
    });
  }, [mappedStops, viewport]);

  useEffect(() => {
    if (!apiKey || !mappedStops.length) {
      setNearbyPlaces([]);
      setNearestRoadDistances([]);
      setNearbyLoading(false);
      setPlacesError(null);
      return;
    }

    const controller = new AbortController();
    const generateRequestId = () => `itinerary-nearby-${Math.random().toString(36).slice(2)}`;
    setNearbyLoading(true);
    setPlacesError(null);
    setNearbyPlaces([]);
    setNearestRoadDistances([]);

    const loadStopDetails = async (stop: MappedStop) => {
      const location = `${stop.latitude},${stop.longitude}`;
      const encodedKey = encodeURIComponent(apiKey);
      const requestHeaders = () => ({ "X-Request-Id": generateRequestId() });
      const nearestRoadsUrl = `https://api.olamaps.io/routing/v1/nearestRoads?points=${encodeURIComponent(location)}&radius=100&api_key=${encodedKey}`;

      const [nearbyResults, roadsResult] = await Promise.all([
        Promise.all(
          NEARBY_CATEGORIES.map(async (category) => {
            const nearbyUrl = `https://api.olamaps.io/places/v1/nearbysearch/advanced?layers=venue&types=${encodeURIComponent(category.type)}&location=${encodeURIComponent(location)}&radius=3000&api_key=${encodedKey}`;
            try {
              const response = await fetch(nearbyUrl, {
                headers: requestHeaders(),
                signal: controller.signal,
              });
              if (!response.ok) return { category, predictions: [], failed: true };
              const data = (await response.json()) as NearbyResponse;
              return {
                category,
                predictions: (data.predictions ?? []).slice(0, 2),
                failed: false,
              };
            } catch (error) {
              if (controller.signal.aborted) throw error;
              return { category, predictions: [], failed: true };
            }
          })
        ),
        fetch(nearestRoadsUrl, {
          headers: requestHeaders(),
          signal: controller.signal,
        }).catch((error: unknown) => {
          if (controller.signal.aborted) throw error;
          return null;
        }),
      ]);

      let places: NearbyPlace[] = [];
      let roadDistance: number | null = null;
      let failed = nearbyResults.some((result) => result.failed);

      const candidatesById = nearbyResults.flatMap(({ category, predictions }) =>
        predictions.flatMap((prediction) => {
          const placeId = typeof prediction.place_id === "string" ? prediction.place_id : "";
          const description = typeof prediction.description === "string" ? prediction.description : "";
          const formattedName = prediction.structured_formatting?.main_text;
          const name =
            typeof formattedName === "string" && formattedName.trim()
              ? formattedName.trim()
              : description.split(",")[0].trim();
          if (!placeId || !name) return [];
          const types = Array.isArray(prediction.types)
            ? prediction.types.filter((t): t is string => typeof t === "string")
            : [];
          return [
            {
              placeId,
              name,
              description,
              type: types[0] ?? "Nearby place",
              category: category.label,
              distanceMeters:
                typeof prediction.distance_meters === "number" &&
                Number.isFinite(prediction.distance_meters)
                  ? prediction.distance_meters
                  : null,
            },
          ];
        })
      );

      const candidates = Array.from(
        new Map(candidatesById.map((c) => [c.placeId, c])).values()
      );

      const detailResults = await Promise.all(
        candidates.map(async (candidate) => {
          const detailsUrl = `https://api.olamaps.io/places/v1/details?place_id=${encodeURIComponent(candidate.placeId)}&api_key=${encodedKey}`;
          try {
            const response = await fetch(detailsUrl, {
              headers: requestHeaders(),
              signal: controller.signal,
            });
            if (!response.ok) return { place: null, failed: true };
            const data = (await response.json()) as PlaceDetailsResponse;
            const loc = data.result?.geometry?.location;
            const latitude = loc?.lat;
            const longitude = loc?.lng;
            if (
              typeof latitude !== "number" ||
              !Number.isFinite(latitude) ||
              typeof longitude !== "number" ||
              !Number.isFinite(longitude)
            ) {
              return { place: null, failed: true };
            }
            const address =
              typeof data.result?.formatted_address === "string"
                ? data.result.formatted_address
                : candidate.description;
            return {
              place: {
                name: candidate.name,
                description: address,
                type: candidate.type,
                category: candidate.category,
                distanceMeters: candidate.distanceMeters,
                latitude,
                longitude,
              } satisfies NearbyPlace,
              failed: false,
            };
          } catch (error) {
            if (controller.signal.aborted) throw error;
            return { place: null, failed: true };
          }
        })
      );

      places = detailResults.flatMap((r) => (r.place ? [r.place] : []));
      failed ||= detailResults.some((r) => r.failed);

      if (roadsResult?.ok) {
        const data = (await roadsResult.json()) as NearestRoadResponse;
        const nearestRoad = data.results?.find((r) => r.status === "SUCCESS");
        roadDistance =
          typeof nearestRoad?.distance === "number" && Number.isFinite(nearestRoad.distance)
            ? nearestRoad.distance
            : null;
      } else {
        failed = true;
      }

      return { places, roadDistance, failed };
    };

    void Promise.all(mappedStops.map((stop) => loadStopDetails(stop)))
      .then((results) => {
        if (controller.signal.aborted) return;
        setNearbyPlaces(results.map((r) => r.places));
        setNearestRoadDistances(results.map((r) => r.roadDistance));
        if (
          results.some((r) => r.failed) &&
          results.every((r) => r.places.length === 0)
        ) {
          setPlacesError("Some nearby spots could not be retrieved.");
        } else if (results.some((r) => r.failed)) {
          setPlacesError("Showing available nearby results.");
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setPlacesError("Nearby places could not be loaded.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setNearbyLoading(false);
      });

    return () => controller.abort();
  }, [apiKey, mappedStops]);

  useEffect(() => {
    setImageError(false);
    setImageLoading(true);
  }, [staticMapUrl]);

  useEffect(() => {
    setZoomOverride(null);
    setFocusPoint(null);
    setActivePlaceName(null);
  }, [fittedViewport]);

  const focusMapAt = (point: MapCoordinate, name?: string) => {
    setFocusPoint(point);
    setActivePlaceName(name ?? null);
    setZoomOverride(16);
  };

  const fitAllStops = () => {
    setFocusPoint(null);
    setActivePlaceName(null);
    setZoomOverride(null);
  };

  const filteredNearbyPlaces = useMemo(() => {
    return nearbyPlaces.map((places) =>
      places.filter((p) => {
        if (activeCategoryFilter === "ALL") return true;
        if (activeCategoryFilter === "Hospital / Healthcare") {
          return p.category === "Hospital" || p.category === "Healthcare";
        }
        return p.category === activeCategoryFilter;
      })
    );
  }, [nearbyPlaces, activeCategoryFilter]);

  const nearbyMapMarkers = useMemo(
    () =>
      filteredNearbyPlaces
        .flatMap((places, stopIndex) =>
          places.map((place, placeIndex) => ({
            place,
            key: `${stopIndex}-${placeIndex}-${place.name}`,
            position: getStopPosition(place, viewport),
          }))
        )
        .filter(
          ({ position }) =>
            position.x >= 14 &&
            position.x <= MAP_WIDTH - 14 &&
            position.y >= 28 &&
            position.y <= MAP_HEIGHT - 14
        ),
    [filteredNearbyPlaces, viewport]
  );

  const getCategoryConfig = (category: NearbyPlace["category"]) => {
    switch (category) {
      case "Hotel":
        return {
          color: "#2563EB",
          bg: "#EFF6FF",
          border: "#BFDBFE",
          Icon: Building2,
          label: "HOTEL",
        };
      case "Restaurant / dhaba":
        return {
          color: "#D97706",
          bg: "#FFFBEB",
          border: "#FDE68A",
          Icon: UtensilsCrossed,
          label: "FOOD",
        };
      default:
        return {
          color: "#E11D48",
          bg: "#FFF1F2",
          border: "#FECDD3",
          Icon: HeartPulse,
          label: "CARE",
        };
    }
  };

  const openOlaMap = () => {
    if (!staticMapUrl) return;
    Linking.openURL(staticMapUrl).catch(() => {
      Alert.alert("Unable to open map", "Ola Maps could not be opened on this device.");
    });
  };

  if (!mappedStops.length) {
    return (
      <View style={styles.noticeCard}>
        {coordinateLookupLoading
          ? <ActivityIndicator size="small" color="#2563EB" />
          : <MapPin size={20} color="#D97706" />}
        <Text style={styles.noticeCardText}>
          {coordinateLookupLoading
            ? "Locating itinerary places with Ola Maps..."
            : apiKey && coordinateLookupFailed
              ? "Ola Maps could not find coordinates for these places."
              : apiKey
                ? "This day has no saved coordinates to display."
                : "Add the Ola Maps API key to locate these places."}
        </Text>
      </View>
    );
  }

  if (!apiKey || !staticMapUrl) {
    return (
      <View style={styles.noticeCard}>
        <MapPin size={20} color="#DC2626" />
        <Text style={styles.noticeCardText}>
          Add EXPO_PUBLIC_OLA_MAPS_API_KEY to view map layers.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* MAP VIEWER CARD */}
      <View style={styles.mapCard} accessibilityLabel={`Ola Maps day map for ${dayTitle}`}>
        {!imageError ? (
          <>
            <Image
              source={{
                uri: staticMapUrl,
                headers: { "X-Request-Id": requestId },
              }}
              style={styles.mapImage}
              resizeMode="cover"
              onLoad={() => setImageLoading(false)}
              onError={() => {
                setImageLoading(false);
                setImageError(true);
              }}
              accessibilityLabel={`Ola map showing ${mappedStops.length} stops`}
            />

            {/* Polyline Route Overlay */}
            <Svg
              pointerEvents="none"
              style={styles.routeOverlay}
              viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
              preserveAspectRatio="none"
            >
              {stopPositions.length > 1 && (
                <>
                  <Polyline
                    points={stopPositions.map((p) => `${p.x},${p.y}`).join(" ")}
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <Polyline
                    points={stopPositions.map((p) => `${p.x},${p.y}`).join(" ")}
                    fill="none"
                    stroke="#2563EB"
                    strokeWidth="3.5"
                    strokeDasharray="6 6"
                    strokeLinecap="round"
                  />
                </>
              )}
            </Svg>

            {/* Stop Segment Distance Badges */}
            {stopPositions.slice(1).map((position, index) => {
              const prev = stopPositions[index];
              const leftPercent = ((prev.x + position.x) / 2 / MAP_WIDTH) * 100;
              const topPercent = ((prev.y + position.y) / 2 / MAP_HEIGHT) * 100;
              const dist = formatDistance(
                distanceBetweenStops(mappedStops[index], mappedStops[index + 1])
              );
              return (
                <View
                  key={`dist-${index}`}
                  pointerEvents="none"
                  style={[styles.segmentBadge, { left: `${leftPercent}%`, top: `${topPercent}%` }]}
                >
                  <Navigation size={9} color="#1E3A8A" />
                  <Text style={styles.segmentBadgeText}>{dist}</Text>
                </View>
              );
            })}

            {/* Nearby Place Map Pins */}
            {nearbyMapMarkers.map(({ place, key, position }) => {
              const cfg = getCategoryConfig(place.category);
              const isSelected = activePlaceName === place.name;
              return (
                <Pressable
                  key={key}
                  onPress={() => focusMapAt(place, place.name)}
                  style={[
                    styles.nearbyPinContainer,
                    {
                      left: `${(position.x / MAP_WIDTH) * 100}%`,
                      top: `${(position.y / MAP_HEIGHT) * 100}%`,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.nearbyPinBadge,
                      { backgroundColor: cfg.color },
                      isSelected && styles.nearbyPinBadgeSelected,
                    ]}
                  >
                    <cfg.Icon size={10} color="#FFFFFF" />
                  </View>
                  {isSelected && (
                    <View style={styles.pinPopup}>
                      <Text numberOfLines={1} style={styles.pinPopupText}>
                        {place.name}
                      </Text>
                    </View>
                  )}
                </Pressable>
              );
            })}

            {/* Stop Markers (Itinerary Stops) */}
            {stopPositions.map((position, index) => {
              const isSelected = activePlaceName === mappedStops[index].title;
              return (
                <Pressable
                  key={`stop-${index}`}
                  onPress={() => focusMapAt(mappedStops[index], mappedStops[index].title)}
                  style={[
                    styles.stopPinContainer,
                    {
                      left: `${((position.x + position.markerOffset) / MAP_WIDTH) * 100}%`,
                      top: `${(position.y / MAP_HEIGHT) * 100}%`,
                    },
                  ]}
                >
                  <View style={[styles.stopMarkerBubble, isSelected && styles.stopMarkerSelected]}>
                    <Text style={styles.stopMarkerNumber}>{index + 1}</Text>
                  </View>
                  <View style={styles.stopMarkerNip} />
                  <View style={styles.stopNameTag}>
                    <Text numberOfLines={1} style={styles.stopNameText}>
                      {mappedStops[index].title}
                    </Text>
                  </View>
                </Pressable>
              );
            })}

            {/* Map Action Controls (Fit & Zoom) */}
            <View style={styles.topActionsContainer}>
              <Pressable
                onPress={fitAllStops}
                style={({ pressed }) => [styles.glassControlBtn, pressed && styles.pressedBtn]}
              >
                <Crosshair size={14} color="#0F172A" />
                <Text style={styles.glassControlText}>Fit Itinerary</Text>
              </Pressable>
            </View>

            <View style={styles.zoomControlsContainer}>
              <Pressable
                disabled={viewport.zoom >= 18}
                onPress={() => setZoomOverride(Math.min(18, viewport.zoom + 1))}
                style={({ pressed }) => [
                  styles.zoomBtn,
                  viewport.zoom >= 18 && styles.zoomDisabled,
                  pressed && styles.pressedBtn,
                ]}
              >
                <Plus size={16} color="#0F172A" />
              </Pressable>
              <View style={styles.zoomDivider} />
              <Pressable
                disabled={viewport.zoom <= 1}
                onPress={() => setZoomOverride(Math.max(1, viewport.zoom - 1))}
                style={({ pressed }) => [
                  styles.zoomBtn,
                  viewport.zoom <= 1 && styles.zoomDisabled,
                  pressed && styles.pressedBtn,
                ]}
              >
                <Minus size={16} color="#0F172A" />
              </Pressable>
            </View>

            {/* Loading Indicator */}
            {imageLoading && (
              <View style={styles.mapLoadingOverlay}>
                <ActivityIndicator size="small" color="#2563EB" />
                <Text style={styles.mapLoadingText}>Updating preview...</Text>
              </View>
            )}
          </>
        ) : (
          <View style={styles.fallbackContainer}>
            <MapPin size={28} color="#94A3B8" />
            <Text style={styles.fallbackTitle}>Interactive preview unavailable</Text>
            <Text style={styles.fallbackSubtitle}>Verify connection or API permissions</Text>
          </View>
        )}
      </View>

      {/* EXTERNAL LINK BAR */}
      <Pressable
        onPress={openOlaMap}
        style={({ pressed }) => [styles.externalBar, pressed && styles.pressedBtn]}
      >
        <View style={styles.externalBarLeft}>
          <ExternalLink size={14} color="#2563EB" />
          <Text style={styles.externalBarText}>Open in Ola Maps</Text>
        </View>
        <ChevronRight size={14} color="#94A3B8" />
      </Pressable>

      {/* FILTER PILLS */}
      <View style={styles.filterSection}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
          {(["ALL", "Hotel", "Restaurant / dhaba", "Hospital / Healthcare"] as const).map((cat) => {
            const isActive = activeCategoryFilter === cat;
            return (
              <Pressable
                key={cat}
                onPress={() => setActiveCategoryFilter(cat)}
                style={[styles.filterChip, isActive && styles.filterChipActive]}
              >
                <Text style={[styles.filterChipText, isActive && styles.filterChipTextActive]}>
                  {cat === "ALL" ? "All Places" : cat === "Restaurant / dhaba" ? "Food" : cat === "Hospital / Healthcare" ? "Emergency & Care" : "Hotels"}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {/* ITINERARY STOPS ACCORDION / LIST */}
      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Stops Timeline</Text>
          <Text style={styles.sectionCount}>{mappedStops.length} locations</Text>
        </View>

        {mappedStops.map((stop, index) => {
          const isLast = index === mappedStops.length - 1;
          const roadDist = nearestRoadDistances[index];
          return (
            <Pressable
              key={`stop-row-${index}`}
              onPress={() => focusMapAt(stop, stop.title)}
              style={styles.stopCard}
            >
              <View style={styles.timelineColumn}>
                <View style={styles.stopIndexBadge}>
                  <Text style={styles.stopIndexText}>{index + 1}</Text>
                </View>
                {!isLast && <View style={styles.timelineConnector} />}
              </View>

              <View style={styles.stopCardContent}>
                <View style={styles.stopCardTop}>
                  <Text numberOfLines={1} style={styles.stopCardTitle}>
                    {stop.title}
                  </Text>
                  {index > 0 && (
                    <View style={styles.distBadge}>
                      <Text style={styles.distBadgeText}>
                        {formatDistance(distanceBetweenStops(mappedStops[index - 1], stop))}
                      </Text>
                    </View>
                  )}
                </View>

                <Text style={styles.coordinatesText}>
                  {stop.latitude.toFixed(4)}°N, {stop.longitude.toFixed(4)}°E
                </Text>

                {roadDist !== undefined && (
                  <Text style={styles.roadDistText}>
                    {roadDist === null ? "Road access unavailable" : `${formatDistance(roadDist)} from nearest road`}
                  </Text>
                )}
              </View>
            </Pressable>
          );
        })}
      </View>

      {/* NEARBY DISCOVERY SECTION */}
      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Amenities & Essentials</Text>
          {nearbyLoading && <ActivityIndicator size="small" color="#2563EB" />}
        </View>

        {placesError && <Text style={styles.errorSubtext}>{placesError}</Text>}
        {coordinateLookupFailed && (
          <Text style={styles.errorSubtext}>
            Ola Maps could not locate some itinerary places.
          </Text>
        )}

        {!nearbyLoading && filteredNearbyPlaces.every((places) => places.length === 0) && (
          <Text style={styles.emptyText}>No matching locations found nearby.</Text>
        )}

        {filteredNearbyPlaces.map(
          (places, stopIndex) =>
            places.length > 0 && (
              <View key={`nearby-grp-${stopIndex}`} style={styles.nearbyGroup}>
                <Text style={styles.nearbyStopHeader}>
                  Near {mappedStops[stopIndex].title}
                </Text>
                {places.map((place, pIdx) => {
                  const cfg = getCategoryConfig(place.category);
                  return (
                    <Pressable
                      key={`${place.name}-${pIdx}`}
                      onPress={() => focusMapAt(place, place.name)}
                      style={({ pressed }) => [styles.placeRow, pressed && styles.pressedBtn]}
                    >
                      <View style={[styles.placeIconBox, { backgroundColor: cfg.bg, borderColor: cfg.border }]}>
                        <cfg.Icon size={14} color={cfg.color} />
                      </View>
                      <View style={styles.placeTextContainer}>
                        <View style={styles.placeTopLine}>
                          <Text numberOfLines={1} style={styles.placeName}>
                            {place.name}
                          </Text>
                          {place.distanceMeters !== null && (
                            <Text style={styles.placeDistanceText}>
                              {formatDistance(place.distanceMeters)}
                            </Text>
                          )}
                        </View>
                        <Text numberOfLines={1} style={styles.placeDescription}>
                          {place.description}
                        </Text>
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            )
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12,
  },
  mapCard: {
    height: 280,
    borderRadius: 20,
    overflow: "hidden",
    backgroundColor: "#F1F5F9",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    position: "relative",
    shadowColor: "#0F172A",
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 12,
    elevation: 3,
  },
  mapImage: {
    ...StyleSheet.absoluteFill,
    width: "100%",
    height: "100%",
  },
  routeOverlay: {
    ...StyleSheet.absoluteFill,
    width: "100%",
    height: "100%",
  },
  segmentBadge: {
    position: "absolute",
    zIndex: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#BFDBFE",
    transform: [{ translateX: -30 }, { translateY: -10 }],
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 2,
  },
  segmentBadgeText: {
    color: "#1E3A8A",
    fontSize: 9,
    fontWeight: "700",
  },
  stopPinContainer: {
    position: "absolute",
    zIndex: 20,
    alignItems: "center",
    transform: [{ translateX: -16 }, { translateY: -32 }],
  },
  stopMarkerBubble: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: "#2563EB",
    borderWidth: 2.5,
    borderColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
  },
  stopMarkerSelected: {
    backgroundColor: "#0F172A",
    transform: [{ scale: 1.15 }],
  },
  stopMarkerNip: {
    width: 0,
    height: 0,
    borderLeftWidth: 4,
    borderRightWidth: 4,
    borderTopWidth: 5,
    borderLeftColor: "transparent",
    borderRightColor: "transparent",
    borderTopColor: "#2563EB",
    marginTop: -1,
  },
  stopMarkerNumber: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "800",
  },
  stopNameTag: {
    marginTop: 3,
    maxWidth: 100,
    backgroundColor: "rgba(15, 23, 42, 0.88)",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  stopNameText: {
    color: "#FFFFFF",
    fontSize: 8.5,
    fontWeight: "600",
    textAlign: "center",
  },
  nearbyPinContainer: {
    position: "absolute",
    zIndex: 15,
    alignItems: "center",
    transform: [{ translateX: -10 }, { translateY: -10 }],
  },
  nearbyPinBadge: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 1 },
    elevation: 3,
  },
  nearbyPinBadgeSelected: {
    transform: [{ scale: 1.3 }],
    borderColor: "#0F172A",
  },
  pinPopup: {
    position: "absolute",
    bottom: 24,
    backgroundColor: "#0F172A",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    minWidth: 70,
  },
  pinPopupText: {
    color: "#FFFFFF",
    fontSize: 9,
    fontWeight: "600",
    textAlign: "center",
  },
  topActionsContainer: {
    position: "absolute",
    top: 12,
    left: 12,
    zIndex: 30,
  },
  glassControlBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  glassControlText: {
    color: "#0F172A",
    fontSize: 11,
    fontWeight: "700",
  },
  zoomControlsContainer: {
    position: "absolute",
    top: 12,
    right: 12,
    zIndex: 30,
    borderRadius: 10,
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
    overflow: "hidden",
  },
  zoomBtn: {
    width: 34,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
  },
  zoomDisabled: {
    opacity: 0.3,
  },
  zoomDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: "#E2E8F0",
  },
  mapLoadingOverlay: {
    position: "absolute",
    bottom: 12,
    left: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(255, 255, 255, 0.92)",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  mapLoadingText: {
    fontSize: 10,
    fontWeight: "600",
    color: "#475569",
  },
  fallbackContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  fallbackTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: "#475569",
  },
  fallbackSubtitle: {
    fontSize: 11,
    color: "#94A3B8",
  },
  externalBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  externalBarLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  externalBarText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#2563EB",
  },
  filterSection: {
    marginVertical: 2,
  },
  filterScroll: {
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 16,
    backgroundColor: "#F1F5F9",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  filterChipActive: {
    backgroundColor: "#0F172A",
    borderColor: "#0F172A",
  },
  filterChipText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#64748B",
  },
  filterChipTextActive: {
    color: "#FFFFFF",
  },
  sectionCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: "#F1F5F9",
    shadowColor: "#0F172A",
    shadowOpacity: 0.03,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
    gap: 12,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: "#0F172A",
    letterSpacing: -0.2,
  },
  sectionCount: {
    fontSize: 11,
    fontWeight: "600",
    color: "#94A3B8",
  },
  stopCard: {
    flexDirection: "row",
    gap: 12,
  },
  timelineColumn: {
    alignItems: "center",
    width: 24,
  },
  stopIndexBadge: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: "#EFF6FF",
    borderWidth: 1.5,
    borderColor: "#BFDBFE",
    alignItems: "center",
    justifyContent: "center",
  },
  stopIndexText: {
    color: "#2563EB",
    fontSize: 10,
    fontWeight: "800",
  },
  timelineConnector: {
    width: 2,
    flex: 1,
    backgroundColor: "#E2E8F0",
    marginVertical: 4,
  },
  stopCardContent: {
    flex: 1,
    paddingBottom: 10,
  },
  stopCardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  stopCardTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: "#1E293B",
    flex: 1,
    marginRight: 8,
  },
  distBadge: {
    backgroundColor: "#F8FAFC",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  distBadgeText: {
    fontSize: 9.5,
    fontWeight: "700",
    color: "#64748B",
  },
  coordinatesText: {
    fontSize: 10.5,
    color: "#94A3B8",
    marginTop: 2,
  },
  roadDistText: {
    fontSize: 10,
    color: "#059669",
    marginTop: 2,
    fontWeight: "500",
  },
  nearbyGroup: {
    gap: 6,
    marginTop: 4,
  },
  nearbyStopHeader: {
    fontSize: 11,
    fontWeight: "700",
    color: "#64748B",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  placeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  placeIconBox: {
    width: 28,
    height: 28,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  placeTextContainer: {
    flex: 1,
  },
  placeTopLine: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  placeName: {
    fontSize: 12,
    fontWeight: "600",
    color: "#1E293B",
    flex: 1,
    marginRight: 6,
  },
  placeDistanceText: {
    fontSize: 10,
    fontWeight: "700",
    color: "#2563EB",
  },
  placeDescription: {
    fontSize: 10,
    color: "#94A3B8",
    marginTop: 1,
  },
  errorSubtext: {
    fontSize: 11,
    color: "#DC2626",
  },
  emptyText: {
    fontSize: 11,
    color: "#94A3B8",
    paddingVertical: 6,
  },
  noticeCard: {
    padding: 16,
    borderRadius: 14,
    backgroundColor: "#FFFBEB",
    borderWidth: 1,
    borderColor: "#FEF3C7",
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  noticeCardText: {
    color: "#92400E",
    fontSize: 12,
    fontWeight: "600",
    flex: 1,
  },
  pressedBtn: {
    opacity: 0.7,
  },
});