import { Platform } from "react-native";
import type { ImagePickerAsset } from "expo-image-picker";
import { apiRequest } from "./api";

const MAX_COVER_SIZE = 5 * 1024 * 1024;

export async function uploadYatraCover(asset: ImagePickerAsset): Promise<string> {
  if (asset.fileSize && asset.fileSize > MAX_COVER_SIZE) {
    throw new Error("Cover images must be 5 MB or smaller.");
  }

  const fileName = asset.fileName || `yatra-cover-${Date.now()}.jpg`;
  const mimeType = asset.mimeType || "image/jpeg";
  const formData = new FormData();

  if (Platform.OS === "web") {
    let file: Blob;
    if (asset.file) {
      file = asset.file;
    } else {
      const fileResponse = await fetch(asset.uri);
      if (!fileResponse.ok) throw new Error("Unable to read the selected cover image.");
      file = await fileResponse.blob();
    }
    formData.append("cover", file, fileName);
  } else {
    const nativeFormData = formData as FormData & {
      append(
        name: string,
        value: { uri: string; name: string; type: string }
      ): void;
    };
    nativeFormData.append("cover", {
      uri: asset.uri,
      name: fileName,
      type: mimeType,
    });
  }

  const response = await apiRequest<{ secureUrl: string }>(
    "/uploads/yatra-cover",
    "POST",
    formData
  );
  return response.secureUrl;
}
