import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "../../../lib/sessionAuth";
import { deleteWardrobeImage } from "../../../lib/cloudinaryStorage";
import { getPrisma } from "../../../lib/prismaClient";
import { isWardrobeCategory } from "../../../lib/wardrobeImageValidation";

export const runtime = "nodejs";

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

export async function PATCH(request, { params }) {
  const auth = await authenticatedUser();
  if (auth.error) return auth.error;
  if (!auth.user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  const hasName = Object.prototype.hasOwnProperty.call(body ?? {}, "name");
  const hasCategory = Object.prototype.hasOwnProperty.call(body ?? {}, "category");
  if (!hasName && !hasCategory) {
    return NextResponse.json({ error: "Provide a name or category to update." }, { status: 400 });
  }

  const data = {};
  if (hasName) {
    if (body.name !== null && typeof body.name !== "string") {
      return NextResponse.json({ error: "Clothing name must be text." }, { status: 400 });
    }
    const name = typeof body.name === "string" ? body.name.trim() : "";
    if (name.length > 100) {
      return NextResponse.json({ error: "Clothing names must be 100 characters or fewer." }, { status: 400 });
    }
    data.name = name || null;
  }
  if (hasCategory) {
    if (!isWardrobeCategory(body.category)) {
      return NextResponse.json({ error: "Choose a valid clothing category." }, { status: 400 });
    }
    data.category = body.category;
  }

  try {
    const prisma = getPrisma();
    const result = await prisma.clothingItem.updateMany({
      where: { id: params.id, userId: auth.user.id },
      data,
    });
    if (result.count === 0) {
      return NextResponse.json({ error: "Clothing item not found." }, { status: 404 });
    }

    const item = await prisma.clothingItem.findFirst({
      where: { id: params.id, userId: auth.user.id },
      select: { id: true, name: true, category: true, createdAt: true },
    });
    if (!item) {
      return NextResponse.json({ error: "Clothing item not found." }, { status: 404 });
    }

    return NextResponse.json({ item: toWardrobeItem(item) });
  } catch (error) {
    console.error("Wardrobe item update failed.", error);
    return NextResponse.json({ error: "Unable to update this clothing item." }, { status: 500 });
  }
}

export async function DELETE(_request, { params }) {
  const auth = await authenticatedUser();
  if (auth.error) return auth.error;
  if (!auth.user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  let prisma;
  let item;
  try {
    prisma = getPrisma();
    item = await prisma.clothingItem.findFirst({
      where: { id: params.id, userId: auth.user.id },
      select: { id: true, publicId: true },
    });
  } catch (error) {
    console.error("Wardrobe item lookup for deletion failed.", error);
    return NextResponse.json({ error: "Unable to delete this clothing item." }, { status: 500 });
  }
  if (!item) {
    return NextResponse.json({ error: "Clothing item not found." }, { status: 404 });
  }

  if (item.publicId) {
    try {
      await deleteWardrobeImage(item.publicId);
    } catch (error) {
      console.error(
        "Wardrobe image deletion failed.",
        error instanceof Error ? error.message : "Unknown storage error",
      );
      return NextResponse.json(
        { error: "The image could not be removed from storage. The item is still in your wardrobe." },
        { status: 502 },
      );
    }
  }

  try {
    await prisma.clothingItem.deleteMany({
      where: { id: item.id, userId: auth.user.id },
    });
    return NextResponse.json({ message: "Clothing item deleted." });
  } catch (error) {
    console.error("Wardrobe record deletion failed after storage cleanup.", error);
    return NextResponse.json(
      { error: "The image was removed, but the wardrobe record could not be deleted. Please retry." },
      { status: 500 },
    );
  }
}
