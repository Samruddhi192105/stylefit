"use client";

import { Check, Ruler, Info } from 'lucide-react';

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

        <section className="panel size-panel">
          <div className="size-icon">
            <Ruler size={23} />
          </div>
          <h2>Size guidance</h2>
          <p>
            Compare your measurements with the size chart to find a more confident fit.
          </p>

          <div className="size-demo">
            <span>SIZE SUGGESTION</span>
            <strong>M</strong>
            <small>Keep your measurements up to date for more relevant fit guidance.</small>
          </div>

          <div className="size-warning">
            <Info size={15} /> Use accurate measurements to make more confident sizing decisions.
          </div>
        </section>
      </div>
    </div>
  );
}

export default ProfilePage;
