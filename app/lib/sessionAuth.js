import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { getPrisma } from "./prismaClient";

const COOKIE_NAME = "stylefit_session";
const SESSION_MAX_AGE = 60 * 60 * 24 * 7;

function getAuthSecret() {
  const secret = process.env.AUTH_SECRET;
  if (!secret || Buffer.byteLength(secret, "utf8") < 32) {
    throw new Error("AUTH_SECRET must contain at least 32 bytes.");
  }
  return secret;
}

function sign(payload) {
  return createHmac("sha256", getAuthSecret()).update(payload).digest("base64url");
}

function cookieOptions(maxAge = SESSION_MAX_AGE) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge,
  };
}

export function setSessionCookie(response, userId) {
  const payload = Buffer.from(
    JSON.stringify({ userId, expiresAt: Math.floor(Date.now() / 1000) + SESSION_MAX_AGE }),
  ).toString("base64url");
  response.cookies.set(COOKIE_NAME, `${payload}.${sign(payload)}`, cookieOptions());
}

export function clearSessionCookie(response) {
  response.cookies.set(COOKIE_NAME, "", {
    ...cookieOptions(0),
    expires: new Date(0),
  });
}

export async function getAuthenticatedUser() {
  const sessionCookie = cookies().get(COOKIE_NAME)?.value;
  if (!sessionCookie) return null;

  const [payload, signature, extra] = sessionCookie.split(".");
  if (!payload || !signature || extra !== undefined) return null;

  let providedSignature;
  try {
    providedSignature = Buffer.from(signature, "base64url");
  } catch {
    return null;
  }

  const expectedSignature = Buffer.from(sign(payload), "base64url");
  if (
    providedSignature.length !== expectedSignature.length ||
    !timingSafeEqual(providedSignature, expectedSignature)
  ) {
    return null;
  }

  let session;
  try {
    session = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
  } catch {
    return null;
  }

  if (
    !Number.isSafeInteger(session.userId) ||
    session.userId < 1 ||
    !Number.isSafeInteger(session.expiresAt) ||
    session.expiresAt <= Math.floor(Date.now() / 1000)
  ) {
    return null;
  }

  return getPrisma().user.findUnique({
    where: { id: session.userId },
    select: { id: true, name: true, email: true },
  });
}
