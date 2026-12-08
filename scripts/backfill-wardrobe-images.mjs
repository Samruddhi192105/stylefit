import "dotenv/config";
import pg from "pg";
import { v2 as cloudinary } from "cloudinary";

const { Pool } = pg;
const maxImageBytes = 8 * 1024 * 1024;
const formats = {
  jpg: "jpg",
  jpeg: "jpg",
  png: "png",
  webp: "webp",
};

function detectFormat(buffer) {
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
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

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is not configured.");
}

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

try {
  const missingStorage = await pool.query(
    'SELECT COUNT(*)::int AS count FROM "ClothingItem" WHERE "imageData" IS NULL AND "publicId" IS NULL',
  );
  if (missingStorage.rows[0].count > 0) {
    throw new Error(`${missingStorage.rows[0].count} wardrobe record(s) have no image source to migrate.`);
  }

  const pending = await pool.query(
    'SELECT COUNT(*)::int AS count FROM "ClothingItem" WHERE "imageData" IS NULL AND "publicId" IS NOT NULL',
  );
  if (pending.rows[0].count > 0) {
    const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;
    if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
      throw new Error("Cloudinary storage is not configured for migrating existing images.");
    }

    cloudinary.config({
      cloud_name: CLOUDINARY_CLOUD_NAME,
      api_key: CLOUDINARY_API_KEY,
      api_secret: CLOUDINARY_API_SECRET,
      secure: true,
    });
  }

  let migrated = 0;
  while (true) {
    const result = await pool.query(
      'SELECT id, "publicId", format FROM "ClothingItem" WHERE "imageData" IS NULL AND "publicId" IS NOT NULL ORDER BY "createdAt" ASC LIMIT 25',
    );
    if (result.rows.length === 0) break;

    for (const item of result.rows) {
      const format = formats[item.format.toLowerCase()];
      if (!format) {
        throw new Error(`Wardrobe image ${item.id} has an unsupported stored format.`);
      }

      const imageUrl = cloudinary.utils.private_download_url(item.publicId, item.format, {
        resource_type: "image",
        type: "private",
        expires_at: Math.floor(Date.now() / 1000) + 60,
      });
      const response = await fetch(imageUrl, { cache: "no-store" });
      if (!response.ok) {
        throw new Error(`Could not download wardrobe image ${item.id} from Cloudinary (HTTP ${response.status}).`);
      }

      const imageData = Buffer.from(await response.arrayBuffer());
      if (
        imageData.length === 0 ||
        imageData.length > maxImageBytes ||
        detectFormat(imageData) !== format
      ) {
        throw new Error(`Wardrobe image ${item.id} failed size or file-signature validation.`);
      }

      const update = await pool.query(
        'UPDATE "ClothingItem" SET "imageData" = $1 WHERE id = $2 AND "imageData" IS NULL',
        [imageData, item.id],
      );
      if (update.rowCount !== 1) {
        throw new Error(`Wardrobe image ${item.id} changed during migration; rerun the script to continue.`);
      }
      migrated += 1;
    }
  }

  console.log(`Copied ${migrated} wardrobe image(s) into PostgreSQL.`);
} finally {
  await pool.end();
}
