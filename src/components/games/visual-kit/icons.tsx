"use client";

import type { ReactElement } from "react";

interface GameObjectArtProps {
  id?: string | undefined;
  picture?: string | undefined;
  label?: string | undefined;
  size?: number | undefined;
  silhouette?: boolean | undefined;
  className?: string | undefined;
}

const KEY_ALIASES: Record<string, string> = {
  "🍎": "apple",
  "🥭": "mango",
  "🍌": "banana",
  "🍊": "orange",
  "🥕": "carrot",
  "🥦": "broccoli",
  "🍅": "tomato",
  "🐮": "cow",
  "🐄": "cow",
  "🦁": "lion",
  "🐈": "cat",
  "🐱": "cat",
  "🐕": "dog",
  "🐶": "dog",
  "🐦": "bird",
  "🐘": "elephant",
  "🐁": "mouse",
  "🐭": "mouse",
  "🐋": "whale",
  "🐜": "ant",
  "🐇": "rabbit",
  "🐰": "rabbit",
  "🐟": "fish",
  "🐠": "fish",
  "🦋": "butterfly",
  "🐝": "bee",
  "🦆": "duck",
  "🐥": "duckling",
  "🐣": "chick",
  "🐤": "chick",
  "🐑": "sheep",
  "🐪": "camel",
  "🐒": "monkey",
  "🐸": "frog",
  "🚗": "car",
  "⛵": "boat",
  "✈️": "plane",
  "🚌": "bus",
  "🚂": "train",
  "☀️": "sun",
  "🌙": "moon",
  "☁️": "cloud",
  "🌧️": "rain",
  "❄️": "snow",
  "🌈": "rainbow",
  "🌳": "tree",
  "🌻": "sunflower",
  "🌼": "flower",
  "🌷": "flower",
  "🌰": "seed",
  "🌱": "sprout",
  "🌿": "plant",
  "🍃": "leaf",
  "🌊": "ocean",
  "🪺": "nest",
  "🕳️": "burrow",
  "🧺": "basket",
  "🧸": "toy",
  "📖": "book",
  "📚": "shelf",
  "👕": "shirt",
  "🚪": "wardrobe",
  "🍽️": "plate",
  "🍬": "candy",
  "🥣": "pot",
  "🎹": "piano",
  "🥁": "drum",
  "🎺": "trumpet",
  "👂": "ear",
  "👁️": "eye",
  "👃": "nose",
  "🖐️": "hand",
  "🦶": "foot",
  "🧼": "soap",
  "🚰": "tap",
  "💧": "water",
  "🧻": "towel",
  "🪥": "toothbrush",
  "😁": "smile",
  "😊": "happy",
  "😢": "sad",
  "😮": "surprised",
  "🚦": "traffic-light",
  "🛑": "stop",
  "🧥": "raincoat",
  "👒": "hat",
  "🧣": "scarf",
  "🥜": "peanut",
  "🥚": "egg",
  "🥛": "milk",
  "🍯": "honey",
  "🍞": "bread",
  "🧈": "butter",
  "🔑": "key",
  "📌": "nail",
  "📎": "paperclip",
  "✂️": "scissors",
  "🪵": "wood",
  "📄": "paper",
  "🧶": "cloth",
  "🪔": "diya",
  "🎄": "xmas-tree",
  "🧳": "suitcase",
  "🛂": "passport",
  "📦": "box",
  "🤖": "robot",
  "🏡": "house",
  "🏠": "house",
  "🏫": "school",
  "🛏️": "bed",
  "🔥": "hot",
  "🧊": "cold",
  "⬆️": "up",
  "⬇️": "down",
  "●": "circle",
  "○": "circle-outline",
  "■": "square",
  "□": "square-outline",
  "▲": "triangle",
  "△": "triangle-outline",
  "◆": "diamond",
  "⚪": "circle",
  "🟦": "square",
  "🔺": "triangle",
  "⭐": "star",
  "🌟": "star",
  "🔴": "red-dot",
  "🔵": "blue-dot",
  "🟡": "yellow-dot",
  "🟢": "green-dot",
  "🟠": "orange-dot",
  "🟣": "purple-dot",
  "🧲": "magnet",
  "🍇": "grapes",
  "🍋": "lemon",
  "🦚": "peacock",
  "🦜": "parrot",
  "🦉": "owl",
  "🪐": "saturn",
  "🌍": "earth",
  "🛺": "auto",
  "🎲": "dice",
  "⚽": "sphere",
  "🥫": "cylinder",
  "🎉": "cone",
  "🎒": "bag",
  "🛏": "bed",
  "🩺": "stethoscope",
  "🕒": "clock",
  "♻️": "recycle",
  "🎨": "palette",
  "⚖️": "scale",
  "🧠": "brain",
  "🖍️": "crayon",
  "🧱": "blocks",
  "🍱": "tiffin",
  "❤️": "heart",
  "💛": "heart",
  "👏": "hand",
  "👋": "hand",
  "🏆": "trophy",
};

const COLOR_MAP: Record<string, string> = {
  red: "#EF4444",
  "red-dot": "#EF4444",
  blue: "#3B82F6",
  "blue-dot": "#3B82F6",
  yellow: "#FACC15",
  "yellow-dot": "#FACC15",
  green: "#22C55E",
  "green-dot": "#22C55E",
  orange: "#F97316",
  "orange-dot": "#F97316",
  purple: "#A855F7",
  "purple-dot": "#A855F7",
};

function resolveKey(id = "", picture = ""): string {
  const pic = picture.trim();
  if (KEY_ALIASES[pic]) return KEY_ALIASES[pic];
  const lowerId = id.toLowerCase().replace(/-\d+$/, "");
  if (COLOR_MAP[lowerId]) return lowerId;
  if (KEY_ALIASES[lowerId]) return KEY_ALIASES[lowerId];
  return lowerId || pic;
}

const ANIMAL_STICKER_IMAGES: Record<string, string> = {
  cat: "/images/animals/cat.jpg",
  cow: "/images/animals/cow.jpg",
  dog: "/images/animals/dog.jpg",
  duck: "/images/animals/duck.jpg",
  elephant: "/images/animals/elephant.jpg",
  frog: "/images/animals/frog.jpg",
  lion: "/images/animals/lion.jpg",
  owl: "/images/animals/owl.jpg",
  peacock: "/images/animals/peacock.jpg",
  sheep: "/images/animals/sheep.jpg",
};

/**
 * Consistent flat-vector SVG art library (A5) enhanced with 3D glossy animal stickers.
 * Every object has rounded shapes, top-left lighting highlight, soft ground shadow,
 * and 3-4 harmonious tones. Supports `silhouette` mode for Shadow matching.
 */
export function GameObjectArt({
  id = "",
  picture = "",
  label,
  size = 84,
  silhouette = false,
  className = "",
}: GameObjectArtProps): ReactElement {
  const pic = picture.trim();

  // Uploaded image URLs
  if (/^https:\/\//.test(pic) || pic.startsWith("/__l5e/") || pic.startsWith("/")) {
    return (
      <img
        src={pic}
        alt={label ?? ""}
        width={size}
        height={size}
        className={`object-contain select-none ${silhouette ? "brightness-0" : ""} ${className}`}
        draggable={false}
      />
    );
  }

  const key = resolveKey(id, pic);
  const stickerSrc = !silhouette ? ANIMAL_STICKER_IMAGES[key] : undefined;
  if (stickerSrc) {
    return (
      <img
        src={stickerSrc}
        alt={label ?? key}
        width={size}
        height={size}
        className={`pointer-events-none object-contain mix-blend-multiply select-none ${className}`}
        style={{ width: size, height: size }}
        draggable={false}
      />
    );
  }

  const swatchHex = COLOR_MAP[key] ?? (key.endsWith("-dot") ? COLOR_MAP[key] : undefined);

  // Single character / number / short Devanagari or Latin glyph badge
  if (
    !swatchHex &&
    pic.length > 0 &&
    pic.length <= 4 &&
    /^[0-9A-Za-z\u0900-\u097F]+$/u.test(pic)
  ) {
    return (
      <svg
        viewBox="0 0 100 100"
        width={size}
        height={size}
        role={label ? "img" : undefined}
        aria-label={label}
        aria-hidden={label ? undefined : true}
        className={`select-none ${className}`}
      >
        <ellipse cx="50" cy="91" rx="30" ry="5" fill="#1E293B" opacity="0.12" />
        <rect x="14" y="10" width="72" height="74" rx="20" fill={silhouette ? "#1E293B" : "#FFFDF7"} stroke={silhouette ? "#0F172A" : "#CBD5E1"} strokeWidth="4" />
        <rect x="20" y="15" width="32" height="10" rx="5" fill="#FFFFFF" opacity="0.65" />
        <text
          x="50"
          y="60"
          textAnchor="middle"
          fontSize={pic.length > 2 ? "28" : "42"}
          fontWeight="700"
          fill={silhouette ? "#1E293B" : "#1E293B"}
          style={{ fontFamily: "var(--font-display), var(--font-hindi)" }}
        >
          {pic}
        </text>
      </svg>
    );
  }

  const S = (fill: string) => (silhouette ? "#1E293B" : fill);
  const L = (fill: string) => (silhouette ? "#334155" : fill);

  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={`select-none ${className}`}
    >
      <ellipse cx="50" cy="92" rx="30" ry="5.5" fill="#1E293B" opacity="0.13" />
      {renderObjectVector(key, swatchHex, S, L, pic, silhouette)}
    </svg>
  );
}

