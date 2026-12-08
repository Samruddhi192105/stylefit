import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { setSessionCookie } from "../../../lib/sessionAuth";
import { getPrisma } from "../../../lib/prismaClient";

export const runtime = "nodejs";

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body?.password === "string" ? body.password : "";

  if (!email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  }
  if (!password) {
    return NextResponse.json({ error: "Enter your password." }, { status: 400 });
  }
  if (Buffer.byteLength(password, "utf8") > 72) {
    return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
  }

  try {
    const user = await getPrisma().user.findUnique({
      where: { email },
      select: { id: true, passwordHash: true },
    });
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    const response = NextResponse.json({ redirectTo: "/studio" });
    setSessionCookie(response, user.id);
    return response;
  } catch (error) {
    console.error("Login failed.", error);
    return NextResponse.json(
      { error: "Unable to log in right now. Please try again." },
      { status: 500 },
    );
  }
}
