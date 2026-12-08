"use client";

import { Check, Ruler, Info } from 'lucide-react';

const sizeChart = [
  { size: 'XS', bust: 81, shoulder: 37, waist: 64, hip: 89 },
  { size: 'S', bust: 87, shoulder: 39, waist: 70, hip: 95 },
  { size: 'M', bust: 93, shoulder: 41, waist: 76, hip: 101 },
  { size: 'L', bust: 101, shoulder: 44, waist: 84, hip: 109 },
  { size: 'XL', bust: 109, shoulder: 47, waist: 92, hip: 117 },
  { size: 'XXL', bust: 117, shoulder: 50, waist: 100, hip: 125 },
];

const guidanceCategories = [
  { key: 'tops', label: 'Tops / shirts', measurements: ['bust', 'shoulder'] },
  { key: 'bottoms', label: 'Trousers / jeans', measurements: ['waist', 'hip'] },
  { key: 'dresses', label: 'Dresses', measurements: ['bust', 'waist', 'hip'] },
];

export function calculateSizeGuidance(measurements, sizes) {
  const apparelGuidance = guidanceCategories.map(({ key, label, measurements: keys }) => {
    const enteredMeasurements = keys
      .map((measurement) => ({
        key: measurement,
        value: Number(measurements?.[measurement]),
      }))
      .filter(({ key: measurement, value }) =>
        measurements?.[measurement] !== '' && Number.isFinite(value) && value > 0,
      );

    if (enteredMeasurements.length === 0) {
      return {
        key,
        label,
        suggestion: 'Add measurements',
        detail: `Enter ${keys.join(' and ')} for an estimate.`,
        usualSize: sizes?.[key] || 'Not set',
      };
    }

    const sizeIndexes = enteredMeasurements.map(({ key: measurement, value }) =>
      sizeChart.findIndex((range) => value <= range[measurement]),
    );
    const suggestion = sizeIndexes.some((index) => index === -1)
      ? 'XXL+'
      : sizeChart[Math.max(...sizeIndexes)].size;
    const measuredLabels = enteredMeasurements.map(({ key: measurement }) => ({
      bust: 'bust',
      shoulder: 'shoulder',
      waist: 'waist',
      hip: 'hip',
    }[measurement]));

    return {
      key,
      label,
      suggestion,
      detail: `Based on ${measuredLabels.join(' and ')}.`,
      usualSize: sizes?.[key] || 'Not set',
    };
  });

  return [
    ...apparelGuidance,
    {
      key: 'shoes',
      label: 'Shoes (UK)',
      suggestion: sizes?.shoes || 'Choose a size',
      detail: 'Based on your usual shoe size.',
      usualSize: '',
    },
  ];
}

const measurementRows = [
  ['height', 'Height'],
  ['bust', 'Bust / chest'],
  ['waist', 'Waist'],
  ['hip', 'Hip'],
  ['shoulder', 'Shoulder width'],
];

