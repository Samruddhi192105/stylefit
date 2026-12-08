import StyleFitApp from "../components/StyleFitApp";
import { getAuthenticatedUser } from "../lib/auth";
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

  return <StyleFitApp initialTab={initialTab} userName={user.name} />;
}
