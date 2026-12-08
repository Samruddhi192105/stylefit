import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "../../lib/auth";
import { uploadWardrobeImage, deleteWardrobeImage } from "../../lib/cloudinary";
import { getPrisma } from "../../lib/prisma";
import {
  isWardrobeCategory,
  MAX_WARDROBE_IMAGE_BYTES,
  validateWardrobeImage,
} from "../../lib/wardrobe";

export const runtime = "nodejs";

const MAX_MULTIPART_BYTES = MAX_WARDROBE_IMAGE_BYTES + 64 * 1024;

function toWardrobeItem(item) {
  return {
    id: item.id,
    name: item.name,
    category: item.category,
    createdAt: item.createdAt,
    imageUrl: `/api/wardrobe/${encodeURIComponent(item.id)}/image`,
  };
}

async function authenticatedUser() {
  try {
    return { user: await getAuthenticatedUser() };
  } catch (error) {
    console.error("Wardrobe authentication lookup failed.", error);
    return { error: NextResponse.json({ error: "Unable to verify your session." }, { status: 500 }) };
  }
}

export async function GET() {
  const auth = await authenticatedUser();
  if (auth.error) return auth.error;
  if (!auth.user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  try {
    const items = await getPrisma().clothingItem.findMany({
      where: { userId: auth.user.id },
      orderBy: { createdAt: "desc" },
      select: { id: true, name: true, category: true, createdAt: true },
    });

    return NextResponse.json(
      { items: items.map(toWardrobeItem) },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (error) {
    console.error("Wardrobe listing failed.", error);
    return NextResponse.json({ error: "Unable to load your wardrobe right now." }, { status: 500 });
  }
}

export async function POST(request) {
  const auth = await authenticatedUser();
  if (auth.error) return auth.error;
  if (!auth.user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const contentLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(contentLength) && contentLength > MAX_MULTIPART_BYTES) {
    return NextResponse.json({ error: "Images must be 8 MB or smaller." }, { status: 413 });
  }

  let formData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Upload must use a valid multipart form." }, { status: 400 });
  }

  const nameValue = formData.get("name");
  const name = typeof nameValue === "string" ? nameValue.trim() : "";
  const categoryValue = formData.get("category");
  const category = categoryValue === null ? "OTHER" : categoryValue;
  const file = formData.get("photo");

  if (name.length > 100) {
    return NextResponse.json({ error: "Clothing names must be 100 characters or fewer." }, { status: 400 });
  }
  if (typeof category !== "string" || !isWardrobeCategory(category)) {
    return NextResponse.json({ error: "Choose a valid clothing category." }, { status: 400 });
  }

  const validation = await validateWardrobeImage(file);
  if (validation.error) {
    const status = file && typeof file.size === "number" && file.size > MAX_WARDROBE_IMAGE_BYTES ? 413 : 400;
    return NextResponse.json({ error: validation.error }, { status });
  }

  let uploaded;
  try {
    uploaded = await uploadWardrobeImage(validation.buffer);
  } catch (error) {
    console.error(
      "Wardrobe image upload failed.",
      error instanceof Error ? error.message : "Unknown storage error",
    );
    return NextResponse.json(
      { error: "Image storage is unavailable or not configured. Please try again later." },
      { status: 502 },
    );
  }

  try {
    const item = await getPrisma().clothingItem.create({
      data: {
        name: name || null,
        category,
        imageUrl: uploaded.imageUrl,
        publicId: uploaded.publicId,
        format: uploaded.format,
        userId: auth.user.id,
      },
      select: { id: true, name: true, category: true, createdAt: true },
    });

    return NextResponse.json({ item: toWardrobeItem(item) }, { status: 201 });
  } catch (error) {
    try {
      await deleteWardrobeImage(uploaded.publicId);
    } catch (cleanupError) {
      console.error(
        "Failed to clean up an unlinked wardrobe image.",
        cleanupError instanceof Error ? cleanupError.message : "Unknown storage error",
      );
    }

    console.error("Wardrobe item creation failed.", error);
    return NextResponse.json(
      { error: "The image was uploaded but could not be added to your wardrobe." },
      { status: 500 },
    );
  }
}
