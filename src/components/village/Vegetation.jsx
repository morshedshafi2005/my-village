"use client";

import { useEffect, useState } from "react";
import { getPhase } from "@/lib/phenology";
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

export function MangoTree({ className = "", style }) {
    const [phase, setPhase] = useState(null);

  useEffect(() => {
    const update = () => setPhase(getPhase("mango"));
    update();
    const id = setInterval(update, 60000);
    return () => clearInterval(id);
  }, []);

  const { blossom = 0 } = phase || {};
  // পাতার থোকা: [x, y, ব্যাসার্ধ, রং]
  const clumps = [
    [55, 105, 34, "#2f5228"], [145, 105, 36, "#2f5228"], [100, 112, 40, "#2c4c26"],
    [68, 72, 36, "#3a6230"], [132, 70, 37, "#365c2d"], [100, 50, 36, "#426c35"],
    [100, 84, 40, "#38602f"], [38, 92, 24, "#3a6230"], [164, 90, 24, "#3f6833"],
  ];
  // থোকার ওপরে ঝুলন্ত লম্বাটে পাতা
  const offsets = [
    [-18, -10, 50], [2, -20, 80], [19, -7, 120],
    [-22, 11, 105], [0, 6, 65], [20, 15, 55], [-4, 24, 95],
  ];
    // বসন্তের কচি পাতা: [x, y]
  const newLeaves = [[36, 100], [70, 114], [134, 110], [166, 96]];
    // মুকুল: [x, y, হেলানো কোণ, আকার] - কোথাও জোড়ায়, কোথাও ফাঁকা
  const mukul = [
    [97, 27, -8, 1.2], [110, 31, 24, 0.9],
    [57, 49, -38, 1.1], [69, 43, -10, 0.8],
    [144, 50, 34, 1.15],
    [28, 86, -62, 1], [37, 77, -30, 0.8],
    [172, 84, 58, 1.05], [178, 99, 82, 0.75],
    [90, 66, -15, 0.95], [103, 71, 20, 0.75],
    [131, 88, 26, 1], [52, 108, -44, 1],
    [152, 116, 48, 0.9], [88, 122, -18, 0.8],
  ];
  // প্রতিটি মুকুলে অনেক ছোট ফুল: আগায় সরু, গোড়ায় চওড়া
   const round = (n) => Math.round(n * 100) / 100; // server ও browser-এ একই সংখ্যা
  const florets = Array.from({ length: 34 }, (_, k) => {
    const t = k / 33;
    return [round((1.5 + 7.5 * t) * Math.sin(k * 2.4)), round(-23 + 21 * t)];
  });
  return (
    <svg
      className={`veg veg-sway veg-sway-slow mango-tree ${className}`}
      style={style}
      viewBox="0 0 200 200"
      aria-hidden="true"
    >
      <ellipse cx="100" cy="197" rx="48" ry="3" fill="#1f2d1f" opacity="0.25" />

      {/* মোটা খাটো কাণ্ড ও ডাল */}
      <path d="M90 198 C94 175 95 160 93 138 L108 138 C106 160 108 176 114 198 Z" fill="#5f4b34" />
      <g fill="none" stroke="#5f4b34" strokeLinecap="round">
        <path d="M97 145 Q80 122 58 108" strokeWidth="8" />
        <path d="M103 145 Q122 120 144 104" strokeWidth="8" />
        <path d="M100 142 Q100 110 98 82" strokeWidth="7" />
      </g>

      {/* ঘন ডালপালা */}
      <g className="mango-crown">
        {clumps.map(([x, y, r, color], i) => (
          <g key={i}>
            <circle cx={x} cy={y} r={r} fill={color} />
            {offsets.map(([dx, dy, rot], j) => (
              <ellipse
                key={j}
                cx={x + dx * (r / 30)}
                cy={y + dy * (r / 30)}
                rx="10"
                ry="3.2"
                fill={(i + j) % 2 ? "#4d7a3a" : "#24431f"}
                transform={`rotate(${rot} ${x + dx * (r / 30)} ${y + dy * (r / 30)})`}
              />
            ))}
          </g>
        ))}
      </g>

           {/* কচি পাতা (শুধু বসন্তে) */}
      <g className="mango-new-leaves" fill="#8d6b3d">
        {newLeaves.map(([x, y], i) => (
          <g key={i} transform={`translate(${x} ${y})`} opacity={shown(blossom, i, newLeaves.length)}>
            <path d="M0 0 Q3 7 -3 15 Q-5 6 0 0 Z" />
            <path d="M0 0 Q4 8 2 18 Q-3 9 0 0 Z" />
            <path d="M0 0 Q7 5 8 14 Q1 9 0 0 Z" />
          </g>
        ))}
      </g>

      {/* মুকুল (শুধু বসন্তে) */}
      <g className="mango-mukul">
        {mukul.map(([x, y, angle, size], i) => (
          <g key={i} transform={`translate(${x} ${y}) rotate(${angle}) scale(${size})`} opacity={shown(blossom, i, mukul.length)}>
            <path
              d="M0 2 L0 -20 M0 -2 L-7 -4 M0 -3 L7 -6 M0 -7 L-6 -9 M0 -8 L5 -10 M0 -12 L-4 -13 M0 -12 L3 -14"
              fill="none"
              stroke="#b59a55"
              strokeWidth="0.8"
            />
            {florets.map(([dx, dy], j) => (
              <circle
                key={j}
                cx={dx}
                cy={dy}
                r={j % 3 ? 1.1 : 1.4}
                fill={(i + j) % 3 ? "#cfc06c" : "#e3d794"}
              />
            ))}
          </g>
        ))}
      </g>
    </svg>
  );
}
// মান যত বাড়ে, তত বেশি পাতা বা ফুল দেখা যায় (rank = দেখা দেওয়ার ক্রম)
const shown = (value, index, total) => {
  const rank = ((index * 7) % total) / total;
  return Math.min(1, Math.max(0, (value - rank) * total));
};

