import "server-only";

export const WARDROBE_CATEGORIES = [
  "TOPS",
  "BOTTOMS",
  "DRESSES",
  "SHOES",
  "ACCESSORIES",
  "OTHER",
];

export const MAX_WARDROBE_IMAGE_BYTES = 8 * 1024 * 1024;

const extensionFormats = {
  ".jpg": "jpg",
  ".jpeg": "jpg",
  ".png": "png",
  ".webp": "webp",
};

const mimeFormats = {
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

function getImageFormat(buffer) {
  if (
    buffer.length >= 3 &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff
  ) {
    return "jpg";
  }
  if (buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) {
    return "png";
  }
  if (
    buffer.length >= 12 &&
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP"
  ) {
    return "webp";
  }
  return null;
}

export async function validateWardrobeImage(file) {
  if (
    !file ||
    typeof file !== "object" ||
    typeof file.arrayBuffer !== "function" ||
    typeof file.size !== "number"
  ) {
    return { error: "Choose a JPG, PNG, or WEBP image." };
  }

  if (file.size === 0) return { error: "The selected image is empty." };
  if (file.size > MAX_WARDROBE_IMAGE_BYTES) {
    return { error: "Images must be 8 MB or smaller." };
  }

  const extension = file.name?.slice(file.name.lastIndexOf(".")).toLowerCase();
  const expectedFormat = extensionFormats[extension];
  if (!expectedFormat) {
    return { error: "Only JPG, JPEG, PNG, and WEBP files are supported." };
  }

  const declaredFormat = mimeFormats[file.type];
  if (file.type && declaredFormat !== expectedFormat) {
    return { error: "The file extension and image type do not match." };
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const detectedFormat = getImageFormat(buffer);
  if (buffer.length !== file.size || detectedFormat !== expectedFormat) {
    return { error: "The file contents are not a valid image of the selected type." };
  }

  return { buffer, format: detectedFormat };
}

export function isWardrobeCategory(value) {
  return WARDROBE_CATEGORIES.includes(value);
}
