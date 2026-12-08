"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Download, Info, Layers, Ruler, Scissors, Shirt } from "lucide-react";
import "./tailoring.css";

const clothingSizes = ["XS", "S", "M", "L", "XL", "XXL"];
const fabricTypes = ["Cotton", "Linen", "Silk", "Wool", "Other"];
const wardrobeCategoryNames = {
  TOPS: "Tops",
  BOTTOMS: "Bottoms",
  DRESSES: "Dresses",
  SHOES: "Shoes",
  ACCESSORIES: "Accessories",
  OTHER: "Other",
};

const garmentOptions = [
  { id: "top", label: "Top / blouse", detail: "Front and back panels", icon: Shirt },
  { id: "skirt", label: "A-line skirt", detail: "Panels and waistband", icon: Scissors },
  { id: "trousers", label: "Trousers", detail: "Front and back legs", icon: Layers },
  { id: "dress", label: "Simple dress", detail: "Front and back panels", icon: Ruler },
];

const measurementFields = {
  top: [
    { key: "bust", label: "Bust / chest", min: 50, max: 180 },
    { key: "shoulder", label: "Shoulder width", min: 25, max: 70 },
  ],
  skirt: [
    { key: "waist", label: "Waist", min: 40, max: 180 },
    { key: "hip", label: "Hip", min: 50, max: 200 },
  ],
  trousers: [
    { key: "waist", label: "Waist", min: 40, max: 180 },
    { key: "hip", label: "Hip", min: 50, max: 200 },
  ],
  dress: [
    { key: "bust", label: "Bust / chest", min: 50, max: 180 },
    { key: "waist", label: "Waist", min: 40, max: 180 },
    { key: "hip", label: "Hip", min: 50, max: 200 },
  ],
};

const defaultLengths = { top: "60", skirt: "70", trousers: "102", dress: "105" };
const garmentNames = {
  top: "Top / blouse",
  skirt: "A-line skirt",
  trousers: "Trousers",
  dress: "Simple dress",
};

function createPatternPiece(label, quantity, baseWidthCm, baseHeightCm, shape, seamAllowanceCm) {
  const allowance = seamAllowanceCm * 10;
  const baseWidth = baseWidthCm * 10;
  const baseHeight = baseHeightCm * 10;
  const width = baseWidth + allowance * 2;
  const height = baseHeight + allowance * 2;

  return {
    label,
    quantity,
    width,
    height,
    cutPoints: shape.map(([x, y]) => `${(x * width).toFixed(1)},${(y * height).toFixed(1)}`).join(" "),
    stitchPoints: shape
      .map(([x, y]) => `${(allowance + x * baseWidth).toFixed(1)},${(allowance + y * baseHeight).toFixed(1)}`)
      .join(" "),
  };
}

