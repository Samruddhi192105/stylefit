import { NextResponse } from "next/server";
import { clearSessionCookie } from "../../../lib/sessionAuth";

export async function POST(request) {
  const response = NextResponse.redirect(new URL("/login", request.url), 303);
  clearSessionCookie(response);
  return response;
}
