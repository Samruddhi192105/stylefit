import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "../../../lib/sessionAuth";
import { getPrisma } from "../../../lib/prismaClient";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const measurementKeys = ["height", "bust", "waist", "hip", "shoulder"];
const sizeOptions = {
  tops: ["XS", "S", "M", "L", "XL", "XXL"],
  bottoms: ["XS", "S", "M", "L", "XL", "XXL"],
  dresses: ["XS", "S", "M", "L", "XL", "XXL"],
  shoes: ["UK 3", "UK 4", "UK 5", "UK 6", "UK 7", "UK 8", "UK 9", "UK 10"],
};
const fitOptions = ["Slim", "Regular", "Relaxed", "Oversized"];

async function authenticatedUser() {
  try {
    return { user: await getAuthenticatedUser() };
  } catch (error) {
    console.error("Measurement profile authentication failed.", error);
    return {
      error: NextResponse.json({ error: "Unable to verify your session." }, { status: 500 }),
    };
  }
}

function validateProfile(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  if (!value.measurements || typeof value.measurements !== "object" || Array.isArray(value.measurements)) {
    return null;
  }
  if (!value.sizes || typeof value.sizes !== "object" || Array.isArray(value.sizes)) return null;

  const measurements = {};
  for (const key of measurementKeys) {
    const measurement = value.measurements[key];
    if (
      typeof measurement !== "string" ||
      (measurement !== "" &&
        (!/^\d{1,3}(?:\.\d{1,2})?$/.test(measurement) ||
          Number(measurement) < 0 ||
          Number(measurement) > 300))
    ) {
      return null;
    }
    measurements[key] = measurement;
  }

  const sizes = {};
  for (const [key, options] of Object.entries(sizeOptions)) {
    if (!options.includes(value.sizes[key])) return null;
    sizes[key] = value.sizes[key];
  }
  if (!fitOptions.includes(value.fitPreference)) return null;

  return { measurements, sizes, fitPreference: value.fitPreference };
}

export async function GET() {
  const auth = await authenticatedUser();
  if (auth.error) return auth.error;
  if (!auth.user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  try {
    const user = await getPrisma().user.findUnique({
      where: { id: auth.user.id },
      select: { fitProfile: true },
    });
    return NextResponse.json(
      { profile: user?.fitProfile ?? null },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (error) {
    console.error("Measurement profile loading failed.", error);
    return NextResponse.json(
      { error: "Unable to load your saved measurements." },
      { status: 500 },
    );
  }
}

export async function PUT(request) {
  const auth = await authenticatedUser();
  if (auth.error) return auth.error;
  if (!auth.user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request must contain valid JSON." }, { status: 400 });
  }

  const profile = validateProfile(body);
  if (!profile) {
    return NextResponse.json({ error: "Check your measurements, sizes, and fit preference." }, { status: 400 });
  }

  try {
    const user = await getPrisma().user.update({
      where: { id: auth.user.id },
      data: { fitProfile: profile },
      select: { fitProfile: true },
    });
    return NextResponse.json({ profile: user.fitProfile });
  } catch (error) {
    console.error("Measurement profile save failed.", error);
    return NextResponse.json(
      { error: "Unable to save your measurements right now." },
      { status: 500 },
    );
  }
}
