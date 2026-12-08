import "./vegetation.css";

export function CoconutPalm({ className = "", style }) {
  return (
    <svg
      className={`veg veg-sway ${className}`}
      style={style}
      viewBox="0 0 120 220"
      aria-hidden="true"
    >
                  <path
        className="coco-trunk"
        d="M62 218 C58 170 68 120 56 62"
        fill="none"
        stroke="#6b5a3e"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <path
        d="M31 238 C30 180 32 110 30 50"
        fill="none"
        stroke="#6b7050"
        strokeWidth="7.5"
        strokeDasharray="1.2 13"
      />
      <g fill="none" strokeLinecap="round">
        <g stroke="#2f4a22" strokeWidth="4">
          <path d="M56 62 Q30 38 6 64" />
          <path d="M56 62 Q40 26 14 30" />
          <path d="M56 62 Q57 20 52 6" />
          <path d="M56 62 Q78 26 104 32" />
          <path d="M56 62 Q84 40 112 68" />
        </g>
        <g stroke="#4a6b30" strokeWidth="3">
          <path d="M56 62 Q30 72 12 98" />
          <path d="M56 62 Q84 74 102 100" />
        </g>
      </g>
      <circle cx="54" cy="66" r="3.5" fill="#7a6a3a" />
      <circle cx="60" cy="68" r="3.5" fill="#7a6a3a" />
    </svg>
  );
}

export function BetelNutPalm({ className = "", style }) {
  return (
    <svg
      className={`veg veg-sway veg-sway-slow ${className}`}
      style={style}
      viewBox="0 0 60 240"
      aria-hidden="true"
    >
      {/* কাণ্ড: দাগ ছাড়া, ক্ষেতের সবুজের সামনেও ফুটে থাকার মতো গাঢ় */}
      <path
        d="M31 238 C30 180 32 110 30 50"
        fill="none"
        stroke="#6a5a3e"
        strokeWidth="6.5"
        strokeLinecap="round"
      />
      <path
        d="M29 238 C28 180 30 110 28 50"
        fill="none"
        stroke="#8a7a58"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.7"
      />
      <g fill="none" stroke="#3a5a2a" strokeWidth="3.5" strokeLinecap="round">
        <path d="M30 50 Q12 36 2 52" />
        <path d="M30 50 Q16 24 8 22" />
        <path d="M30 50 Q30 18 28 8" />
        <path d="M30 50 Q46 22 54 24" />
        <path d="M30 50 Q48 36 58 54" />
      </g>
      <circle cx="28" cy="56" r="2.2" fill="#c9792b" />
      <circle cx="33" cy="58" r="2.2" fill="#c9792b" />
      <circle cx="30" cy="61" r="2.2" fill="#b8681f" />
    </svg>
  );
}

function BambooLeaves({ x, y, rot = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`} fill="#4f7a34">
      <ellipse cx="-10" cy="0" rx="12" ry="2.6" transform="rotate(-25)" />
      <ellipse cx="10" cy="0" rx="12" ry="2.6" transform="rotate(25)" />
      <ellipse cx="0" cy="-8" rx="11" ry="2.4" transform="rotate(-80)" />
    </g>
  );
}

export function BambooGrove({ className = "", style }) {
  const stalks = [
    { d: "M40 258 C38 190 44 110 34 30", w: 5 },
    { d: "M70 258 C72 180 62 100 76 22", w: 6 },
    { d: "M100 258 C98 190 108 120 96 40", w: 5 },
    { d: "M125 258 C128 200 120 140 132 70", w: 4 },
    { d: "M18 258 C16 210 22 160 12 100", w: 4 },
  ];
  return (
    <svg
      className={`veg veg-sway veg-sway-slow ${className}`}
      style={style}
      viewBox="0 0 160 260"
      aria-hidden="true"
    >
      {stalks.map((s, i) => (
        <g key={i} fill="none" strokeLinecap="round">
          <path d={s.d} stroke="#7d8a3c" strokeWidth={s.w} />
          <path
            d={s.d}
            stroke="#4d5a22"
            strokeWidth={s.w + 1}
            strokeDasharray="1.5 26"
          />
        </g>
      ))}
      <BambooLeaves x={34} y={30} rot={-10} />
      <BambooLeaves x={76} y={22} rot={5} />
      <BambooLeaves x={96} y={40} rot={12} />
      <BambooLeaves x={132} y={70} rot={20} />
      <BambooLeaves x={12} y={100} rot={-20} />
      <BambooLeaves x={40} y={90} rot={-5} />
      <BambooLeaves x={110} y={110} rot={10} />
    </svg>
  );
}