function renderObjectVector(
  key: string,
  swatchHex: string | undefined,
  S: (c: string) => string,
  L: (c: string) => string,
  rawPicture: string,
  silhouette: boolean,
): ReactElement {
  if (swatchHex) {
    return (
      <g>
        <circle cx="50" cy="48" r="34" fill={S(swatchHex)} />
        <ellipse cx="38" cy="34" rx="12" ry="7" transform="rotate(-25 38 34)" fill="#FFFFFF" opacity="0.4" />
      </g>
    );
  }

  switch (key) {
    case "apple":
      return (
        <g>
          <path d="M50 24 Q55 12 65 14 Q60 26 50 24Z" fill={S("#22C55E")} />
          <path d="M50 26 L50 14" stroke={S("#78350F")} strokeWidth="5" strokeLinecap="round" />
          <path d="M50 28 C25 22 16 48 22 68 C27 84 42 86 50 82 C58 86 73 84 78 68 C84 48 75 22 50 28Z" fill={S("#EF4444")} />
          <ellipse cx="35" cy="42" rx="8" ry="13" transform="rotate(-18 35 42)" fill={L("#FCA5A5")} opacity="0.65" />
        </g>
      );
    case "mango":
      return (
        <g>
          <path d="M52 20 Q62 12 70 18 Q62 26 52 20Z" fill={S("#22C55E")} />
          <path d="M50 20 C26 24 22 56 36 76 C50 92 76 76 74 48 C72 28 62 18 50 20Z" fill={S("#F59E0B")} />
          <ellipse cx="40" cy="42" rx="8" ry="15" transform="rotate(-15 40 42)" fill={L("#FDE68A")} opacity="0.6" />
        </g>
      );
    case "banana":
      return (
        <g>
          <path d="M24 64 C32 82 68 82 78 44 C82 32 76 22 70 24 C66 48 44 64 24 64Z" fill={S("#FACC15")} />
          <path d="M72 23 L76 17" stroke={S("#78350F")} strokeWidth="5" strokeLinecap="round" />
        </g>
      );
    case "orange":
      return (
        <g>
          <circle cx="50" cy="52" r="30" fill={S("#F97316")} />
          <path d="M50 22 Q58 10 68 15 Q60 25 50 22Z" fill={S("#22C55E")} />
          <ellipse cx="38" cy="39" rx="10" ry="6" transform="rotate(-25 38 39)" fill={L("#FDBA74")} opacity="0.7" />
        </g>
      );
    case "carrot":
      return (
        <g>
          <path d="M50 24 C42 12 34 14 40 26 M50 24 C50 10 56 10 54 26 M52 24 C62 12 68 16 58 26" stroke={S("#22C55E")} strokeWidth="5" strokeLinecap="round" fill="none" />
          <path d="M32 30 Q50 24 68 30 L53 84 Q50 90 47 84 Z" fill={S("#F97316")} />
          <path d="M40 44 L54 44 M43 58 L53 58" stroke={L("#FDBA74")} strokeWidth="3.5" strokeLinecap="round" />
        </g>
      );
    case "broccoli":
      return (
        <g>
          <rect x="42" y="54" width="16" height="30" rx="7" fill={S("#84CC16")} />
          <circle cx="35" cy="44" r="17" fill={S("#16A34A")} />
          <circle cx="65" cy="44" r="17" fill={S("#16A34A")} />
          <circle cx="50" cy="34" r="20" fill={S("#22C55E")} />
          <ellipse cx="44" cy="26" rx="8" ry="5" fill={L("#86EFAC")} opacity="0.6" />
        </g>
      );
    case "tomato":
      return (
        <g>
          <circle cx="50" cy="54" r="28" fill={S("#EF4444")} />
          <path d="M36 28 L50 32 L64 28 L54 22 L46 22 Z" fill={S("#16A34A")} />
          <ellipse cx="38" cy="42" rx="8" ry="5" transform="rotate(-25 38 42)" fill={L("#FCA5A5")} opacity="0.65" />
        </g>
      );
    case "peanut":
      return (
        <g>
          <path d="M36 26 C24 34 26 52 34 56 C26 64 28 82 46 84 C62 86 70 70 62 56 C70 46 68 28 52 24 C44 22 40 24 36 26Z" fill={S("#D97706")} />
          <path d="M38 34 C34 40 36 48 40 52 M42 62 C38 68 42 76 48 78" stroke={L("#FDE68A")} strokeWidth="3" strokeLinecap="round" fill="none" />
        </g>
      );
    case "cow":
      return (
        <g>
          {/* Ears & horns */}
          <ellipse cx="18" cy="40" rx="11" ry="6" transform="rotate(-18 18 40)" fill={S("#FCA5A5")} />
          <ellipse cx="82" cy="40" rx="11" ry="6" transform="rotate(18 82 40)" fill={S("#FCA5A5")} />
          <path d="M29 28 Q25 13 38 23" stroke={S("#FDE68A")} strokeWidth="6" strokeLinecap="round" fill="none" />
          <path d="M71 28 Q75 13 62 23" stroke={S("#FDE68A")} strokeWidth="6" strokeLinecap="round" fill="none" />
          {/* Head */}
          <ellipse cx="50" cy="52" rx="31" ry="29" fill={S("#FFFDF9")} stroke={S("#334155")} strokeWidth="3.5" />
          {/* Soft patches */}
          <ellipse cx="33" cy="36" rx="11" ry="8" transform="rotate(-18 33 36)" fill={S("#334155")} />
          <ellipse cx="70" cy="39" rx="9" ry="7" transform="rotate(20 70 39)" fill={S("#475569")} />
          {/* Hair tuft */}
          <path d="M44 24 Q50 14 56 24" fill={S("#334155")} />
          {/* Big sparkly eyes */}
          <circle cx="38" cy="48" r="5.5" fill={S("#1E293B")} />
          <circle cx="36.2" cy="46.2" r="2" fill="#FFFFFF" />
          <circle cx="62" cy="48" r="5.5" fill={S("#1E293B")} />
          <circle cx="60.2" cy="46.2" r="2" fill="#FFFFFF" />
          {/* Rosy cheeks */}
          <ellipse cx="27" cy="56" rx="5.5" ry="3.5" fill={S("#FDA4AF")} opacity="0.65" />
          <ellipse cx="73" cy="56" rx="5.5" ry="3.5" fill={S("#FDA4AF")} opacity="0.65" />
          {/* Warm pink snout */}
          <ellipse cx="50" cy="67" rx="22" ry="13.5" fill={S("#FBCFE8")} stroke={S("#F472B6")} strokeWidth="2.5" />
          <ellipse cx="42" cy="65" rx="3.4" ry="4.2" fill={S("#9D174D")} />
          <ellipse cx="58" cy="65" rx="3.4" ry="4.2" fill={S("#9D174D")} />
          <path d="M42 74 Q50 79 58 74" fill="none" stroke={S("#9D174D")} strokeWidth="2.6" strokeLinecap="round" />
        </g>
      );
    case "lion":
      return (
        <g>
          {/* Fluffy scalloped golden-orange mane */}
          <circle cx="50" cy="48" r="36" fill={S("#EA580C")} />
          <circle cx="24" cy="36" r="12" fill={S("#F97316")} />
          <circle cx="76" cy="36" r="12" fill={S("#F97316")} />
          <circle cx="34" cy="20" r="12" fill={S("#FB923C")} />
          <circle cx="66" cy="20" r="12" fill={S("#FB923C")} />
          <circle cx="50" cy="17" r="12" fill={S("#F97316")} />
          <circle cx="22" cy="56" r="12" fill={S("#EA580C")} />
          <circle cx="78" cy="56" r="12" fill={S("#EA580C")} />
          <circle cx="35" cy="74" r="12" fill={S("#C2410C")} />
          <circle cx="65" cy="74" r="12" fill={S("#C2410C")} />
          <circle cx="50" cy="76" r="12" fill={S("#EA580C")} />
          {/* Round ears */}
          <circle cx="30" cy="30" r="8" fill={S("#FBBF24")} />
          <circle cx="30" cy="30" r="4.5" fill={S("#FEF3C7")} />
          <circle cx="70" cy="30" r="8" fill={S("#FBBF24")} />
          <circle cx="70" cy="30" r="4.5" fill={S("#FEF3C7")} />
          {/* Warm face */}
          <circle cx="50" cy="51" r="24" fill={S("#FCD34D")} />
          <ellipse cx="42" cy="34" rx="8" ry="4" fill={L("#FEF3C7")} opacity="0.55" />
          {/* Sparkly eyes */}
          <circle cx="40" cy="47" r="5" fill={S("#1E293B")} />
          <circle cx="38.4" cy="45.2" r="1.9" fill="#FFFFFF" />
          <circle cx="60" cy="47" r="5" fill={S("#1E293B")} />
          <circle cx="58.4" cy="45.2" r="1.9" fill="#FFFFFF" />
          {/* Rosy cheeks */}
          <ellipse cx="32" cy="55" rx="4.5" ry="3" fill={S("#FB7185")} opacity="0.55" />
          <ellipse cx="68" cy="55" rx="4.5" ry="3" fill={S("#FB7185")} opacity="0.55" />
          {/* Cream muzzle & smile */}
          <ellipse cx="50" cy="60" rx="12" ry="9" fill={S("#FFFBEB")} />
          <polygon points="44,54 56,54 50,60" fill={S("#7C2D12")} />
          <path d="M50 60 L50 64 M43 63 Q46.5 67 50 64 Q53.5 67 57 63" fill="none" stroke={S("#7C2D12")} strokeWidth="2.4" strokeLinecap="round" />
        </g>
      );
    case "cat":
      return (
        <g>
          {/* Pointy ears with pink inner ears */}
          <path d="M21 44 L23 15 L45 31 Z" fill={S("#F97316")} stroke={S("#EA580C")} strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M27 38 L28 23 L40 32 Z" fill={S("#FBCFE8")} />
          <path d="M79 44 L77 15 L55 31 Z" fill={S("#F97316")} stroke={S("#EA580C")} strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M73 38 L72 23 L60 32 Z" fill={S("#FBCFE8")} />
          {/* Cute round head */}
          <ellipse cx="50" cy="55" rx="31" ry="27" fill={S("#FDBA74")} stroke={S("#FB923C")} strokeWidth="2.5" />
          {/* Tabby forehead stripes */}
          <path d="M42 30 Q50 38 50 38 M50 28 V38 M58 30 Q50 38 50 38" stroke={S("#EA580C")} strokeWidth="3.2" strokeLinecap="round" fill="none" />
          {/* Cheek stripes */}
          <path d="M21 52 L28 53 M22 59 L29 58 M79 52 L72 53 M78 59 L71 58" stroke={S("#EA580C")} strokeWidth="2.8" strokeLinecap="round" />
          {/* Glossy eyes */}
          <circle cx="38" cy="51" r="6" fill={S("#1E293B")} />
          <circle cx="36" cy="49" r="2.3" fill="#FFFFFF" />
          <circle cx="40" cy="53" r="1" fill="#FFFFFF" />
          <circle cx="62" cy="51" r="6" fill={S("#1E293B")} />
          <circle cx="60" cy="49" r="2.3" fill="#FFFFFF" />
          <circle cx="64" cy="53" r="1" fill="#FFFFFF" />
          {/* Rosy cheeks */}
          <ellipse cx="29" cy="60" rx="5.5" ry="3.5" fill={S("#FB7185")} opacity="0.55" />
          <ellipse cx="71" cy="60" rx="5.5" ry="3.5" fill={S("#FB7185")} opacity="0.55" />
          {/* Cream muzzle & pink nose */}
          <ellipse cx="50" cy="65" rx="13" ry="9" fill={S("#FFF7ED")} />
          <polygon points="45,59 55,59 50,64" fill={S("#F472B6")} />
          <path d="M50 64 V66 M44 66 Q47 70 50 66 Q53 70 56 66" fill="none" stroke={S("#9A3412")} strokeWidth="2.3" strokeLinecap="round" />
          {/* Soft whiskers */}
          <path d="M12 58 L30 61 M13 66 L30 64 M88 58 L70 61 M87 66 L70 64" stroke={S("#7C2D12")} strokeWidth="2.5" strokeLinecap="round" />
        </g>
      );
    case "dog":
      return (
        <g>
          <ellipse cx="21" cy="54" rx="12" ry="24" transform="rotate(16 21 54)" fill={S("#92400E")} />
          <ellipse cx="79" cy="54" rx="12" ry="24" transform="rotate(-16 79 54)" fill={S("#92400E")} />
          <ellipse cx="50" cy="51" rx="28" ry="26" fill={S("#F59E0B")} stroke={S("#D97706")} strokeWidth="2.5" />
          <ellipse cx="38" cy="34" rx="9" ry="5" fill={L("#FDE68A")} opacity="0.5" />
          <ellipse cx="50" cy="62" rx="16" ry="12.5" fill={S("#FEF3C7")} />
          {/* Sparkly eyes */}
          <circle cx="38" cy="46" r="5.5" fill={S("#1E293B")} />
          <circle cx="36.2" cy="44.2" r="2.1" fill="#FFFFFF" />
          <circle cx="62" cy="46" r="5.5" fill={S("#1E293B")} />
          <circle cx="60.2" cy="44.2" r="2.1" fill="#FFFFFF" />
          {/* Rosy cheeks */}
          <ellipse cx="29" cy="55" rx="4.5" ry="3" fill={S("#FB7185")} opacity="0.5" />
          <ellipse cx="71" cy="55" rx="4.5" ry="3" fill={S("#FB7185")} opacity="0.5" />
          {/* Happy tongue & nose */}
          <ellipse cx="50" cy="57" rx="7" ry="5" fill={S("#1E293B")} />
          <ellipse cx="48" cy="55.5" rx="2.2" ry="1.2" fill="#FFFFFF" opacity="0.5" />
          <path d="M50 62 V66 M42 66 Q46 70 50 66 Q54 70 58 66" fill="none" stroke={S("#78350F")} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M46 69 Q50 78 54 69 Z" fill={S("#FB7185")} />
        </g>
      );
    case "bird":
      return (
        <g>
          <ellipse cx="48" cy="56" rx="26" ry="22" fill={S("#38BDF8")} />
          <circle cx="66" cy="42" r="14" fill={S("#38BDF8")} />
          <ellipse cx="44" cy="58" rx="14" ry="10" fill={L("#BAE6FD")} />
          <polygon points="78,40 90,44 78,48" fill={S("#F59E0B")} />
          <circle cx="69" cy="39" r="3" fill={S("#1E293B")} />
          <path d="M42 78 L42 88 M54 78 L54 88" stroke={S("#F59E0B")} strokeWidth="4" strokeLinecap="round" />
        </g>
      );
    case "elephant":
      return (
        <g>
          {/* Big playful ears with soft pink inner lining */}
          <ellipse cx="22" cy="48" rx="17" ry="22" transform="rotate(-10 22 48)" fill={S("#64748B")} />
          <ellipse cx="23" cy="49" rx="10" ry="14" transform="rotate(-10 23 49)" fill={S("#FDA4AF")} opacity="0.65" />
          <ellipse cx="78" cy="48" rx="17" ry="22" transform="rotate(10 78 48)" fill={S("#64748B")} />
          <ellipse cx="77" cy="49" rx="10" ry="14" transform="rotate(10 77 49)" fill={S("#FDA4AF")} opacity="0.65" />
          {/* Head */}
          <ellipse cx="50" cy="48" rx="28" ry="25" fill={S("#94A3B8")} stroke={S("#64748B")} strokeWidth="2.5" />
          <ellipse cx="40" cy="31" rx="9" ry="5" fill={L("#E2E8F0")} opacity="0.6" />
          {/* Little ivory tusks */}
          <path d="M36 59 Q31 66 39 68" fill={S("#FFFBEB")} stroke={S("#E2E8F0")} strokeWidth="1.5" />
          <path d="M64 59 Q69 66 61 68" fill={S("#FFFBEB")} stroke={S("#E2E8F0")} strokeWidth="1.5" />
          {/* Smiling trunk */}
          <path d="M44 54 C42 74 52 84 68 78" fill="none" stroke={S("#64748B")} strokeWidth="13" strokeLinecap="round" />
          <path d="M44 54 C42 74 52 84 68 78" fill="none" stroke={S("#94A3B8")} strokeWidth="10" strokeLinecap="round" />
          <path d="M44 62 Q49 62 50 61 M45 68 Q50 68 51 67" stroke={S("#64748B")} strokeWidth="2" strokeLinecap="round" fill="none" />
          {/* Sparkly eyes */}
          <circle cx="38" cy="43" r="5" fill={S("#1E293B")} />
          <circle cx="36.4" cy="41.4" r="1.9" fill="#FFFFFF" />
          <circle cx="62" cy="43" r="5" fill={S("#1E293B")} />
          <circle cx="60.4" cy="41.4" r="1.9" fill="#FFFFFF" />
          {/* Rosy cheeks */}
          <ellipse cx="29" cy="52" rx="4.5" ry="3" fill={S("#FDA4AF")} opacity="0.55" />
          <ellipse cx="71" cy="52" rx="4.5" ry="3" fill={S("#FDA4AF")} opacity="0.55" />
        </g>
      );
    case "mouse":
      return (
        <g>
          <circle cx="32" cy="34" r="14" fill={S("#CBD5E1")} />
          <circle cx="32" cy="34" r="8" fill={S("#F9A8B8")} />
          <circle cx="68" cy="34" r="14" fill={S("#CBD5E1")} />
          <circle cx="68" cy="34" r="8" fill={S("#F9A8B8")} />
          <ellipse cx="50" cy="58" rx="22" ry="20" fill={S("#E2E8F0")} />
          <circle cx="42" cy="54" r="3" fill={S("#1E293B")} />
          <circle cx="58" cy="54" r="3" fill={S("#1E293B")} />
          <circle cx="50" cy="64" r="4" fill={S("#F47292")} />
        </g>
      );
    case "whale":
      return (
        <g>
          <path d="M18 58 C18 32 72 30 78 58 C84 48 92 44 92 54 C92 64 84 64 78 60 C72 78 24 80 18 58Z" fill={S("#0EA5E9")} />
          <ellipse cx="44" cy="64" rx="18" ry="8" fill={L("#BAE6FD")} />
          <circle cx="34" cy="50" r="3.5" fill={S("#1E293B")} />
        </g>
      );
    case "ant":
      return (
        <g>
          <circle cx="30" cy="60" r="11" fill={S("#991B1B")} />
          <circle cx="50" cy="54" r="9" fill={S("#B91C1C")} />
          <circle cx="68" cy="48" r="10" fill={S("#DC2626")} />
          <path d="M36 68 L30 82 M50 62 L50 82 M64 56 L72 82" stroke={S("#7F1D1D")} strokeWidth="3.5" strokeLinecap="round" />
        </g>
      );
    case "rabbit":
      return (
        <g>
          <ellipse cx="38" cy="28" rx="8" ry="20" fill={S("#F5E6D3")} />
          <ellipse cx="62" cy="28" rx="8" ry="20" fill={S("#F5E6D3")} />
          <circle cx="50" cy="56" r="24" fill={S("#FAF0E4")} />
          <circle cx="42" cy="52" r="3.5" fill={S("#1E293B")} />
          <circle cx="58" cy="52" r="3.5" fill={S("#1E293B")} />
          <circle cx="50" cy="60" r="4" fill={S("#F47292")} />
        </g>
      );
    case "fish":
      return (
        <g>
          <polygon points="72,50 90,34 90,66" fill={S("#F97316")} />
          <ellipse cx="46" cy="50" rx="28" ry="20" fill={S("#FB923C")} />
          <path d="M46 30 Q54 18 62 32" fill={S("#F59E0B")} />
          <circle cx="32" cy="46" r="4" fill={S("#1E293B")} />
        </g>
      );
    case "butterfly":
      return (
        <g>
          <ellipse cx="32" cy="40" rx="18" ry="16" fill={S("#EC4899")} />
          <ellipse cx="68" cy="40" rx="18" ry="16" fill={S("#EC4899")} />
          <ellipse cx="34" cy="64" rx="14" ry="13" fill={S("#F472B6")} />
          <ellipse cx="66" cy="64" rx="14" ry="13" fill={S("#F472B6")} />
          <rect x="46" y="28" width="8" height="48" rx="4" fill={S("#4C1D95")} />
          <circle cx="30" cy="38" r="5" fill={L("#FDE047")} />
          <circle cx="70" cy="38" r="5" fill={L("#FDE047")} />
        </g>
      );
    case "bee":
      return (
        <g>
          <ellipse cx="40" cy="32" rx="12" ry="14" fill={L("#E0F2FE")} />
          <ellipse cx="60" cy="32" rx="12" ry="14" fill={L("#E0F2FE")} />
          <ellipse cx="50" cy="54" rx="24" ry="18" fill={S("#FACC15")} />
          <rect x="40" y="37" width="7" height="34" rx="3" fill={S("#1E293B")} />
          <rect x="54" y="37" width="7" height="34" rx="3" fill={S("#1E293B")} />
          <circle cx="32" cy="50" r="3" fill={S("#1E293B")} />
        </g>
      );
    case "duck":
    case "duckling":
    case "chick":
      return (
        <g>
          {/* Gentle water ripple under duck */}
          <ellipse cx="50" cy="80" rx="34" ry="8" fill={S("#7DD3FC")} opacity="0.55" />
          {/* Cute body & wing */}
          <ellipse cx="46" cy="60" rx="28" ry="19" fill={S("#FACC15")} stroke={S("#EAB308")} strokeWidth="2.5" />
          <path d="M26 56 Q16 46 21 62 Z" fill={S("#F59E0B")} />
          <ellipse cx="40" cy="60" rx="15" ry="10" transform="rotate(-10 40 60)" fill={S("#FEF08A")} stroke={S("#EAB308")} strokeWidth="2" />
          {/* Round head */}
          <circle cx="63" cy="36" r="18" fill={S("#FDE047")} stroke={S("#EAB308")} strokeWidth="2.5" />
          <path d="M56 19 Q60 12 65 18" stroke={S("#EAB308")} strokeWidth="3.5" strokeLinecap="round" fill="none" />
          {/* Bright orange bill */}
          <ellipse cx="80" cy="39" rx="11" ry="6" fill={S("#F97316")} stroke={S("#EA580C")} strokeWidth="2" />
          <path d="M72 40 Q80 43 87 39" fill="none" stroke={S("#C2410C")} strokeWidth="2" strokeLinecap="round" />
          {/* Sparkly eye & blush */}
          <circle cx="67" cy="32" r="4.6" fill={S("#1E293B")} />
          <circle cx="65.6" cy="30.6" r="1.7" fill="#FFFFFF" />
          <ellipse cx="62" cy="40" rx="4.5" ry="2.8" fill={S("#FB7185")} opacity="0.55" />
        </g>
      );
    case "frog":
      return (
        <g>
          {/* Lily pad base */}
          <ellipse cx="50" cy="78" rx="34" ry="9" fill={S("#22C55E")} opacity="0.45" />
          {/* Big raised eye bumps */}
          <circle cx="32" cy="31" r="14" fill={S("#4ADE80")} stroke={S("#16A34A")} strokeWidth="2.5" />
          <circle cx="68" cy="31" r="14" fill={S("#4ADE80")} stroke={S("#16A34A")} strokeWidth="2.5" />
          <circle cx="32" cy="31" r="8.5" fill="#FFFFFF" />
          <circle cx="68" cy="31" r="8.5" fill="#FFFFFF" />
          <circle cx="32" cy="31" r="5" fill={S("#1E293B")} />
          <circle cx="30.5" cy="29.4" r="2" fill="#FFFFFF" />
          <circle cx="68" cy="31" r="5" fill={S("#1E293B")} />
          <circle cx="66.5" cy="29.4" r="2" fill="#FFFFFF" />
          {/* Plump happy head & belly */}
          <ellipse cx="50" cy="56" rx="34" ry="24" fill={S("#4ADE80")} stroke={S("#16A34A")} strokeWidth="2.5" />
          <ellipse cx="50" cy="65" rx="22" ry="12" fill={S("#DCFCE7")} />
          {/* Cute rosy cheeks */}
          <ellipse cx="26" cy="55" rx="6" ry="3.8" fill={S("#FB7185")} opacity="0.6" />
          <ellipse cx="74" cy="55" rx="6" ry="3.8" fill={S("#FB7185")} opacity="0.6" />
          {/* Big friendly smile */}
          <circle cx="44" cy="48" r="2" fill={S("#15803D")} />
          <circle cx="56" cy="48" r="2" fill={S("#15803D")} />
          <path d="M30 58 Q50 72 70 58" fill="none" stroke={S("#14532D")} strokeWidth="3.2" strokeLinecap="round" />
        </g>
      );
    case "owl":
      return (
        <g>
          {/* Ear tufts */}
          <path d="M26 30 L22 14 L38 24 Z" fill={S("#7C2D12")} />
          <path d="M74 30 L78 14 L62 24 Z" fill={S("#7C2D12")} />
          {/* Plump body */}
          <ellipse cx="50" cy="56" rx="30" ry="31" fill={S("#B45309")} />
          {/* Wings */}
          <ellipse cx="22" cy="58" rx="9" ry="18" transform="rotate(12 22 58)" fill={S("#7C2D12")} />
          <ellipse cx="78" cy="58" rx="9" ry="18" transform="rotate(-12 78 58)" fill={S("#7C2D12")} />
          {/* Cream speckled belly */}
          <ellipse cx="50" cy="64" rx="20" ry="18" fill={S("#FEF3C7")} />
          <path d="M40 60 Q43 64 46 60 M54 60 Q57 64 60 60 M47 69 Q50 73 53 69" stroke={S("#D97706")} strokeWidth="2.4" strokeLinecap="round" fill="none" />
          {/* Huge wise eyes */}
          <circle cx="38" cy="41" r="12" fill={S("#FFFBEB")} stroke={S("#7C2D12")} strokeWidth="2.5" />
          <circle cx="62" cy="41" r="12" fill={S("#FFFBEB")} stroke={S("#7C2D12")} strokeWidth="2.5" />
          <circle cx="38" cy="41" r="6" fill={S("#1E293B")} />
          <circle cx="36" cy="39" r="2.2" fill="#FFFFFF" />
          <circle cx="62" cy="41" r="6" fill={S("#1E293B")} />
          <circle cx="60" cy="39" r="2.2" fill="#FFFFFF" />
          {/* Golden beak & feet */}
          <polygon points="45,48 55,48 50,57" fill={S("#F59E0B")} />
          <path d="M38 85 L34 90 M38 85 L38 90 M38 85 L42 90 M62 85 L58 90 M62 85 L62 90 M62 85 L66 90" stroke={S("#F59E0B")} strokeWidth="3.2" strokeLinecap="round" />
        </g>
      );
    case "sheep":
      return (
        <g>
          {/* Little dark legs */}
          <rect x="34" y="68" width="7" height="16" rx="3.5" fill={S("#475569")} />
          <rect x="59" y="68" width="7" height="16" rx="3.5" fill={S("#475569")} />
          {/* Fluffy cloud wool */}
          <circle cx="31" cy="46" r="16" fill={S("#F1F5F9")} stroke={S("#CBD5E1")} strokeWidth="2" />
          <circle cx="69" cy="46" r="16" fill={S("#F1F5F9")} stroke={S("#CBD5E1")} strokeWidth="2" />
          <circle cx="38" cy="31" r="15" fill={S("#FFFFFF")} stroke={S("#CBD5E1")} strokeWidth="2" />
          <circle cx="62" cy="31" r="15" fill={S("#FFFFFF")} stroke={S("#CBD5E1")} strokeWidth="2" />
          <circle cx="50" cy="27" r="16" fill={S("#FFFFFF")} />
          <circle cx="50" cy="58" r="22" fill={S("#F8FAFC")} stroke={S("#CBD5E1")} strokeWidth="2" />
          {/* Droopy ears */}
          <ellipse cx="29" cy="49" rx="9" ry="5" transform="rotate(-15 29 49)" fill={S("#475569")} />
          <ellipse cx="71" cy="49" rx="9" ry="5" transform="rotate(15 71 49)" fill={S("#475569")} />
          {/* Cute dark face */}
          <ellipse cx="50" cy="53" rx="15.5" ry="17.5" fill={S("#334155")} />
          <ellipse cx="50" cy="41" rx="11" ry="6" fill={S("#FFFFFF")} />
          {/* Big friendly eyes */}
          <circle cx="44" cy="50" r="4" fill="#FFFFFF" />
          <circle cx="44" cy="50" r="2.2" fill={S("#0F172A")} />
          <circle cx="56" cy="50" r="4" fill="#FFFFFF" />
          <circle cx="56" cy="50" r="2.2" fill={S("#0F172A")} />
          {/* Rosy cheeks & gentle smile */}
          <ellipse cx="39" cy="57" rx="3.5" ry="2.2" fill={S("#FB7185")} opacity="0.65" />
          <ellipse cx="61" cy="57" rx="3.5" ry="2.2" fill={S("#FB7185")} opacity="0.65" />
          <path d="M46 60 Q50 64 54 60" fill="none" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      );
    case "camel":
      return (
        <g>
          <rect x="28" y="56" width="8" height="26" rx="4" fill={S("#D97706")} />
          <rect x="62" y="56" width="8" height="26" rx="4" fill={S("#D97706")} />
          <path d="M24 58 C24 38 40 28 50 42 C60 28 70 42 70 58 Z" fill={S("#F59E0B")} />
          <path d="M68 54 Q80 44 80 30" stroke={S("#F59E0B")} strokeWidth="10" strokeLinecap="round" fill="none" />
          <circle cx="82" cy="28" r="9" fill={S("#F59E0B")} />
        </g>
      );
    case "car":
      return (
        <g>
          <path d="M24 50 L34 30 L66 30 L76 50 Z" fill={S("#38BDF8")} />
          <rect x="14" y="48" width="72" height="24" rx="10" fill={S("#EF4444")} />
          <circle cx="30" cy="74" r="10" fill={S("#1E293B")} />
          <circle cx="70" cy="74" r="10" fill={S("#1E293B")} />
          <circle cx="30" cy="74" r="4" fill={L("#CBD5E1")} />
          <circle cx="70" cy="74" r="4" fill={L("#CBD5E1")} />
        </g>
      );
    case "boat":
      return (
        <g>
          <path d="M48 16 L48 56 L76 52 Z" fill={S("#FDE047")} />
          <path d="M46 22 L46 56 L26 52 Z" fill={S("#FB7185")} />
          <path d="M16 58 L84 58 L72 78 L28 78 Z" fill={S("#92400E")} />
          <path d="M12 82 Q30 76 50 82 Q70 88 88 82" fill="none" stroke={S("#38BDF8")} strokeWidth="5" strokeLinecap="round" />
        </g>
      );
    case "plane":
      return (
        <g>
          <path d="M14 52 L84 44 C90 44 92 52 84 56 L22 60 Z" fill={S("#3B82F6")} />
          <path d="M42 46 L56 20 L66 20 L56 46 Z" fill={L("#93C5FD")} />
          <path d="M40 56 L54 80 L64 80 L54 56 Z" fill={L("#93C5FD")} />
          <path d="M16 52 L10 34 L22 34 L26 52 Z" fill={S("#EF4444")} />
        </g>
      );
    case "bus":
      return (
        <g>
          <rect x="14" y="28" width="72" height="44" rx="12" fill={S("#FACC15")} />
          <rect x="22" y="36" width="22" height="16" rx="4" fill={L("#BAE6FD")} />
          <rect x="50" y="36" width="24" height="16" rx="4" fill={L("#BAE6FD")} />
          <circle cx="30" cy="74" r="9" fill={S("#1E293B")} />
          <circle cx="70" cy="74" r="9" fill={S("#1E293B")} />
        </g>
      );
    case "train":
      return (
        <g>
          <rect x="20" y="32" width="60" height="38" rx="10" fill={S("#10B981")} />
          <rect x="56" y="20" width="22" height="22" rx="5" fill={S("#059669")} />
          <rect x="26" y="18" width="12" height="16" rx="3" fill={S("#334155")} />
          <circle cx="32" cy="74" r="9" fill={S("#1E293B")} />
          <circle cx="66" cy="74" r="9" fill={S("#1E293B")} />
        </g>
      );
    case "sun":
      return (
        <g>
          <circle cx="50" cy="50" r="24" fill={S("#FACC15")} />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <line
              key={deg}
              x1="50"
              y1="14"
              x2="50"
              y2="22"
              stroke={S("#F59E0B")}
              strokeWidth="6"
              strokeLinecap="round"
              transform={`rotate(${deg} 50 50)`}
            />
          ))}
        </g>
      );
    case "moon":
      return (
        <g>
          <path d="M62 20 C36 22 26 50 38 70 C50 86 76 80 82 62 C66 68 48 56 48 40 C48 30 54 24 62 20Z" fill={S("#FDE047")} />
        </g>
      );
    case "cloud":
      return (
        <g>
          <circle cx="36" cy="54" r="18" fill={S("#E2E8F0")} />
          <circle cx="54" cy="44" r="22" fill={S("#F8FAFC")} />
          <circle cx="70" cy="56" r="16" fill={S("#F1F5F9")} />
          <rect x="24" y="54" width="56" height="18" rx="9" fill={S("#F8FAFC")} />
        </g>
      );
    case "rain":
      return (
        <g>
          <circle cx="36" cy="40" r="16" fill={S("#94A3B8")} />
          <circle cx="56" cy="34" r="19" fill={S("#CBD5E1")} />
          <rect x="26" y="40" width="48" height="16" rx="8" fill={S("#CBD5E1")} />
          {[36, 50, 64].map((x) => (
            <path key={x} d={`M${x} 62 L${x - 4} 78`} stroke={S("#38BDF8")} strokeWidth="5" strokeLinecap="round" />
          ))}
        </g>
      );
    case "snow":
      return (
        <g>
          {[0, 60, 120].map((deg) => (
            <line
              key={deg}
              x1="50"
              y1="18"
              x2="50"
              y2="82"
              stroke={S("#38BDF8")}
              strokeWidth="7"
              strokeLinecap="round"
              transform={`rotate(${deg} 50 50)`}
            />
          ))}
          <circle cx="50" cy="50" r="10" fill={L("#BAE6FD")} />
        </g>
      );
    case "rainbow":
      return (
        <g fill="none" strokeWidth="7" strokeLinecap="round">
          <path d="M16 70 A34 34 0 0 1 84 70" stroke={S("#EF4444")} />
          <path d="M23 70 A27 27 0 0 1 77 70" stroke={S("#FACC15")} />
          <path d="M30 70 A20 20 0 0 1 70 70" stroke={S("#22C55E")} />
          <path d="M37 70 A13 13 0 0 1 63 70" stroke={S("#3B82F6")} />
        </g>
      );
    case "tree":
      return (
        <g>
          <rect x="43" y="54" width="14" height="32" rx="5" fill={S("#92400E")} />
          <circle cx="36" cy="46" r="18" fill={S("#16A34A")} />
          <circle cx="64" cy="46" r="18" fill={S("#16A34A")} />
          <circle cx="50" cy="30" r="22" fill={S("#22C55E")} />
        </g>
      );
    case "flower":
    case "sunflower":
      return (
        <g>
          <rect x="46" y="54" width="8" height="32" rx="4" fill={S("#16A34A")} />
          {[0, 60, 120, 180, 240, 300].map((deg) => (
            <ellipse
              key={deg}
              cx="50"
              cy="22"
              rx="10"
              ry="14"
              fill={S(key === "sunflower" ? "#FACC15" : "#F472B6")}
              transform={`rotate(${deg} 50 40)`}
            />
          ))}
          <circle cx="50" cy="40" r="13" fill={S("#78350F")} />
        </g>
      );
    case "seed":
      return (
        <g>
          <path d="M50 22 C32 36 32 76 50 82 C68 76 68 36 50 22Z" fill={S("#92400E")} />
          <ellipse cx="44" cy="46" rx="5" ry="12" fill={L("#D97706")} opacity="0.6" />
        </g>
      );
    case "sprout":
      return (
        <g>
          <rect x="47" y="42" width="6" height="40" rx="3" fill={S("#16A34A")} />
          <ellipse cx="36" cy="40" rx="14" ry="8" transform="rotate(-24 36 40)" fill={S("#22C55E")} />
          <ellipse cx="64" cy="36" rx="14" ry="8" transform="rotate(24 64 36)" fill={S("#4ADE80")} />
        </g>
      );
    case "plant":
    case "leaf":
      return (
        <g>
          <path d="M26 76 C26 36 62 18 78 24 C78 58 56 80 26 76Z" fill={S("#22C55E")} />
          <path d="M24 78 L66 36" stroke={L("#DCFCE7")} strokeWidth="4" strokeLinecap="round" />
        </g>
      );
    case "circle":
      return <circle cx="50" cy="50" r="32" fill={S("#3B82F6")} />;
    case "circle-outline":
      return <circle cx="50" cy="50" r="30" fill="none" stroke={S("#3B82F6")} strokeWidth="8" />;
    case "square":
      return <rect x="18" y="18" width="64" height="64" rx="10" fill={S("#EF4444")} />;
    case "square-outline":
      return <rect x="20" y="20" width="60" height="60" rx="10" fill="none" stroke={S("#EF4444")} strokeWidth="8" />;
    case "triangle":
      return <polygon points="50,16 84,80 16,80" fill={S("#F59E0B")} strokeLinejoin="round" />;
    case "triangle-outline":
      return <polygon points="50,18 82,78 18,78" fill="none" stroke={S("#F59E0B")} strokeWidth="8" strokeLinejoin="round" />;
    case "diamond":
      return <polygon points="50,14 84,50 50,86 16,50" fill={S("#22C55E")} />;
    case "star":
      return (
        <polygon
          points="50,12 61,36 88,39 68,57 73,84 50,70 27,84 32,57 12,39 39,36"
          fill={S("#FACC15")}
          stroke={S("#F59E0B")}
          strokeWidth="3"
          strokeLinejoin="round"
        />
      );
    case "rectangle":
      return <rect x="12" y="28" width="76" height="44" rx="8" fill={S("#F59E0B")} />;
    case "cube":
    case "dice":
      return (
        <g>
          {/* Top bright face */}
          <polygon points="50,14 82,30 50,46 18,30" fill={L("#93C5FD")} stroke={S("#1D4ED8")} strokeWidth="2.5" strokeLinejoin="round" />
          {/* Left mid face */}
          <polygon points="18,30 50,46 50,84 18,68" fill={S("#3B82F6")} stroke={S("#1D4ED8")} strokeWidth="2.5" strokeLinejoin="round" />
          {/* Right darker face */}
          <polygon points="82,30 50,46 50,84 82,68" fill={S("#2563EB")} stroke={S("#1D4ED8")} strokeWidth="2.5" strokeLinejoin="round" />
          {key === "dice" ? (
            <g fill={L("#FFFFFF")}>
              <circle cx="50" cy="30" r="3.5" />
              <circle cx="30" cy="48" r="3" />
              <circle cx="38" cy="64" r="3" />
              <circle cx="66" cy="57" r="3.5" />
            </g>
          ) : null}
        </g>
      );
    case "sphere":
    case "ball":
      return (
        <g>
          <circle cx="50" cy="50" r="33" fill={S("#EF4444")} />
          <ellipse cx="40" cy="36" rx="14" ry="10" transform="rotate(-22 40 36)" fill={L("#FCA5A5")} opacity="0.7" />
          <circle cx="36" cy="33" r="5" fill={L("#FFFFFF")} opacity="0.8" />
          <path d="M22 62 Q50 78 78 62" fill="none" stroke={S("#B91C1C")} strokeWidth="3" opacity="0.45" />
        </g>
      );
    case "cylinder":
      return (
        <g>
          <path d="M26 28 V70 C26 78 74 78 74 70 V28 Z" fill={S("#10B981")} stroke={S("#047857")} strokeWidth="2.5" />
          <ellipse cx="50" cy="28" rx="24" ry="9" fill={L("#6EE7B7")} stroke={S("#047857")} strokeWidth="2.5" />
          <rect x="31" y="37" width="8" height="28" rx="4" fill={L("#A7F3D0")} opacity="0.5" />
        </g>
      );
    case "cone":
    case "party-hat":
      return (
        <g>
          <path d="M50 14 L22 74 C22 81 78 81 78 74 Z" fill={S("#A855F7")} stroke={S("#7E22CE")} strokeWidth="2.5" strokeLinejoin="round" />
          <ellipse cx="50" cy="74" rx="28" ry="8" fill={S("#9333EA")} stroke={S("#7E22CE")} strokeWidth="2.5" />
          <circle cx="50" cy="14" r="5" fill={L("#FDE047")} />
          <path d="M36 46 Q50 54 64 46" fill="none" stroke={L("#FDE047")} strokeWidth="3.5" strokeLinecap="round" />
        </g>
      );
    case "grapes":
      return (
        <g>
          <path d="M50 16 L54 28" stroke={S("#15803D")} strokeWidth="5" strokeLinecap="round" />
          <ellipse cx="42" cy="20" rx="10" ry="6" fill={S("#22C55E")} />
          <circle cx="38" cy="40" r="10" fill={S("#8B5CF6")} />
          <circle cx="62" cy="40" r="10" fill={S("#8B5CF6")} />
          <circle cx="50" cy="42" r="10" fill={L("#A78BFA")} />
          <circle cx="44" cy="58" r="10" fill={S("#7C3AED")} />
          <circle cx="56" cy="58" r="10" fill={S("#7C3AED")} />
          <circle cx="50" cy="74" r="10" fill={S("#6D28D9")} />
        </g>
      );
    case "lemon":
      return (
        <g>
          <ellipse cx="50" cy="54" rx="30" ry="22" fill={S("#FACC15")} />
          <circle cx="20" cy="54" r="5" fill={S("#FACC15")} />
          <circle cx="80" cy="54" r="5" fill={S("#FACC15")} />
          <ellipse cx="42" cy="44" rx="10" ry="5" fill={L("#FEF08A")} />
        </g>
      );
    case "milk":
      return (
        <g>
          <polygon points="32,26 68,26 62,82 38,82" fill={L("#F8FAFC")} stroke={S("#94A3B8")} strokeWidth="3" strokeLinejoin="round" />
          <polygon points="34,38 66,38 62,80 38,80" fill={L("#E0F2FE")} />
          <ellipse cx="50" cy="26" rx="18" ry="5" fill={L("#FFFFFF")} stroke={S("#94A3B8")} strokeWidth="2.5" />
        </g>
      );
    case "earth":
      return (
        <g>
          <circle cx="50" cy="50" r="34" fill={S("#0EA5E9")} />
          <path d="M30 32 Q46 28 50 42 Q42 54 32 48 Z" fill={S("#22C55E")} />
          <path d="M56 38 Q74 42 70 60 Q58 64 52 52 Z" fill={S("#16A34A")} />
          <circle cx="38" cy="68" r="7" fill={S("#22C55E")} />
          <ellipse cx="38" cy="30" rx="12" ry="5" fill={L("#FFFFFF")} opacity="0.45" />
        </g>
      );
    case "mars":
      return (
        <g>
          <circle cx="50" cy="50" r="32" fill={S("#EA580C")} />
          <circle cx="38" cy="40" r="7" fill={S("#C2410C")} />
          <circle cx="62" cy="58" r="9" fill={S("#C2410C")} />
          <ellipse cx="38" cy="30" rx="10" ry="4" fill={L("#FDBA74")} opacity="0.6" />
        </g>
      );
    case "saturn":
    case "planet":
      return (
        <g>
          <circle cx="50" cy="50" r="24" fill={S("#F59E0B")} />
          <ellipse cx="50" cy="52" rx="44" ry="12" transform="rotate(-18 50 52)" fill="none" stroke={L("#FDE68A")} strokeWidth="7" />
          <ellipse cx="50" cy="52" rx="44" ry="12" transform="rotate(-18 50 52)" fill="none" stroke={S("#D97706")} strokeWidth="2.5" />
        </g>
      );
    case "peacock":
      return (
        <g>
          <circle cx="50" cy="46" r="34" fill={S("#10B981")} opacity="0.88" />
          <circle cx="30" cy="34" r="5" fill={S("#2563EB")} />
          <circle cx="50" cy="24" r="5" fill={S("#2563EB")} />
          <circle cx="70" cy="34" r="5" fill={S("#2563EB")} />
          <ellipse cx="50" cy="64" rx="13" ry="20" fill={S("#1D4ED8")} />
          <circle cx="50" cy="42" r="10" fill={S("#2563EB")} />
          <polygon points="50,44 58,46 50,50" fill={S("#F59E0B")} />
        </g>
      );
    case "parrot":
      return (
        <g>
          <ellipse cx="50" cy="56" rx="18" ry="24" fill={S("#22C55E")} />
          <circle cx="50" cy="34" r="15" fill={S("#16A34A")} />
          <path d="M62 32 C74 32 74 44 62 42 Z" fill={S("#EF4444")} />
          <circle cx="54" cy="31" r="3" fill={S("#1E293B")} />
        </g>
      );
    case "owl":
      return (
        <g>
          <ellipse cx="50" cy="54" rx="26" ry="28" fill={S("#B45309")} />
          <ellipse cx="50" cy="62" rx="16" ry="18" fill={L("#FEF3C7")} />
          <circle cx="40" cy="42" r="10" fill={L("#FFFFFF")} />
          <circle cx="60" cy="42" r="10" fill={L("#FFFFFF")} />
          <circle cx="40" cy="42" r="4.5" fill={S("#1E293B")} />
          <circle cx="60" cy="42" r="4.5" fill={S("#1E293B")} />
          <polygon points="46,48 54,48 50,56" fill={S("#F59E0B")} />
        </g>
      );
    case "auto":
      return (
        <g>
          <path d="M22 68 V42 C22 26 42 22 62 24 L76 46 V68 Z" fill={S("#16A34A")} />
          <rect x="18" y="54" width="60" height="16" rx="6" fill={S("#FACC15")} />
          <rect x="44" y="30" width="20" height="18" rx="4" fill={L("#E0F2FE")} />
          <circle cx="30" cy="74" r="9" fill={S("#1E293B")} />
          <circle cx="68" cy="74" r="9" fill={S("#1E293B")} />
        </g>
      );
    case "khanjari":
      return (
        <g>
          <circle cx="50" cy="50" r="30" fill={S("#F59E0B")} stroke={S("#92400E")} strokeWidth="7" />
          <circle cx="50" cy="50" r="22" fill={L("#FEF3C7")} />
          <circle cx="24" cy="34" r="5" fill={L("#CBD5E1")} />
          <circle cx="76" cy="34" r="5" fill={L("#CBD5E1")} />
          <circle cx="24" cy="66" r="5" fill={L("#CBD5E1")} />
          <circle cx="76" cy="66" r="5" fill={L("#CBD5E1")} />
        </g>
      );
    case "palette":
      return (
        <g>
          <path d="M50 18 C28 18 16 34 16 52 C16 70 30 82 48 82 C58 82 60 72 56 66 C52 60 64 56 74 56 C84 56 86 44 82 34 C76 22 64 18 50 18 Z" fill={L("#FEF3C7")} stroke={S("#D97706")} strokeWidth="3" />
          <circle cx="34" cy="40" r="6" fill={S("#EF4444")} />
          <circle cx="50" cy="30" r="6" fill={S("#FACC15")} />
          <circle cx="66" cy="38" r="6" fill={S("#3B82F6")} />
          <circle cx="34" cy="60" r="6" fill={S("#22C55E")} />
        </g>
      );
    case "scale":
      return (
        <g>
          <rect x="46" y="28" width="8" height="48" rx="4" fill={S("#64748B")} />
          <rect x="30" y="72" width="40" height="10" rx="5" fill={S("#475569")} />
          <rect x="18" y="30" width="64" height="6" rx="3" fill={S("#F59E0B")} />
          <path d="M16 52 H34 L25 64 Z" fill={S("#38BDF8")} />
          <path d="M66 52 H84 L75 64 Z" fill={S("#38BDF8")} />
          <line x1="25" y1="36" x2="25" y2="52" stroke={S("#64748B")} strokeWidth="3" />
          <line x1="75" y1="36" x2="75" y2="52" stroke={S("#64748B")} strokeWidth="3" />
        </g>
      );
    case "bag":
    case "tiffin":
      return (
        <g>
          <path d="M38 26 C38 16 62 16 62 26" fill="none" stroke={S("#EA580C")} strokeWidth="6" strokeLinecap="round" />
          <rect x="22" y="28" width="56" height="52" rx="14" fill={S("#F97316")} />
          <rect x="28" y="46" width="44" height="24" rx="8" fill={L("#FDBA74")} />
        </g>
      );
    case "clock":
      return (
        <g>
          <circle cx="50" cy="50" r="34" fill={L("#FFFDF7")} stroke={S("#0284C7")} strokeWidth="6" />
          <circle cx="50" cy="50" r="4" fill={S("#1E293B")} />
          <line x1="50" y1="50" x2="50" y2="28" stroke={S("#1E293B")} strokeWidth="4.5" strokeLinecap="round" />
          <line x1="50" y1="50" x2="66" y2="54" stroke={S("#EF4444")} strokeWidth="4" strokeLinecap="round" />
        </g>
      );
    case "recycle":
      return (
        <g>
          <circle cx="50" cy="50" r="32" fill={S("#10B981")} />
          <path d="M50 28 L66 54 H34 Z" fill="none" stroke={L("#FFFFFF")} strokeWidth="5.5" strokeLinejoin="round" />
        </g>
      );
    case "heart":
      return (
        <path
          d="M50 82 C20 62 16 40 28 28 C38 18 50 28 50 34 C50 28 62 18 72 28 C84 40 80 62 50 82 Z"
          fill={S("#F43F5E")}
        />
      );
    case "hand":
      return (
        <g>
          <rect x="30" y="42" width="40" height="36" rx="14" fill={S("#FBBF24")} />
          <rect x="31" y="20" width="8" height="26" rx="4" fill={S("#FBBF24")} />
          <rect x="42" y="16" width="8" height="30" rx="4" fill={S("#FBBF24")} />
          <rect x="53" y="18" width="8" height="28" rx="4" fill={S("#FBBF24")} />
          <rect x="64" y="26" width="8" height="24" rx="4" fill={S("#FBBF24")} />
        </g>
      );
    case "stethoscope":
      return (
        <g>
          <path d="M30 24 V48 C30 64 62 64 62 48 V24" fill="none" stroke={S("#0284C7")} strokeWidth="6" strokeLinecap="round" />
          <path d="M46 60 V72 C46 80 68 80 72 68" fill="none" stroke={S("#0284C7")} strokeWidth="5" strokeLinecap="round" />
          <circle cx="74" cy="64" r="9" fill={S("#94A3B8")} stroke={S("#334155")} strokeWidth="3" />
        </g>
      );
    case "crayon":
    case "brush":
      return (
        <g transform="rotate(-30 50 50)">
          <rect x="40" y="28" width="20" height="54" rx="4" fill={S("#EC4899")} />
          <polygon points="40,28 60,28 50,10" fill={S("#F43F5E")} />
          <rect x="40" y="42" width="20" height="6" fill={S("#1E293B")} opacity="0.25" />
          <rect x="40" y="64" width="20" height="6" fill={S("#1E293B")} opacity="0.25" />
        </g>
      );
    case "blocks":
      return (
        <g>
          <rect x="20" y="54" width="28" height="28" rx="5" fill={S("#EF4444")} />
          <rect x="52" y="54" width="28" height="28" rx="5" fill={S("#3B82F6")} />
          <rect x="36" y="24" width="28" height="28" rx="5" fill={S("#FACC15")} />
        </g>
      );
    case "traffic-light":
      return (
        <g>
          <rect x="34" y="14" width="32" height="72" rx="12" fill={S("#1E293B")} />
          <circle cx="50" cy="30" r="8" fill={S("#EF4444")} />
          <circle cx="50" cy="50" r="8" fill={S("#FACC15")} />
          <circle cx="50" cy="70" r="8" fill={S("#22C55E")} />
        </g>
      );
    case "bed":
      return (
        <g>
          <rect x="16" y="48" width="68" height="26" rx="6" fill={S("#60A5FA")} />
          <rect x="16" y="34" width="12" height="48" rx="4" fill={S("#92400E")} />
          <rect x="28" y="40" width="22" height="12" rx="6" fill={L("#FFFFFF")} />
          <rect x="74" y="54" width="10" height="28" rx="4" fill={S("#92400E")} />
        </g>
      );
    case "shop":
      return (
        <g>
          <polygon points="16,38 84,38 78,22 22,22" fill={S("#F97316")} />
          <rect x="22" y="38" width="56" height="44" rx="4" fill={L("#FEF3C7")} />
          <rect x="34" y="48" width="32" height="22" rx="4" fill={S("#38BDF8")} />
        </g>
      );
    case "brain":
      return (
        <g>
          <circle cx="38" cy="48" r="20" fill={S("#F472B6")} />
          <circle cx="62" cy="48" r="20" fill={S("#EC4899")} />
          <circle cx="50" cy="36" r="16" fill={S("#F472B6")} />
        </g>
      );
    case "trophy":
      return (
        <g>
          <path d="M28 22 H72 V42 C72 58 60 66 50 66 C40 66 28 58 28 42 Z" fill={S("#FACC15")} />
          <rect x="45" y="64" width="10" height="14" fill={S("#F59E0B")} />
          <rect x="34" y="76" width="32" height="8" rx="4" fill={S("#D97706")} />
        </g>
      );
    case "suitcase":
      return (
        <g>
          <path d="M40 28 V20 H60 V28" fill="none" stroke={S("#475569")} strokeWidth="5" />
          <rect x="20" y="28" width="60" height="50" rx="10" fill={S("#0EA5E9")} />
          <rect x="32" y="28" width="8" height="50" fill={S("#FACC15")} />
          <rect x="60" y="28" width="8" height="50" fill={S("#FACC15")} />
        </g>
      );
    case "basket":
    case "fruit-basket":
      return (
        <g>
          <path d="M28 42 Q50 14 72 42" fill="none" stroke={S("#B45309")} strokeWidth="7" strokeLinecap="round" />
          <path d="M18 44 L82 44 L72 82 L28 82 Z" fill={S("#D97706")} />
          <rect x="15" y="40" width="70" height="10" rx="5" fill={S("#B45309")} />
        </g>
      );
    case "veggie-basket":
      return (
        <g>
          <path d="M28 42 Q50 14 72 42" fill="none" stroke={S("#15803D")} strokeWidth="7" strokeLinecap="round" />
          <path d="M18 44 L82 44 L72 82 L28 82 Z" fill={S("#22C55E")} />
          <rect x="15" y="40" width="70" height="10" rx="5" fill={S("#16A34A")} />
        </g>
      );
    case "plate":
      return (
        <g>
          <circle cx="50" cy="50" r="34" fill={S("#F8FAFC")} stroke={S("#CBD5E1")} strokeWidth="5" />
          <circle cx="50" cy="50" r="22" fill={L("#F1F5F9")} />
        </g>
      );
    case "pot":
      return (
        <g>
          <ellipse cx="50" cy="36" rx="28" ry="10" fill={S("#475569")} />
          <path d="M22 36 C20 74 34 84 50 84 C66 84 80 74 78 36 Z" fill={S("#64748B")} />
        </g>
      );
    case "magnet":
      return (
        <g>
          <path d="M28 24 V54 C28 76 72 76 72 54 V24" fill="none" stroke={S("#EF4444")} strokeWidth="16" strokeLinecap="butt" />
          <rect x="20" y="20" width="16" height="12" fill={L("#CBD5E1")} />
          <rect x="64" y="20" width="16" height="12" fill={L("#CBD5E1")} />
        </g>
      );
    case "key":
      return (
        <g>
          <circle cx="34" cy="48" r="16" fill="none" stroke={S("#F59E0B")} strokeWidth="8" />
          <path d="M48 48 H84 M70 48 V62 M82 48 V62" stroke={S("#F59E0B")} strokeWidth="8" strokeLinecap="round" />
        </g>
      );
    case "paperclip":
      return (
        <path
          d="M36 68 V34 C36 22 64 22 64 34 V68 C64 78 42 78 42 68 V40 C42 32 56 32 56 40 V62"
          fill="none"
          stroke={S("#64748B")}
          strokeWidth="6"
          strokeLinecap="round"
        />
      );
    case "nail":
      return (
        <g>
          <rect x="34" y="20" width="32" height="10" rx="4" fill={S("#64748B")} />
          <path d="M46 30 H54 V74 L50 86 L46 74 Z" fill={S("#94A3B8")} />
        </g>
      );
    case "scissors":
      return (
        <g>
          <circle cx="34" cy="68" r="12" fill="none" stroke={S("#EF4444")} strokeWidth="6" />
          <circle cx="66" cy="68" r="12" fill="none" stroke={S("#EF4444")} strokeWidth="6" />
          <path d="M40 58 L64 20 M60 58 L36 20" stroke={S("#94A3B8")} strokeWidth="7" strokeLinecap="round" />
        </g>
      );
    case "wood":
      return (
        <g>
          <rect x="18" y="34" width="64" height="34" rx="10" fill={S("#92400E")} />
          <ellipse cx="24" cy="51" rx="8" ry="17" fill={L("#D97706")} />
        </g>
      );
    case "paper":
    case "book":
      return (
        <g>
          <rect x="22" y="18" width="56" height="66" rx="8" fill={S("#FFFDF9")} stroke={S("#3B82F6")} strokeWidth="5" />
          <path d="M34 36 H66 M34 50 H66 M34 64 H54" stroke={S("#94A3B8")} strokeWidth="5" strokeLinecap="round" />
        </g>
      );
    case "diya":
      return (
        <g>
          <path d="M50 18 C40 32 42 42 50 44 C58 42 60 32 50 18Z" fill={S("#FACC15")} />
          <path d="M20 50 Q50 56 80 50 C76 74 62 80 50 80 C38 80 24 74 20 50Z" fill={S("#D97706")} />
        </g>
      );
    case "piano":
      return (
        <g>
          <rect x="14" y="28" width="72" height="48" rx="8" fill={S("#1E293B")} />
          <rect x="20" y="42" width="13" height="28" rx="3" fill="#FFFFFF" />
          <rect x="35" y="42" width="13" height="28" rx="3" fill="#FFFFFF" />
          <rect x="50" y="42" width="13" height="28" rx="3" fill="#FFFFFF" />
          <rect x="65" y="42" width="13" height="28" rx="3" fill="#FFFFFF" />
          <rect x="29" y="42" width="8" height="16" rx="2" fill="#0F172A" />
          <rect x="44" y="42" width="8" height="16" rx="2" fill="#0F172A" />
          <rect x="59" y="42" width="8" height="16" rx="2" fill="#0F172A" />
        </g>
      );
    case "drum":
      return (
        <g>
          <rect x="20" y="34" width="60" height="42" rx="10" fill={S("#EF4444")} />
          <ellipse cx="50" cy="34" rx="30" ry="11" fill={L("#FEF3C7")} stroke={S("#D97706")} strokeWidth="4" />
          <path d="M28 42 L42 74 M46 42 L60 74 M64 42 L74 70" stroke="#FDE047" strokeWidth="4" />
        </g>
      );
    case "trumpet":
      return (
        <g>
          <path d="M18 50 L62 42 L84 26 V74 L62 58 L18 50Z" fill={S("#FACC15")} />
          <rect x="34" y="34" width="6" height="14" rx="3" fill={S("#D97706")} />
          <rect x="44" y="34" width="6" height="14" rx="3" fill={S("#D97706")} />
        </g>
      );
    case "toy":
      return (
        <g>
          <circle cx="34" cy="34" r="11" fill={S("#D97706")} />
          <circle cx="66" cy="34" r="11" fill={S("#D97706")} />
          <circle cx="50" cy="48" r="22" fill={S("#F59E0B")} />
          <ellipse cx="50" cy="54" rx="10" ry="8" fill={L("#FDE68A")} />
          <circle cx="43" cy="44" r="3" fill={S("#1E293B")} />
          <circle cx="57" cy="44" r="3" fill={S("#1E293B")} />
          <circle cx="50" cy="51" r="3.5" fill={S("#1E293B")} />
        </g>
      );
    case "shirt":
      return (
        <g>
          <path d="M32 22 L14 36 L24 50 L32 44 V80 H68 V44 L76 50 L86 36 L68 22 Q50 32 32 22Z" fill={S("#3B82F6")} />
        </g>
      );
    case "box":
      return (
        <g>
          <rect x="20" y="34" width="60" height="46" rx="8" fill={S("#D97706")} />
          <path d="M16 34 L34 22 H66 L84 34 Z" fill={L("#F59E0B")} />
          <path d="M50 22 V80" stroke={S("#92400E")} strokeWidth="4" />
        </g>
      );
    case "house":
    case "school":
      return (
        <g>
          <polygon points="16,48 50,18 84,48" fill={S("#EF4444")} />
          <rect x="24" y="48" width="52" height="34" rx="6" fill={L("#FEF3C7")} />
          <rect x="43" y="58" width="14" height="24" rx="3" fill={S("#D97706")} />
        </g>
      );
    case "happy":
    case "smile":
      return (
        <g>
          <circle cx="50" cy="50" r="32" fill={S("#FDE047")} />
          <circle cx="38" cy="44" r="4.5" fill={S("#1E293B")} />
          <circle cx="62" cy="44" r="4.5" fill={S("#1E293B")} />
          <path d="M35 58 Q50 72 65 58" fill="none" stroke={S("#1E293B")} strokeWidth="5" strokeLinecap="round" />
        </g>
      );
    case "sad":
      return (
        <g>
          <circle cx="50" cy="50" r="32" fill={S("#BAE6FD")} />
          <circle cx="38" cy="44" r="4.5" fill={S("#1E293B")} />
          <circle cx="62" cy="44" r="4.5" fill={S("#1E293B")} />
          <path d="M36 65 Q50 55 64 65" fill="none" stroke={S("#1E293B")} strokeWidth="5" strokeLinecap="round" />
        </g>
      );
    case "surprised":
      return (
        <g>
          <circle cx="50" cy="50" r="32" fill={S("#FDBA74")} />
          <circle cx="38" cy="42" r="5" fill={S("#1E293B")} />
          <circle cx="62" cy="42" r="5" fill={S("#1E293B")} />
          <ellipse cx="50" cy="62" rx="7" ry="9" fill={S("#1E293B")} />
        </g>
      );
    case "tap":
    case "water":
      return (
        <g>
          <path d="M50 18 C32 42 26 56 26 66 C26 78 36 86 50 86 C64 86 74 78 74 66 C74 56 68 42 50 18Z" fill={S("#38BDF8")} />
          <ellipse cx="40" cy="58" rx="6" ry="10" transform="rotate(-15 40 58)" fill={L("#E0F2FE")} opacity="0.7" />
        </g>
      );
    case "soap":
      return (
        <g>
          <rect x="20" y="34" width="60" height="36" rx="16" fill={S("#F472B6")} />
          <circle cx="32" cy="24" r="7" fill={L("#E0F2FE")} />
          <circle cx="66" cy="22" r="5" fill={L("#E0F2FE")} />
        </g>
      );
    default:
      // Fallback soft rounded badge with glyph/icon (never raw unstyled box)
      return (
        <g>
          <rect x="14" y="14" width="72" height="72" rx="22" fill={S("#FFFFFF")} stroke={S("#E2E8F0")} strokeWidth="4" />
          <ellipse cx="36" cy="24" rx="14" ry="5" fill="#FFFFFF" opacity="0.7" />
          <text
            x="50"
            y="62"
            textAnchor="middle"
            fontSize={rawPicture.length > 2 ? "26" : "44"}
            fill={silhouette ? "#1E293B" : "#1E293B"}
            style={{ filter: silhouette ? "brightness(0)" : undefined }}
          >
            {rawPicture || "✦"}
          </text>
        </g>
      );
  }
}
