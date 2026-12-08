"use client";

import { Heart, Search, ArrowRight, Palette } from 'lucide-react';
import { GarmentArt } from './GarmentIllustration';

function DiscoverPage({
  search,
  setSearch,
  category,
  categories,
  setCategory,
  visibleGarments,
  liked,
  setLiked,
  setSelected,
  setActiveTab,
  setNotice,
}) {
  return (
    <div className="page-content secondary-page">
      <div className="page-heading">
        <div>
          <div className="eyebrow">
            <Palette size={14} /> YOUR STYLE, DISCOVERED
          </div>
          <h1>
            Find your <em>next favourite.</em>
          </h1>
          <p>Explore a curated collection and choose a piece to try on.</p>
        </div>
      </div>

      <div className="discover-toolbar">
        <div className="search-box">
          <Search size={16} />
          <input
            placeholder="Search styles..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="category-tabs">
          {categories.map((c) => (
            <button key={c} className={category === c ? 'active' : ''} onClick={() => setCategory(c)}>
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="discover-grid">
        {visibleGarments.map((g) => (
          <div className="discover-card" key={g.id}>
            <div className="discover-art">
              <GarmentArt item={g} large />
              <button
                className={`heart discover-heart ${liked.includes(g.id) ? 'liked' : ''}`}
                onClick={() =>
                  setLiked((v) => (v.includes(g.id) ? v.filter((x) => x !== g.id) : [...v, g.id]))
                }
              >
                <Heart size={17} fill={liked.includes(g.id) ? 'currentColor' : 'none'} />
              </button>
            </div>

            <div className="discover-info">
              <span>{g.brand}</span>
              <h3>{g.name}</h3>
              <div>
                <button
                  className="btn-primary"
                  onClick={() => {
                    setSelected(g);
                    setActiveTab('tryon');
                    setNotice('Piece selected. Add your photo to start a try-on.');
                  }}
                >
                  Try this on <ArrowRight size={14} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default DiscoverPage;
