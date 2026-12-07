import StyleFitApp from "../components/StyleFitApp";

const studioFeatures = ["tryon", "style", "tailoring", "profile"];

export default function StudioPage({ searchParams }) {
  const requestedFeature = searchParams?.feature;
  const initialTab =
    typeof requestedFeature === "string" && studioFeatures.includes(requestedFeature)
      ? requestedFeature
      : "tryon";

  return <StyleFitApp initialTab={initialTab} />;
}