function createPattern(garment, values, lengthCm, seamAllowanceCm, size, fabric) {
  const readMeasurement = (key, label, min, max) => {
    const value = Number(values[key]);
    if (!Number.isFinite(value) || value < min || value > max) {
      throw new Error(`Enter a ${label.toLowerCase()} between ${min} and ${max} cm.`);
    }
    return value;
  };

  const allowance = Number(seamAllowanceCm);
  if (!Number.isFinite(allowance) || allowance < 0 || allowance > 5) {
    throw new Error("Seam allowance must be between 0 and 5 cm.");
  }

  const lengthMin = garment === "trousers" ? 60 : 30;
  const length = Number(lengthCm);
  if (!Number.isFinite(length) || length < lengthMin || length > 180) {
    throw new Error(`Enter a garment length between ${lengthMin} and 180 cm.`);
  }

  const commonShape = [
    [0.18, 0],
    [0.82, 0],
    [1, 0.14],
    [0.9, 1],
    [0.1, 1],
    [0, 0.14],
  ];
  let pieces;

  if (garment === "top") {
    const bust = readMeasurement("bust", "bust / chest", 50, 180);
    const shoulder = readMeasurement("shoulder", "shoulder width", 25, 70);
    const panelWidth = bust / 4 + 3;
    const shoulderRatio = Math.max(0.58, Math.min(0.9, (shoulder / 2 + 1) / panelWidth));
    const topShape = [
      [0.5 - shoulderRatio / 2, 0],
      [0.5 + shoulderRatio / 2, 0],
      [1, 0.14],
      [0.9, 1],
      [0.1, 1],
      [0, 0.14],
    ];
    pieces = [
      createPatternPiece("Front bodice", "Cut 1 on fold", panelWidth, length, topShape, allowance),
      createPatternPiece("Back bodice", "Cut 1 on fold", panelWidth, length, topShape, allowance),
    ];
  } else if (garment === "skirt") {
    const waist = readMeasurement("waist", "waist", 40, 180);
    const hip = readMeasurement("hip", "hip", 50, 200);
    const panelWidth = hip / 4 + 4;
    const waistRatio = Math.min(0.82, (waist / 4 + 2) / panelWidth);
    const skirtShape = [
      [0.5 - waistRatio / 2, 0],
      [0.5 + waistRatio / 2, 0],
      [1, 0.12],
      [0.9, 1],
      [0.1, 1],
      [0, 0.12],
    ];
    pieces = [
      createPatternPiece("Front skirt", "Cut 1 on fold", panelWidth, length, skirtShape, allowance),
      createPatternPiece("Back skirt", "Cut 1 on fold", panelWidth, length, skirtShape, allowance),
      createPatternPiece("Waistband", "Cut 1", waist / 2 + 4, 8, [[0, 0], [1, 0], [1, 1], [0, 1]], allowance),
    ];
  } else if (garment === "trousers") {
    const hip = readMeasurement("hip", "hip", 50, 200);
    const waist = readMeasurement("waist", "waist", 40, 180);
    const legWidth = hip / 4 + 7;
    const waistRatio = Math.max(0.5, Math.min(0.88, (waist / 4 + 2) / legWidth));
    const frontLeg = [
      [0.5 - waistRatio / 2, 0],
      [0.5 + waistRatio / 2, 0],
      [0.91, 0.15],
      [1, 0.3],
      [0.76, 0.4],
      [0.58, 0.52],
      [0.56, 1],
      [0.16, 1],
      [0.18, 0.52],
      [0, 0.33],
      [0.08, 0.2],
    ];
    const backLeg = [
      [0.5 - waistRatio / 2, 0],
      [0.5 + waistRatio / 2, 0],
      [0.91, 0.15],
      [1, 0.32],
      [0.8, 0.43],
      [0.6, 0.55],
      [0.57, 1],
      [0.15, 1],
      [0.18, 0.54],
      [0, 0.35],
      [0.07, 0.2],
    ];
    pieces = [
      createPatternPiece("Front leg", "Cut 2 mirrored", legWidth, length, frontLeg, allowance),
      createPatternPiece("Back leg", "Cut 2 mirrored", legWidth, length, backLeg, allowance),
    ];
  } else {
    const bust = readMeasurement("bust", "bust / chest", 50, 180);
    const waist = readMeasurement("waist", "waist", 40, 180);
    const hip = readMeasurement("hip", "hip", 50, 200);
    const panelWidth = Math.max(bust, waist, hip) / 4 + 4;
    const bustRatio = Math.max(0.5, Math.min(0.9, (bust / 4 + 2) / panelWidth));
    const waistRatio = Math.min(0.94, (waist / 4 + 3) / panelWidth);
    const dressShape = [
      [0.5 - bustRatio / 2, 0],
      [0.5 + bustRatio / 2, 0],
      [1, 0.14],
      [0.5 + waistRatio / 2, 0.38],
      [1, 0.55],
      [0.94, 1],
      [0.06, 1],
      [0, 0.55],
      [0.5 - waistRatio / 2, 0.38],
      [0, 0.14],
    ];
    pieces = [
      createPatternPiece("Front dress", "Cut 1 on fold", panelWidth, length, dressShape, allowance),
      createPatternPiece("Back dress", "Cut 1 on fold", panelWidth, length, commonShape, allowance),
    ];
  }

  const columns = 2;
  const cellWidth = Math.max(...pieces.map((piece) => piece.width));
  const rowHeights = [];
  pieces.forEach((piece, index) => {
    const row = Math.floor(index / columns);
    rowHeights[row] = Math.max(rowHeights[row] || 0, piece.height);
  });

  const margin = 44;
  const columnGap = 60;
  const rowGap = 68;
  let rowTop = margin + 30;
  const layoutPieces = pieces.map((piece, index) => {
    const row = Math.floor(index / columns);
    const column = index % columns;
    const y = margin + 30 + rowHeights.slice(0, row).reduce((sum, height) => sum + height + rowGap, 0);
    rowTop = Math.max(rowTop, y + piece.height);
    return {
      ...piece,
      x: margin + column * (cellWidth + columnGap) + (cellWidth - piece.width) / 2,
      y,
    };
  });

  return {
    title: garmentNames[garment],
    garment,
    size,
    fabric,
    allowance,
    pieces: layoutPieces,
    width: margin * 2 + cellWidth * columns + columnGap,
    height: rowTop + margin,
  };
}

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("The selected wardrobe photo could not be prepared."));
      }
    };
    reader.onerror = () => reject(new Error("The selected wardrobe photo could not be prepared."));
    reader.readAsDataURL(blob);
  });
}

