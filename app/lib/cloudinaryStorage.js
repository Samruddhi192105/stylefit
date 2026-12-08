import "server-only";
import { v2 as cloudinary } from "cloudinary";

function getCloudinary() {
  const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;
  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
    throw new Error("Cloudinary storage is not configured.");
  }

  cloudinary.config({
    cloud_name: CLOUDINARY_CLOUD_NAME,
    api_key: CLOUDINARY_API_KEY,
    api_secret: CLOUDINARY_API_SECRET,
    secure: true,
  });

  return cloudinary;
}

export function uploadWardrobeImage(buffer) {
  const client = getCloudinary();

  return new Promise((resolve, reject) => {
    const stream = client.uploader.upload_stream(
      {
        folder: "stylefit/wardrobe",
        resource_type: "image",
        type: "private",
        use_filename: false,
        unique_filename: true,
      },
      (error, result) => {
        if (error) {
          reject(error);
          return;
        }
        if (!result?.secure_url || !result.public_id || !result.format) {
          reject(new Error("Cloudinary returned incomplete upload metadata."));
          return;
        }
        resolve({
          imageUrl: result.secure_url,
          publicId: result.public_id,
          format: result.format,
        });
      },
    );

    stream.end(buffer);
  });
}

export function getPrivateWardrobeImageUrl(publicId, format) {
  const client = getCloudinary();
  return client.utils.private_download_url(publicId, format, {
    resource_type: "image",
    type: "private",
    expires_at: Math.floor(Date.now() / 1000) + 60,
  });
}

export async function deleteWardrobeImage(publicId) {
  const result = await getCloudinary().uploader.destroy(publicId, {
    resource_type: "image",
    type: "private",
    invalidate: true,
  });

  if (result.result !== "ok" && result.result !== "not found") {
    throw new Error("Cloudinary did not confirm image deletion.");
  }
}