export function SizeGuidance({ measurements, sizes }) {
  const sizeGuidance = calculateSizeGuidance(measurements, sizes);

  return (
    <section className="panel size-panel">
      <div className="size-icon">
        <Ruler size={23} />
      </div>
      <h2>Size guidance</h2>
      <p>Estimated from your body measurements. Compare with your usual sizes; brand sizing can vary.</p>

      <div className="size-guidance-table-wrap">
        <table className="size-guidance-table">
          <thead>
            <tr>
              <th scope="col">Category</th>
              <th scope="col">Sizing basis</th>
              <th scope="col">Suggested</th>
              <th scope="col">Usual</th>
            </tr>
          </thead>
          <tbody>
            {sizeGuidance.map((item) => (
              <tr key={item.key}>
                <th scope="row">{item.label}</th>
                <td>{item.detail}</td>
                <td>{item.suggestion}</td>
                <td>{item.usualSize || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h3 className="size-measurements-title">Your measurements</h3>
      <div className="body-measurement-table-wrap">
        <table className="body-measurement-table">
          <thead>
            <tr>
              <th scope="col">Body measurement</th>
              <th scope="col">Your input</th>
            </tr>
          </thead>
          <tbody>
            {measurementRows.map(([key, label]) => (
              <tr key={key}>
                <th scope="row">{label}</th>
                <td>{measurements?.[key] ? `${measurements[key]} cm` : 'Not entered'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="size-warning">
        <Info size={15} /> Use accurate measurements to make more confident sizing decisions.
      </div>
    </section>
  );
}

function ProfilePage({
  sizes,
  setSize,
  fitPreference,
  setFitPreference,
  measurements,
  setMeasure,
  setMeasurements,
  setSizes,
  setNotice,
}) {
  return (
    <div className="page-content secondary-page">
      <div className="page-heading">
        <div>
          <div className="eyebrow">
            <Ruler size={14} /> YOUR FIT PROFILE
          </div>
          <h1>
            Fit that feels <em>like you.</em>
          </h1>
          <p>
            Keep your measurements and clothing sizes together for a more personal fit profile.
          </p>
        </div>
      </div>

      <div className="profile-layout">
        <section className="panel profile-panel">
          <div className="panel-heading">
            <div className="toggle-icon">
              <Ruler size={18} />
            </div>
            <div>
              <h2>Body measurements</h2>
              <p>Use centimetres. Measure over light clothing for consistency.</p>
            </div>
          </div>

          <div className="profile-size-fields">
            <h3>Usual clothing sizes</h3>
            <p>Choose your current size in each category. Brand sizing can vary.</p>

            <div className="size-input-grid">
              {[
                ['tops', 'Tops / shirts', ['XS', 'S', 'M', 'L', 'XL', 'XXL']],
                ['bottoms', 'Trousers / jeans', ['XS', 'S', 'M', 'L', 'XL', 'XXL']],
                ['dresses', 'Dresses', ['XS', 'S', 'M', 'L', 'XL', 'XXL']],
                ['shoes', 'Shoes (UK)', ['UK 3', 'UK 4', 'UK 5', 'UK 6', 'UK 7', 'UK 8', 'UK 9', 'UK 10']],
              ].map(([k, label, opts]) => (
                <label key={k}>
                  {label}
                  <select value={sizes[k]} onChange={(e) => setSize(k, e.target.value)}>
                    {opts.map((opt) => (
                      <option key={opt}>{opt}</option>
                    ))}
                  </select>
                </label>
              ))}
            </div>

            <label className="fit-select">
              Preferred fit
              <select value={fitPreference} onChange={(e) => setFitPreference(e.target.value)}>
                <option>Slim</option>
                <option>Regular</option>
                <option>Relaxed</option>
                <option>Oversized</option>
              </select>
            </label>
          </div>

          <div className="profile-fields">
            {[
              ['height', 'Height', 'cm'],
              ['bust', 'Bust / chest', 'cm'],
              ['waist', 'Waist', 'cm'],
              ['hip', 'Hip', 'cm'],
              ['shoulder', 'Shoulder width', 'cm'],
            ].map(([k, l, u]) => (
              <label key={k}>
                {l}
                <div className="input-unit">
                  <input
                    type="number"
                    value={measurements[k]}
                    onChange={(e) => setMeasure(k, e.target.value)}
                  />
                  <span>{u}</span>
                </div>
              </label>
            ))}
          </div>

          <div className="profile-actions">
            <button
              className="btn-secondary"
              onClick={() => {
                setMeasurements({ height: '', bust: '', waist: '', hip: '', shoulder: '' });
                setSizes({ tops: 'M', bottoms: 'M', dresses: 'M', shoes: 'UK 6' });
                setFitPreference('Regular');
              }}
            >
              Clear all
            </button>
            <button
              className="btn-primary"
              onClick={() =>
                setNotice(
                  'Your fit profile has been updated.'
                )
              }
            >
              Save profile <Check size={15} />
            </button>
          </div>
        </section>

        <SizeGuidance measurements={measurements} sizes={sizes} />
      </div>
    </div>
  );
}

export default ProfilePage;
