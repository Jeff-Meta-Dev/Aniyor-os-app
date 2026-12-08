export type OlaPlaceSuggestion = {
  placeId: string;
  description: string;
  primaryText: string;
  secondaryText: string;
};

type OlaAutocompleteResponse = {
  predictions?: Array<{
    place_id?: unknown;
    description?: unknown;
    structured_formatting?: {
      main_text?: unknown;
      secondary_text?: unknown;
    };
  }>;
};

export async function searchOlaPlaces(
  query: string,
  apiKey: string,
  signal: AbortSignal
): Promise<OlaPlaceSuggestion[]> {
  const requestId = `yatra-destination-${Math.random().toString(36).slice(2)}`;
  const url =
    `https://api.olamaps.io/places/v1/autocomplete?input=${encodeURIComponent(query)}` +
    `&api_key=${encodeURIComponent(apiKey)}`;
  const response = await fetch(url, {
    headers: { "X-Request-Id": requestId },
    signal,
  });
  if (!response.ok) {
    throw new Error("Ola Maps place search is unavailable. Please try again.");
  }

  const payload = (await response.json()) as OlaAutocompleteResponse;
  return (payload.predictions || []).flatMap((prediction) => {
    const placeId = prediction.place_id;
    const description = prediction.description;
    if (typeof placeId !== "string" || !placeId || typeof description !== "string") {
      return [];
    }

    const primaryText = prediction.structured_formatting?.main_text;
    const secondaryText = prediction.structured_formatting?.secondary_text;
    return [{
      placeId,
      description,
      primaryText: typeof primaryText === "string" ? primaryText : description,
      secondaryText: typeof secondaryText === "string" ? secondaryText : "",
    }];
  });
}
