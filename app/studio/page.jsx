import StudioDashboard from "../components/StudioDashboard";
import { getAuthenticatedUser } from "../lib/sessionAuth";
import { redirect } from "next/navigation";

const studioFeatures = ["tryon", "style", "wardrobe", "tailoring", "profile"];

export default async function StudioPage({ searchParams }) {
  const user = await getAuthenticatedUser();
  if (!user) redirect("/login");

  const requestedFeature = searchParams?.feature;
  const initialTab =
    typeof requestedFeature === "string" && studioFeatures.includes(requestedFeature)
      ? requestedFeature
      : "tryon";

  return <StudioDashboard initialTab={initialTab} userName={user.name} />;
}
