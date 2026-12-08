import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "../../../../lib/sessionAuth";
import { getPrivateWardrobeImageUrl } from "../../../../lib/cloudinaryStorage";
import { getPrisma } from "../../../../lib/prismaClient";

export const runtime = "nodejs";

const contentTypes = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

export async function GET(_request, { params }) {
  let user;
  try {
    user = await getAuthenticatedUser();
  } catch (error) {
    console.error("Wardrobe image authentication lookup failed.", error);
    return NextResponse.json({ error: "Unable to verify your session." }, { status: 500 });
  }
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  let item;
  try {
    item = await getPrisma().clothingItem.findFirst({
      where: { id: params.id, userId: user.id },
      select: { publicId: true, format: true, imageData: true },
    });
  } catch (error) {
    console.error("Wardrobe image lookup failed.", error);
    return NextResponse.json({ error: "Unable to load this image." }, { status: 500 });
  }
  if (!item) {
    return NextResponse.json({ error: "Clothing item not found." }, { status: 404 });
  }

  if (item.imageData) {
    return new NextResponse(item.imageData, {
      headers: {
        "Content-Type": contentTypes[item.format] || "application/octet-stream",
        "Cache-Control": "private, no-store",
        "Content-Disposition": "inline",
        "X-Content-Type-Options": "nosniff",
      },
    });
  }
  if (!item.publicId) {
    return NextResponse.json({ error: "This clothing image is unavailable." }, { status: 500 });
  }

  try {
    const imageUrl = getPrivateWardrobeImageUrl(item.publicId, item.format);
    const imageResponse = await fetch(imageUrl, { cache: "no-store" });
    if (!imageResponse.ok || !imageResponse.body) {
      console.error("Cloudinary image delivery failed with status", imageResponse.status);
      return NextResponse.json({ error: "Unable to load this image right now." }, { status: 502 });
    }

    return new NextResponse(imageResponse.body, {
      headers: {
        "Content-Type": contentTypes[item.format] || "application/octet-stream",
        "Cache-Control": "private, no-store",
        "Content-Disposition": "inline",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error(
      "Cloudinary image delivery failed.",
      error instanceof Error ? error.message : "Unknown storage error",
    );
    return NextResponse.json({ error: "Unable to load this image right now." }, { status: 502 });
  }
}
