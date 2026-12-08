"use client";

import {
  Shirt,
  Sparkles,
  Camera,
  Upload,
  UserRound,
  Heart,
  Search,
  SlidersHorizontal,
  ChevronDown,
  ChevronRight,
  Check,
  Plus,
  Ruler,
  Clock3,
  WandSparkles,
  X,
  Image as ImageIcon,
  ArrowRight,
  RefreshCw,
  Info,
  ScanFace,
  Trash2,
} from 'lucide-react';
import { GarmentArt } from './GarmentIllustration';

function TryOnPage({
  mode,
  setMode,
  startCamera,
  cameraOpen,
  videoRef,
  capture,
  stopCamera,
  personImage,
  fileRef,
  imageFromFile,
  setPersonImage,
  setGenerated,
  setNotice,
  showMeasurements,
  setShowMeasurements,
  measureMode,
  setMeasureMode,
  sizes,
  setSize,
  fitPreference,
  setFitPreference,
  measurements,
  setMeasure,
  garmentRef,
  garmentImage,
  setGarmentImage,
  search,
  setSearch,
  setCategory,
  category,
  categories,
  visibleGarments,
  selected,
  setSelected,
  liked,
  setLiked,
  generate,
  loading,
  generated,
}) {
  return (
    <div className="page-content">
      <div className="page-heading">
        <div>
          <div className="eyebrow">
            <Sparkles size={14} /> YOUR PERSONAL FITTING ROOM
          </div>
          <h1>
            See it on <em>you.</em>
          </h1>
          <p>
            Try a new look before you commit. Upload your photo, choose a piece, and let your
            style take shape.
          </p>
        </div>
        <div className="heading-chip">
          <span className="live-dot" /> AI STUDIO <span className="chip-divider" /> v1.0
        </div>
      </div>

      <div className="studio-grid">
        {/* ---------- Step 01: Person photo ---------- */}
        <section className="panel person-panel">
          <div className="panel-heading">
            <div className="step-number">01</div>
            <div>
              <h2>Your photo</h2>
              <p>Use a clear, front-facing photo for best results.</p>
            </div>
            <button
              className="more-button"
              onClick={() =>
                setNotice(
                  'Photo tip: use good lighting, keep your full upper body visible, and avoid oversized clothing.'
                )
              }
            >
              Photo tips <Info size={14} />
            </button>
          </div>

          <div className="photo-tabs">
            <button className={mode === 'upload' ? 'selected' : ''} onClick={() => setMode('upload')}>
              <Upload size={15} /> Upload photo
            </button>
            <button
              className={mode === 'camera' ? 'selected' : ''}
              onClick={() => {
                setMode('camera');
                startCamera();
              }}
            >
              <Camera size={15} /> Capture live
            </button>
          </div>

          <div className={`person-dropzone ${personImage ? 'has-image' : ''}`}>
            {cameraOpen ? (
              <div className="camera-view">
                <video ref={videoRef} autoPlay playsInline muted />
                <div className="camera-controls">
                  <button className="btn-primary" onClick={capture}>
                    <Camera size={16} /> Capture photo
                  </button>
                  <button className="btn-secondary" onClick={stopCamera}>
                    Cancel
                  </button>
                </div>
              </div>
            ) : personImage ? (
              <>
                <img src={personImage} alt="Your uploaded person preview" className="person-preview" />
                <div className="image-overlay">
                  <span>
                    <Check size={14} /> Photo ready
                  </span>
                  <button onClick={() => fileRef.current?.click()}>
                    <RefreshCw size={14} /> Change photo
                  </button>
                </div>
              </>
            ) : (
              <div className="upload-prompt">
                <div className="upload-icon">
                  <ImageIcon size={25} />
                </div>
                <h3>Start with a photo of you</h3>
                <p>Drag a file here, or browse from your device</p>
                <button className="btn-primary" onClick={() => fileRef.current?.click()}>
                  <Upload size={16} /> Choose photo
                </button>
                <span className="file-hint">JPG, PNG or WEBP · Up to 10 MB</span>
                <div className="privacy-note">
                  <span className="lock-dot" /> Your photo is used only for this fitting session
                </div>
              </div>
            )}

            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              hidden
              onChange={(e) => imageFromFile(e.target.files?.[0], setPersonImage)}
            />
          </div>

          <div className="photo-footer">
            <span>
              <ScanFace size={15} /> Full-body or waist-up photos work best
            </span>
            <button
              onClick={() => {
                setPersonImage('');
                setGenerated(false);
              }}
            >
              Clear photo
            </button>
          </div>

          {/* ----- Inline measurements ----- */}
          <div className="measurement-inline">
            <button className="measurement-toggle" onClick={() => setShowMeasurements((v) => !v)}>
              <div className="toggle-icon">
                <Ruler size={17} />
              </div>
              <div>
                <strong>Fit preferences & measurements</strong>
                <span>Help us personalize your size suggestions</span>
              </div>
              <ChevronDown className={showMeasurements ? 'rotate' : ''} size={17} />
            </button>

            {showMeasurements && (
              <div className="measurement-content">
                <div className="segmented">
                  <button
                    className={measureMode === 'manual' ? 'active' : ''}
                    onClick={() => setMeasureMode('manual')}
                  >
                    Enter manually
                  </button>
                  <button
                    className={measureMode === 'estimate' ? 'active' : ''}
                    onClick={() => setMeasureMode('estimate')}
                  >
                    AI-assisted estimate
                  </button>
                </div>

                {measureMode === 'estimate' && (
                  <div className="estimate-note">
                    <Info size={15} /> Estimates from a single photo are approximate. Enter your
                    height and verify measurements before using size recommendations.
                  </div>
                )}

                <div className="size-input-block">
                  <h3>Usual clothing sizes</h3>
                  <p>Select your current sizes to help personalize fit suggestions.</p>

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

                <div className="measurement-fields">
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
                          min="0"
                          value={measurements[k]}
                          onChange={(e) => setMeasure(k, e.target.value)}
                        />
                        <span>{u}</span>
                      </div>
                    </label>
                  ))}
                </div>

                <div className="measurement-foot">
                  <span>
                    <Info size={13} /> Measurements are optional.
                  </span>
                  <button
                    onClick={() =>
                      setNotice(
                        'Your measurements have been updated.'
                      )
                    }
                  >
                    Save measurements
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* ---------- Step 02: Garment selection ---------- */}
        <section className="panel garment-panel">
          <div className="panel-heading">
            <div className="step-number">02</div>
            <div>
              <h2>Choose your look</h2>
              <p>Pick a piece from the collection or upload your own.</p>
            </div>
            <button className="upload-garment" onClick={() => garmentRef.current?.click()}>
              <Plus size={15} /> Upload garment
            </button>
            <input
              ref={garmentRef}
              type="file"
              accept="image/*"
              hidden
              onChange={(e) => imageFromFile(e.target.files?.[0], setGarmentImage)}
            />
          </div>

          {garmentImage && (
            <div className="custom-garment">
              <img src={garmentImage} alt="Custom garment" />
              <div>
                <strong>Custom garment</strong>
                <span>Ready for try-on</span>
              </div>
              <button onClick={() => setGarmentImage('')} aria-label="Remove garment">
                <Trash2 size={16} />
              </button>
            </div>
          )}

          <div className="search-row">
            <div className="search-box">
              <Search size={16} />
              <input
                placeholder="Search pieces, colours, styles..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              {search && (
                <button onClick={() => setSearch('')}>
                  <X size={14} />
                </button>
              )}
            </div>
            <button
              className="filter-button"
              onClick={() =>
                setNotice('Filters can be extended with category, price, brand and colour facets.')
              }
            >
              <SlidersHorizontal size={16} />
            </button>
          </div>

          <div className="category-tabs">
            {categories.map((c) => (
              <button key={c} className={category === c ? 'active' : ''} onClick={() => setCategory(c)}>
                {c}
              </button>
            ))}
          </div>

          <div className="garment-grid">
            {visibleGarments.map((g) => (
              <button
                key={g.id}
                className={`garment-card ${selected.id === g.id ? 'chosen' : ''}`}
                onClick={() => {
                  setSelected(g);
                  setGarmentImage('');
                  setGenerated(false);
                }}
              >
                <div className="garment-image">
                  <GarmentArt item={g} />
                  <span className="garment-tag">{g.tag}</span>
                  <span className="select-check">
                    {selected.id === g.id ? <Check size={14} /> : <Plus size={14} />}
                  </span>
                  <span
                    className={`heart ${liked.includes(g.id) ? 'liked' : ''}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      setLiked((v) => (v.includes(g.id) ? v.filter((x) => x !== g.id) : [...v, g.id]));
                    }}
                  >
                    <Heart size={15} fill={liked.includes(g.id) ? 'currentColor' : 'none'} />
                  </span>
                </div>

                <div className="garment-meta">
                  <span>{g.brand}</span>
                  <strong>{g.name}</strong>
                  <div>
                    <small>{g.tone}</small>
                  </div>
                </div>
              </button>
            ))}
          </div>

          {visibleGarments.length === 0 && (
            <div className="empty-state">No pieces match your search. Try another keyword.</div>
          )}

          <div className="selected-summary">
            <div className="selected-thumb">
              <GarmentArt item={selected} />
            </div>
            <div className="selected-text">
              <span>SELECTED PIECE</span>
              <strong>{selected.name}</strong>
              <small>
                {selected.brand} · {selected.tone}
              </small>
            </div>
            <button className="change-selected" onClick={() => setCategory('All pieces')}>
              Change
            </button>
          </div>

          <button className="generate-button" onClick={generate} disabled={loading}>
            {loading ? (
              <>
                <span className="spinner" /> Preparing preview...
              </>
            ) : (
              <>
                <Sparkles size={18} /> Generate virtual try-on <ArrowRight size={17} />
              </>
            )}
          </button>

          <div className="generation-foot">
            <span>
              <Clock3 size={13} /> Create a look tailored to your style
            </span>
            <span>
              <span className="green-dot" /> Ready to style
            </span>
          </div>
        </section>
      </div>

      {/* ---------- Result section ---------- */}
      <section className="result-section">
        <div className="result-heading">
          <div>
            <div className="eyebrow">THE MAGIC MOMENT</div>
            <h2>Your fitting room</h2>
          </div>
          <span className="result-label">{generated ? 'PREVIEW READY' : 'WAITING FOR YOUR PHOTO'}</span>
        </div>

        <div className={`result-stage ${generated ? 'result-ready' : ''}`}>
          {generated ? (
            <div className="result-content">
              {/* Before */}
              <div className="result-person">
                {personImage ? (
                  <img src={personImage} alt="Person preview" />
                ) : (
                  <div className="result-placeholder">
                    <UserRound size={56} />
                  </div>
                )}
                <div className="demo-watermark">YOUR PHOTO</div>
              </div>

              <div className="result-arrow">
                <Sparkles size={21} />
                <span>
                  STYLE
                  <br />
                  SHIFT
                </span>
                <ArrowRight size={20} />
              </div>

              {/* After */}
              <div className="result-person styled-result">
                {personImage ? (
                  <img src={personImage} alt="Preview with selected style" />
                ) : (
                  <div className="result-placeholder">
                    <UserRound size={56} />
                  </div>
                )}
                <div className="mock-garment">
                  <GarmentArt item={selected} large />
                </div>
                <div className="demo-watermark">STYLE PREVIEW</div>
              </div>

              <div className="result-caption">
                <strong>Your look</strong>
                <p>Explore how your selected piece complements your personal style.</p>
                <button
                  className="btn-secondary"
                  onClick={() => setGenerated(false)}
                >
                  Create another look <ArrowRight size={15} />
                </button>
              </div>
            </div>
          ) : (
            <div className="empty-result">
              <div className="result-orbit">
                <div className="orbit-icon">
                  <WandSparkles size={25} />
                </div>
                <div className="orbit-dot one" />
                <div className="orbit-dot two" />
                <div className="orbit-dot three" />
              </div>
              <h3>Your new look starts here</h3>
              <p>Upload a photo and choose a garment to see your try-on preview.</p>
              <div className="result-steps">
                <span>
                  <Upload size={14} /> Add your photo
                </span>
                <ChevronRight size={14} />
                <span>
                  <Shirt size={14} /> Pick a piece
                </span>
                <ChevronRight size={14} />
                <span>
                  <Sparkles size={14} /> Generate
                </span>
              </div>
            </div>
          )}
        </div>
      </section>

      <footer className="page-footer">
        <span>✦ Designed for a more confident way to shop.</span>
        <span>StyleFit AI · Your personal style studio</span>
      </footer>
    </div>
  );
}

export default TryOnPage;
