export function GarmentArt({ item, large = false }) {
  const common = {
    width: '100%',
    height: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  };

  return (
    <div
      className={`garment-art ${large ? 'large' : ''}`}
      style={{ ...common, '--garment': item.color }}
    >
      <svg viewBox="0 0 180 190" role="img" aria-label={item.name}>
        <ellipse cx="90" cy="170" rx="52" ry="7" fill="#000" opacity=".07" />

        {item.type === 'dress' ? (
          <path
            d="M69 22 L82 17 L98 17 L111 22 L125 49 L112 62 L121 151 Q90 166 59 151 L68 62 L55 49Z"
            fill={item.color}
            stroke="#000"
            strokeOpacity=".09"
            strokeWidth="1.5"
          />
        ) : item.type === 'blazer' ? (
          <>
            <path
              d="M69 22 L82 17 L98 17 L111 22 L129 42 L118 66 L109 56 L116 149 L64 149 L71 56 L62 66 L51 42Z"
              fill={item.color}
            />
            <path d="M82 18 L90 38 L98 18 L105 54 L90 70 L75 54Z" fill="#e5e0d7" />
            <path d="M90 38 L90 145" stroke="#fff" strokeOpacity=".28" strokeWidth="1.5" />
            <circle cx="96" cy="83" r="2" fill="#d9d4ca" />
            <circle cx="96" cy="98" r="2" fill="#d9d4ca" />
          </>
        ) : item.type === 'jacket' ? (
          <>
            <path
              d="M69 22 L82 17 L98 17 L111 22 L129 42 L118 66 L109 56 L116 149 L64 149 L71 56 L62 66 L51 42Z"
              fill={item.color}
            />
            <path
              d="M90 31 L90 149 M73 49 L73 140 M107 49 L107 140"
              stroke="#e4edf4"
              strokeOpacity=".55"
              strokeWidth="2"
            />
            <circle cx="96" cy="78" r="2" fill="#e4edf4" />
          </>
        ) : (
          <>
            <path
              d="M69 22 L82 17 L98 17 L111 22 L129 42 L118 65 L107 53 L112 146 L68 146 L73 53 L62 65 L51 42Z"
              fill={item.color}
            />
            <path
              d="M82 18 Q90 34 98 18"
              fill="none"
              stroke="#000"
              strokeOpacity=".12"
              strokeWidth="2"
            />
            {item.type === 'shirt' && (
              <>
                <path d="M82 18 L90 34 L98 18 L96 55 L90 61 L84 55Z" fill="#f7f3eb" opacity=".8" />
                <path d="M90 35 L90 137" stroke="#000" strokeOpacity=".12" />
                <circle cx="93" cy="72" r="1.7" fill="#f7f3eb" />
                <circle cx="93" cy="86" r="1.7" fill="#f7f3eb" />
                <circle cx="93" cy="100" r="1.7" fill="#f7f3eb" />
              </>
            )}
          </>
        )}
      </svg>
    </div>
  );
}