export function ShimulTree({ className = "" }) {
  const [phase, setPhase] = useState(null);

  useEffect(() => {
    const update = () => setPhase(getPhase("shimul"));
    update();
    const id = setInterval(update, 60000);
    return () => clearInterval(id);
  }, []);

  const { leaf = 1, flower = 0, leafFall = 0, petalFall = 0 } = phase || {};

  // ডাল বরাবর পাতা ও ফুলের জায়গা: [x, y]
  const spots = [
    [10, 65], [23, 68], [34, 72], [58, 70], [70, 65], [81, 63],
    [14, 41], [27, 45], [37, 51], [56, 49], [65, 41], [77, 38],
    [22, 20], [33, 27], [57, 25], [69, 18], [45, 5], [38, 13], [53, 14],
  ];
  const drops = [[14, 66], [65, 42], [30, 28], [76, 64], [40, 50]];

  return (
    <svg
      className={`village-tree ${className}`}
      viewBox="0 0 90 115"
      overflow="visible"
      aria-hidden="true"
    >
      <path d="M38 115 Q43 108 43 95 L44 6 L46 6 L48 95 Q48 108 54 115 Z" fill="#776a58" />
      <g fill="none" stroke="#776a58" strokeLinecap="round">
        <path d="M45 78 Q30 72 10 65 M45 77 Q62 72 81 63" strokeWidth="2.6" />
        <path d="M45 57 Q30 50 14 41 M45 55 Q60 49 77 38" strokeWidth="2.1" />
        <path d="M45 36 Q34 30 22 20 M45 33 Q58 26 69 18" strokeWidth="1.7" />
        <path d="M45 20 L38 13 M45 21 L53 14" strokeWidth="1.2" />
      </g>

      {/* পাতা: ৩৮টি ছোট থোকা */}
      {spots.map(([x, y], i) => (
        <g key={`leaf-${i}`} fill={i % 2 ? "#55804a" : "#456c40"}>
          <ellipse cx={x} cy={y} rx="9" ry="6" opacity={shown(leaf, i * 2, 38)} />
          <ellipse cx={x + 5} cy={y - 4} rx="6" ry="4.5" opacity={shown(leaf, i * 2 + 1, 38)} />
        </g>
      ))}

      {/* ফুল */}
      {spots.map(([x, y], i) => (
        <g
          key={`flower-${i}`}
          transform={`translate(${x} ${y - 1})`}
          opacity={shown(flower, i, spots.length)}
        >
          {[0, 72, 144, 216, 288].map((a) => (
            <ellipse
              key={a}
              cx="0"
              cy="-2.6"
              rx="1.7"
              ry="2.8"
              fill={i % 3 ? "#d63a2a" : "#ee5a32"}
              transform={`rotate(${a + i * 23})`}
            />
          ))}
          <circle r="1.1" fill="#7a1f16" />
        </g>
      ))}

      {/* ঝরা পাতা */}
      {drops.slice(0, Math.ceil(leafFall * 5)).map(([x, y], i) => (
        <g key={`lf-${i}`} transform={`translate(${x} ${y})`}>
          <g
            className="shimul-falling"
            style={{ "--fall": `${114 - y}px`, animationDelay: `-${i * 1.9}s` }}
          >
            <ellipse rx="2.8" ry="1.4" fill={i % 2 ? "#b98a45" : "#9c7a3c"} />
          </g>
        </g>
      ))}

      {/* ঝরা ফুল */}
      {drops.slice(0, Math.ceil(petalFall * 5)).map(([x, y], i) => (
        <g key={`ff-${i}`} transform={`translate(${x + 4} ${y})`}>
          <g
            className="shimul-falling"
            style={{ "--fall": `${114 - y}px`, animationDelay: `-${i * 2.6 + 1}s` }}
          >
            <ellipse cx="-1.4" rx="1.4" ry="2.4" fill="#d63a2a" transform="rotate(-30)" />
            <ellipse cx="1.4" rx="1.4" ry="2.4" fill="#e04a2e" transform="rotate(30)" />
            <circle cy="1.6" r="1" fill="#5c3a20" />
          </g>
        </g>
      ))}
    </svg>
  );
}