export default function TailoringTool({ measurements }) {
  const [garment, setGarment] = useState("top");
  const [size, setSize] = useState("M");
  const [fabric, setFabric] = useState("Cotton");
  const [savedWardrobeItems, setSavedWardrobeItems] = useState([]);
  const [selectedWardrobeItemId, setSelectedWardrobeItemId] = useState("");
  const [wardrobePickerOpen, setWardrobePickerOpen] = useState(false);
  const [wardrobeLoading, setWardrobeLoading] = useState(true);
  const [wardrobeError, setWardrobeError] = useState("");
  const [generating, setGenerating] = useState(false);
  const [values, setValues] = useState({
    bust: measurements.bust || "88",
    waist: measurements.waist || "72",
    hip: measurements.hip || "94",
    shoulder: measurements.shoulder || "39",
  });
  const [length, setLength] = useState(defaultLengths.top);
  const [seamAllowance, setSeamAllowance] = useState("1.5");
  const [pattern, setPattern] = useState(null);
  const [error, setError] = useState("");
  const svgRef = useRef(null);
  const fields = measurementFields[garment];
  const selectedWardrobeItem = savedWardrobeItems.find((item) => item.id === selectedWardrobeItemId);

  useEffect(() => {
    let active = true;

    async function loadSavedWardrobe() {
      try {
        const response = await fetch("/api/wardrobe", { cache: "no-store" });
        const result = await response.json();
        if (!response.ok) {
          throw new Error(result.error || "Unable to load saved dresses.");
        }

        if (active) {
          setSavedWardrobeItems(result.items);
          setWardrobeError("");
        }
      } catch (loadError) {
        if (active) {
          setWardrobeError(loadError.message || "Unable to load saved dresses.");
        }
      } finally {
        if (active) setWardrobeLoading(false);
      }
    }

    loadSavedWardrobe();
    return () => {
      active = false;
    };
  }, []);

  function updateValue(key, value) {
    setValues((current) => ({ ...current, [key]: value }));
    setPattern(null);
    setError("");
  }

  function selectGarment(nextGarment) {
    setGarment(nextGarment);
    setLength(defaultLengths[nextGarment]);
    setPattern(null);
    setError("");
  }

  function selectWardrobeItem(itemId) {
    setSelectedWardrobeItemId(itemId);
    setWardrobePickerOpen(false);
    setPattern(null);
    setError("");
  }

  async function handleGenerate(event) {
    event.preventDefault();
    setGenerating(true);
    try {
      const nextPattern = createPattern(garment, values, length, seamAllowance, size, fabric);
      if (selectedWardrobeItem) {
        const response = await fetch(selectedWardrobeItem.imageUrl, { cache: "no-store" });
        if (!response.ok) {
          throw new Error("Unable to load the selected wardrobe photo for the cutout.");
        }
        nextPattern.reference = {
          imageDataUrl: await blobToDataUrl(await response.blob()),
          name: selectedWardrobeItem.name || "Saved wardrobe item",
          category: wardrobeCategoryNames[selectedWardrobeItem.category] || "Other",
        };
      }
      setPattern(nextPattern);
      setError("");
    } catch (generationError) {
      setPattern(null);
      setError(generationError.message);
    } finally {
      setGenerating(false);
    }
  }

  function downloadPattern() {
    const svg = svgRef.current;
    if (!svg || !pattern) {
      throw new Error("The generated pattern preview is not available.");
    }
    const source = new XMLSerializer().serializeToString(svg);
    const blob = new Blob([source], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `stylefit-${pattern.garment}-pattern.svg`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <div className="page-content secondary-page tailoring-page">
      <div className="page-heading">
        <div>
          <div className="eyebrow"><Scissors size={14} /> PERSONAL TAILORING</div>
          <h1>Made to <em>measure.</em></h1>
          <p>Generate a measurement-based cutout guide with an optional saved photo reference for your tailor.</p>
        </div>
      </div>

      <div className="tailoring-layout">
        <section className="tailoring-card tailoring-builder" aria-labelledby="tailoring-builder-title">
          <div className="tailoring-card-heading">
            <span className="tailoring-step">01</span>
            <div>
              <h2 id="tailoring-builder-title">Set up your pattern</h2>
              <p>Choose a garment and add the measurements you want to use.</p>
            </div>
          </div>

          <form onSubmit={handleGenerate}>
            <fieldset className="tailoring-garments">
              <legend>Garment type</legend>
              <div className="tailoring-garment-grid">
                {garmentOptions.map((option) => {
                  const Icon = option.icon;
                  return (
                    <button
                      key={option.id}
                      className={`tailoring-garment-option ${garment === option.id ? "selected" : ""}`}
                      type="button"
                      aria-pressed={garment === option.id}
                      onClick={() => selectGarment(option.id)}
                    >
                      <Icon size={18} />
                      <span>
                        <strong>{option.label}</strong>
                        <small>{option.detail}</small>
                      </span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <div className="tailoring-wardrobe">
              <button
                className="tailoring-wardrobe-toggle"
                type="button"
                aria-expanded={wardrobePickerOpen}
                aria-controls="tailoring-wardrobe-photos"
                onClick={() => setWardrobePickerOpen((open) => !open)}
              >
                <Shirt size={16} />
                {wardrobePickerOpen ? "Hide wardrobe" : "My Wardrobe"}
                <span>{wardrobeLoading ? "Loading..." : `${savedWardrobeItems.length} photos`}</span>
              </button>

              {selectedWardrobeItem && (
                <div className="tailoring-wardrobe-selection">
                  <Image
                    src={selectedWardrobeItem.imageUrl}
                    alt=""
                    width={56}
                    height={56}
                    unoptimized
                  />
                  <span>{selectedWardrobeItem.name || wardrobeCategoryNames[selectedWardrobeItem.category] || "Wardrobe photo"}</span>
                  <button type="button" onClick={() => selectWardrobeItem("")}>
                    Remove
                  </button>
                </div>
              )}

              {wardrobePickerOpen && (
                <div className="tailoring-wardrobe-panel" id="tailoring-wardrobe-photos">
                  {wardrobeLoading ? (
                    <p className="tailoring-helper" role="status">Loading your wardrobe...</p>
                  ) : savedWardrobeItems.length > 0 ? (
                    <div className="tailoring-wardrobe-grid" aria-label="Photos saved in your wardrobe">
                      {savedWardrobeItems.map((item) => (
                        <button
                          className={`tailoring-wardrobe-photo ${selectedWardrobeItemId === item.id ? "selected" : ""}`}
                          key={item.id}
                          type="button"
                          aria-pressed={selectedWardrobeItemId === item.id}
                          onClick={() => selectWardrobeItem(item.id)}
                        >
                          <Image
                            src={item.imageUrl}
                            alt={item.name || wardrobeCategoryNames[item.category] || "Wardrobe photo"}
                            width={120}
                            height={120}
                            loading="lazy"
                            unoptimized
                          />
                          <span>{item.name || wardrobeCategoryNames[item.category] || "Wardrobe photo"}</span>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p className="tailoring-helper" role="status">
                      No saved photos found. Add a photo to My Wardrobe to select it here.
                    </p>
                  )}
                </div>
              )}
            </div>
            {wardrobeError && <p className="tailoring-error" role="alert">{wardrobeError}</p>}

            <div className="tailoring-measurements">
              <div className="tailoring-section-label">
                <strong>Your measurements</strong>
                <span>Centimetres</span>
              </div>
              <div className="tailoring-field-grid">
                {fields.map((field) => (
                  <label key={field.key} htmlFor={`tailoring-${field.key}`}>
                    {field.label}
                    <span className="tailoring-input-unit">
                      <input
                        id={`tailoring-${field.key}`}
                        type="number"
                        min={field.min}
                        max={field.max}
                        step="0.5"
                        value={values[field.key]}
                        onChange={(event) => updateValue(field.key, event.target.value)}
                        required
                      />
                      <span>cm</span>
                    </span>
                  </label>
                ))}
                <label htmlFor="tailoring-length">
                  {garment === "trousers" ? "Outseam length" : "Garment length"}
                  <span className="tailoring-input-unit">
                    <input
                      id="tailoring-length"
                      type="number"
                      min={garment === "trousers" ? 60 : 30}
                      max="180"
                      step="0.5"
                      value={length}
                      onChange={(event) => {
                        setLength(event.target.value);
                        setPattern(null);
                        setError("");
                      }}
                      required
                    />
                    <span>cm</span>
                  </span>
                </label>
                <label htmlFor="tailoring-seam">
                  Seam allowance
                  <span className="tailoring-input-unit">
                    <input
                      id="tailoring-seam"
                      type="number"
                      min="0"
                      max="5"
                      step="0.5"
                      value={seamAllowance}
                      onChange={(event) => {
                        setSeamAllowance(event.target.value);
                        setPattern(null);
                        setError("");
                      }}
                      required
                    />
                    <span>cm</span>
                  </span>
                </label>
                <label className="fit-select" htmlFor="tailoring-size">
                  Clothing size
                  <select
                    id="tailoring-size"
                    value={size}
                    onChange={(event) => {
                      setSize(event.target.value);
                      setPattern(null);
                      setError("");
                    }}
                  >
                    {clothingSizes.map((option) => (
                      <option key={option} value={option}>{option}</option>
                    ))}
                  </select>
                </label>
                <label className="fit-select" htmlFor="tailoring-fabric">
                  Fabric
                  <select
                    id="tailoring-fabric"
                    value={fabric}
                    onChange={(event) => {
                      setFabric(event.target.value);
                      setPattern(null);
                      setError("");
                    }}
                  >
                    {fabricTypes.map((option) => (
                      <option key={option} value={option}>{option}</option>
                    ))}
                  </select>
                </label>
              </div>
            </div>

            {error && <p className="tailoring-error" role="alert">{error}</p>}
            <button className="tailoring-generate" type="submit" disabled={generating}>
              <Scissors size={17} />
              {generating ? "Preparing cutout..." : "Generate cutout"}
            </button>
          </form>

          <p className="tailoring-helper">
            <Info size={14} />
            Starter drafting guide only. Have your tailor verify fit and construction before cutting fabric.
          </p>
        </section>

        <section className="tailoring-card tailoring-preview" aria-labelledby="tailoring-preview-title">
          <div className="tailoring-card-heading">
            <span className="tailoring-step">02</span>
            <div>
              <h2 id="tailoring-preview-title">Cutout preview</h2>
              <p>Review the pieces and download the pattern as a true-size SVG.</p>
            </div>
          </div>

          {selectedWardrobeItem && (
            <>
              <div className="tailoring-preview-summary">
                <div>
                  <span>WARDROBE REFERENCE</span>
                  <strong>{selectedWardrobeItem.name || "Saved wardrobe item"}</strong>
                </div>
              </div>
              <div className="tailoring-svg-frame">
                <Image
                  className="tailoring-svg"
                  src={selectedWardrobeItem.imageUrl}
                  alt={selectedWardrobeItem.name || "Selected saved wardrobe item"}
                  width={560}
                  height={560}
                  unoptimized
                />
              </div>
            </>
          )}

          {pattern ? (
            <>
              <div className="tailoring-preview-summary">
                <div>
                  <span>PATTERN READY</span>
                  <strong>{pattern.title}</strong>
                </div>
                <button className="tailoring-download" type="button" onClick={downloadPattern}>
                  <Download size={16} />
                  Download SVG
                </button>
              </div>
              <div className="tailoring-svg-frame">
                <svg
                  ref={svgRef}
                  xmlns="http://www.w3.org/2000/svg"
                  width={`${pattern.width + (pattern.reference ? 280 : 0)}mm`}
                  height={`${pattern.height}mm`}
                  viewBox={`0 0 ${pattern.width + (pattern.reference ? 280 : 0)} ${pattern.height}`}
                  role="img"
                  aria-labelledby="tailoring-svg-title"
                  className="tailoring-svg"
                >
                  <title id="tailoring-svg-title">
                    {pattern.title} cutout pattern, size {pattern.size}, {pattern.fabric}
                    {pattern.reference ? `, with ${pattern.reference.name} photo reference` : ""}
                  </title>
                  <defs>
                    <pattern id="tailoring-grid" width="50" height="50" patternUnits="userSpaceOnUse">
                      <path d="M 50 0 L 0 0 0 50" fill="none" stroke="#e9e9e1" strokeWidth="1" />
                    </pattern>
                  </defs>
                  <rect width="100%" height="100%" fill="#fbfbf8" />
                  <rect width="100%" height="100%" fill="url(#tailoring-grid)" />
                  <text x="24" y="24" fill="#74796d" fontSize="12" fontFamily="Arial, sans-serif" letterSpacing="2">
                    STYLEFIT · CUT LINE AND STITCH LINE · MILLIMETRES
                  </text>
                  <text x="24" y="44" fill="#74796d" fontSize="10" fontFamily="Arial, sans-serif">
                    SIZE {pattern.size} · FABRIC {pattern.fabric.toUpperCase()}
                  </text>
                  {pattern.reference && (
                    <g>
                      <line
                        x1={pattern.width + 20}
                        y1="24"
                        x2={pattern.width + 20}
                        y2={pattern.height - 24}
                        stroke="#d8d5cc"
                        strokeWidth="1"
                      />
                      <text
                        x={pattern.width + 40}
                        y="30"
                        fill="#354b3c"
                        fontSize="12"
                        fontWeight="700"
                        fontFamily="Arial, sans-serif"
                        letterSpacing="1"
                      >
                        SAVED PHOTO REFERENCE
                      </text>
                      <image
                        href={pattern.reference.imageDataUrl}
                        x={pattern.width + 40}
                        y="48"
                        width="220"
                        height="270"
                        preserveAspectRatio="xMidYMid meet"
                      />
                      <text
                        x={pattern.width + 40}
                        y="342"
                        fill="#465345"
                        fontSize="11"
                        fontFamily="Arial, sans-serif"
                      >
                        {pattern.reference.name}
                      </text>
                      <text
                        x={pattern.width + 40}
                        y="360"
                        fill="#74796d"
                        fontSize="10"
                        fontFamily="Arial, sans-serif"
                      >
                        Category: {pattern.reference.category}
                      </text>
                    </g>
                  )}
                  {pattern.pieces.map((piece, index) => (
                    <g key={`${piece.label}-${index}`} transform={`translate(${piece.x} ${piece.y})`}>
                      <text
                        x={piece.width / 2}
                        y="-10"
                        textAnchor="middle"
                        fill="#354b3c"
                        fontSize="16"
                        fontWeight="700"
                        fontFamily="Arial, sans-serif"
                      >
                        {piece.label}
                      </text>
                      <polygon points={piece.cutPoints} fill="#f4eee3" stroke="#354b3c" strokeWidth="2" />
                      <polygon
                        points={piece.stitchPoints}
                        fill="none"
                        stroke="#9b825d"
                        strokeWidth="1.5"
                        strokeDasharray="7 5"
                      />
                      <line
                        x1={piece.width / 2}
                        y1="24"
                        x2={piece.width / 2}
                        y2={piece.height - 24}
                        stroke="#697a63"
                        strokeWidth="1.5"
                        strokeDasharray="9 5"
                      />
                      <text
                        x={piece.width / 2}
                        y={piece.height / 2}
                        textAnchor="middle"
                        fill="#465345"
                        fontSize="14"
                        fontFamily="Arial, sans-serif"
                      >
                        {piece.quantity}
                      </text>
                    </g>
                  ))}
                </svg>
              </div>
              <div className="tailoring-output-details">
                <span>{pattern.pieces.length} pattern pieces</span>
                <span>Size {pattern.size}</span>
                <span>{pattern.fabric}</span>
                <span>{pattern.allowance.toFixed(1)} cm seam allowance included</span>
                <span>SVG set to 1:1 scale in millimetres</span>
              </div>
            </>
          ) : (
            <div className="tailoring-empty">
              <span className="tailoring-empty-icon"><Scissors size={24} /></span>
              <h3>Your pattern will appear here</h3>
              <p>Choose a garment, confirm the measurements, and generate a cutout to download.</p>
            </div>
          )}

          <p className="tailoring-disclaimer">
            These are simplified starter templates, not a professionally graded sewing pattern. Confirm the shape, fit, and fabric requirements with your tailor.
          </p>
        </section>
      </div>
    </div>
  );
}
