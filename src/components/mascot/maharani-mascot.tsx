"use client";

import { useId } from "react";
import { cn } from "@/lib/utils";

/**
 * Maharani Mart brand mascot — a friendly Indian Maharani (queen) in a royal
 * orange/red lehenga with purple accents, a gold crown, jewellery and a bindi.
 *
 * The SAME base face, crown, hair, outfit and proportions are reused for every
 * variant, so the character stays visually consistent across the whole app.
 * Variants only swap the arms/pose, the prop she holds and her expression.
 *
 * Gradient IDs are namespaced with useId() so multiple mascots can safely
 * appear on one page without SVG id collisions.
 */

export type MascotVariant =
  | "welcome"
  | "holding-parcel"
  | "holding-basket"
  | "waving"
  | "thinking"
  | "celebrating"
  | "sad"
  | "searching";

type Pose = "front" | "namaste" | "wave" | "up" | "chin" | "side";
type Prop = "parcel" | "basket" | "magnifier" | "none";
type Expression = "happy" | "thinking" | "sad" | "focused";

interface VariantConfig {
  arms: Pose;
  prop: Prop;
  expression: Expression;
  sparkles?: boolean;
}

const CONFIG: Record<MascotVariant, VariantConfig> = {
  welcome: { arms: "namaste", prop: "none", expression: "happy" },
  "holding-parcel": { arms: "front", prop: "parcel", expression: "happy" },
  "holding-basket": { arms: "front", prop: "basket", expression: "happy" },
  waving: { arms: "wave", prop: "none", expression: "happy" },
  thinking: { arms: "chin", prop: "none", expression: "thinking" },
  celebrating: { arms: "up", prop: "none", expression: "happy", sparkles: true },
  sad: { arms: "side", prop: "none", expression: "sad" },
  searching: { arms: "front", prop: "magnifier", expression: "focused" },
};

const ARM_SETS: Record<Pose, Array<{ from: [number, number]; to: [number, number] }>> = {
  front: [
    { from: [86, 168], to: [104, 196] },
    { from: [154, 168], to: [136, 196] },
  ],
  namaste: [
    { from: [86, 168], to: [116, 184] },
    { from: [154, 168], to: [124, 184] },
  ],
  wave: [
    { from: [86, 168], to: [82, 206] },
    { from: [154, 168], to: [188, 116] },
  ],
  up: [
    { from: [86, 168], to: [74, 96] },
    { from: [154, 168], to: [166, 96] },
  ],
  chin: [
    { from: [86, 168], to: [84, 206] },
    { from: [154, 168], to: [142, 120] },
  ],
  side: [
    { from: [86, 168], to: [82, 210] },
    { from: [154, 168], to: [158, 210] },
  ],
};

const SKIN = "#F6CBA6";
const SKIN_SHADOW = "#E9B488";
const HAIR = "#2C1B30";
const HAIR_HI = "#3D2742";
const DRESS = "#F97316";
const DRESS_HI = "#FB923C";
const DRESS_DK = "#EA580C";
const DUPATTA = "#7C3AED";
const DUPATTA_DK = "#6D28D9";
const GOLD = "#F6C544";
const GOLD_DK = "#E0A52E";
const GEM_PURPLE = "#7C3AED";
const GEM_RED = "#DC2626";
const BLUSH = "#F9A8D4";

function Eyes({ expression }: { expression: Expression }) {
  const lx = 103;
  const rx = 137;
  const eyeY = 90;
  const pupilY = expression === "thinking" ? 87 : 91;
  const rxWhite = expression === "focused" ? 5 : expression === "sad" ? 5 : 6;
  const ryWhite = expression === "focused" ? 4 : 6;

  const eye = (cx: number) => (
    <g>
      <ellipse cx={cx} cy={eyeY} rx={rxWhite} ry={ryWhite} fill="#FFFFFF" />
      <circle cx={cx} cy={pupilY} r={3.4} fill="#2B1B2E" />
      <circle cx={cx + 1.3} cy={pupilY - 1.3} r={1.2} fill="#FFFFFF" />
    </g>
  );

  return (
    <g>
      {eye(lx)}
      {eye(rx)}
      {expression === "sad" ? (
        <g stroke="#7A4A36" strokeWidth={2} strokeLinecap="round" fill="none">
          <path d="M95 80 Q103 76 111 80" />
          <path d="M129 80 Q137 76 145 80" />
        </g>
      ) : expression === "thinking" ? (
        <g stroke="#7A4A36" strokeWidth={2} strokeLinecap="round" fill="none">
          <path d="M95 78 Q103 73 111 78" />
          <path d="M129 82 Q137 80 145 84" />
        </g>
      ) : (
        <g stroke="#7A4A36" strokeWidth={2} strokeLinecap="round" fill="none">
          <path d="M95 79 Q103 75 111 79" />
          <path d="M129 79 Q137 75 145 79" />
        </g>
      )}
    </g>
  );
}

function Mouth({ expression }: { expression: Expression }) {
  if (expression === "sad") {
    return <path d="M108 113 Q120 105 132 113" stroke="#9A3B2E" strokeWidth={3} fill="none" strokeLinecap="round" />;
  }
  if (expression === "thinking" || expression === "focused") {
    return <path d="M112 114 Q120 117 128 114" stroke="#9A3B2E" strokeWidth={2.6} fill="none" strokeLinecap="round" />;
  }
  // happy — open friendly smile
  return (
    <g>
      <path d="M106 108 Q120 124 134 108 Q120 116 106 108 Z" fill="#9A2B2E" />
      <path d="M110 112 Q120 118 130 112 Q120 115 110 112 Z" fill="#F472B6" />
    </g>
  );
}

function Parcel() {
  return (
    <g className="mm-parcel-bob" style={{ transformOrigin: "120px 214px" }}>
      <rect x={86} y={188} width={68} height={56} rx={8} fill={DRESS} stroke={DRESS_DK} strokeWidth={2} />
      <path d="M86 200 H154" stroke={DUPATTA} strokeWidth={6} />
      <rect x={116} y={188} width={8} height={56} fill={DUPATTA} />
      <circle cx={120} cy={216} r={14} fill="#FFFFFF" stroke={GOLD} strokeWidth={2.5} />
      <text x={120} y={222} textAnchor="middle" fontSize={18} fontWeight={800} fill={DRESS_DK} fontFamily="system-ui">
        M
      </text>
      <path d="M120 188 L120 176 L112 184 M120 176 L128 184" stroke={GOLD} strokeWidth={3} fill="none" strokeLinecap="round" />
    </g>
  );
}

function Basket() {
  return (
    <g className="mm-parcel-bob" style={{ transformOrigin: "120px 214px" }}>
      <path d="M88 200 L152 200 L146 244 Q120 252 94 244 Z" fill="#C97B3B" stroke="#A85E22" strokeWidth={2} />
      <path d="M88 200 L152 200 L150 210 L90 210 Z" fill="#E0954F" />
      <g stroke="#A85E22" strokeWidth={1.5} opacity={0.7}>
        <path d="M100 204 V242" />
        <path d="M120 204 V246" />
        <path d="M140 204 V242" />
        <path d="M90 218 H150" />
        <path d="M92 232 H148" />
      </g>
      <circle cx={108} cy={198} r={11} fill="#F87171" />
      <circle cx={132} cy={196} r={11} fill="#34D399" />
      <circle cx={120} cy={190} r={11} fill="#FBBF24" />
    </g>
  );
}

function Magnifier() {
  return (
    <g style={{ transformOrigin: "150px 178px" }} className="mm-parcel-bob">
      <circle cx={150} cy={172} r={15} fill="#FFFFFF" stroke={GOLD} strokeWidth={4} />
      <circle cx={150} cy={172} r={10} fill="#DBEAFE" />
      <line x1={161} y1={183} x2={172} y2={194} stroke={GOLD_DK} strokeWidth={6} strokeLinecap="round" />
    </g>
  );
}

function Sparkles() {
  const star = (x: number, y: number, s: number) => (
    <path
      d={`M${x} ${y - s} L${x + s * 0.28} ${y - s * 0.28} L${x + s} ${y} L${x + s * 0.28} ${y + s * 0.28} L${x} ${y + s} L${x - s * 0.28} ${y + s * 0.28} L${x - s} ${y} L${x - s * 0.28} ${y - s * 0.28} Z`}
      fill={GOLD}
    />
  );
  return (
    <g className="mm-sparkle" fill={GOLD}>
      {star(58, 70, 7)}
      {star(186, 96, 9)}
      {star(70, 150, 5)}
      {star(178, 168, 6)}
    </g>
  );
}

export interface MaharaniMascotProps {
  variant?: MascotVariant;
  className?: string;
  /** Subtle idle float + prop/crown motion. Honors reduced-motion globally. */
  animate?: boolean;
  /** Soft circular backdrop behind the character. */
  halo?: boolean;
  /** Accessible label (defaults to a friendly description). */
  title?: string;
}

export function MaharaniMascot({
  variant = "welcome",
  className,
  animate = true,
  halo = false,
  title,
}: MaharaniMascotProps) {
  const uid = useId().replace(/[:]/g, "");
  const cfg = CONFIG[variant];
  const arms = ARM_SETS[cfg.arms];

  return (
    <svg
      viewBox="0 0 240 300"
      role="img"
      aria-label={title ?? "Maharani, the Maharani Mart mascot"}
      className={cn(animate && "mm-float", "h-full w-full", className)}
    >
      <defs>
        <linearGradient id={`${uid}-skin`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={SKIN} />
          <stop offset="100%" stopColor={SKIN_SHADOW} />
        </linearGradient>
        <linearGradient id={`${uid}-dress`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={DRESS_HI} />
          <stop offset="100%" stopColor={DRESS_DK} />
        </linearGradient>
        <linearGradient id={`${uid}-dup`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={DUPATTA} />
          <stop offset="100%" stopColor={DUPATTA_DK} />
        </linearGradient>
        <linearGradient id={`${uid}-crown`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={GOLD} />
          <stop offset="100%" stopColor={GOLD_DK} />
        </linearGradient>
      </defs>

      {halo ? <circle cx={120} cy={150} r={116} fill="#FFF7ED" /> : null}

      {/* Hair (back) */}
      <ellipse cx={120} cy={82} rx={56} ry={60} fill={HAIR} />
      <circle cx={120} cy={40} r={22} fill={HAIR} />
      {/* Flowers in hair */}
      <g>
        <circle cx={96} cy={48} r={6} fill="#FB7185" />
        <circle cx={96} cy={48} r={2.4} fill={GOLD} />
        <circle cx={146} cy={50} r={6} fill="#A855F7" />
        <circle cx={146} cy={50} r={2.4} fill={GOLD} />
      </g>

      {/* Neck */}
      <rect x={108} y={124} width={24} height={26} rx={10} fill={`url(#${uid}-skin)`} />
      <path d="M108 138 Q120 148 132 138" fill={SKIN_SHADOW} opacity={0.5} />

      {/* Body / lehenga */}
      <path
        d="M84 170 Q120 158 156 170 L172 288 Q120 300 68 288 Z"
        fill={`url(#${uid}-dress)`}
        stroke={DRESS_DK}
        strokeWidth={2}
      />
      {/* Dress hem + waist gold border */}
      <path d="M72 282 Q120 294 168 282" stroke={GOLD} strokeWidth={3} fill="none" />
      <path d="M84 170 Q120 158 156 170" stroke={GOLD} strokeWidth={3} fill="none" />
      {/* Dupatta drape */}
      <path d="M86 168 Q70 210 96 250 Q112 220 110 172 Z" fill={`url(#${uid}-dup)`} opacity={0.92} />
      <path d="M154 168 Q170 210 150 248 Q134 218 132 172 Z" fill={`url(#${uid}-dup)`} opacity={0.92} />

      {/* Arms */}
      {arms.map((a, i) => (
        <g key={i}>
          <line x1={a.from[0]} y1={a.from[1]} x2={a.to[0]} y2={a.to[1]} stroke={DRESS_DK} strokeWidth={22} strokeLinecap="round" />
          <line x1={a.from[0]} y1={a.from[1]} x2={a.to[0]} y2={a.to[1]} stroke={`url(#${uid}-dress)`} strokeWidth={14} strokeLinecap="round" />
          <circle cx={a.to[0]} cy={a.to[1]} r={12} fill={`url(#${uid}-skin)`} />
          <circle cx={a.to[0]} cy={a.to[1]} r={13} fill="none" stroke={GOLD} strokeWidth={2.5} />
        </g>
      ))}

      {/* Head */}
      <circle cx={120} cy={86} r={46} fill={`url(#${uid}-skin)`} />

      {/* Ears + earrings */}
      <circle cx={76} cy={92} r={7} fill={`url(#${uid}-skin)`} />
      <circle cx={164} cy={92} r={7} fill={`url(#${uid}-skin)`} />
      <g stroke={GOLD} strokeWidth={2.5} fill={GEM_RED}>
        <circle cx={76} cy={104} r={4} />
        <circle cx={164} cy={104} r={4} />
      </g>

      {/* Hair (front fringe) */}
      <path d="M76 78 Q84 44 120 42 Q156 44 164 78 Q150 60 120 60 Q90 60 76 78 Z" fill={HAIR} />
      <path d="M74 84 Q70 110 84 118 Q80 96 86 80 Z" fill={HAIR} />
      <path d="M166 84 Q170 110 156 118 Q160 96 154 80 Z" fill={HAIR} />
      <path d="M104 60 Q108 52 116 56" stroke={HAIR_HI} strokeWidth={3} fill="none" strokeLinecap="round" />

      {/* Crown */}
      <g className="mm-crown-shimmer">
        <path d="M96 56 L100 34 L112 48 L120 28 L128 48 L140 34 L144 56 Z" fill={`url(#${uid}-crown)`} stroke={GOLD_DK} strokeWidth={1.5} strokeLinejoin="round" />
        <rect x={94} y={54} width={52} height={9} rx={4} fill={`url(#${uid}-crown)`} stroke={GOLD_DK} strokeWidth={1.5} />
        <circle cx={120} cy={30} r={3.2} fill={GEM_PURPLE} />
        <circle cx={100} cy={36} r={2.6} fill={GEM_RED} />
        <circle cx={140} cy={36} r={2.6} fill={GEM_RED} />
        <circle cx={104} cy={58} r={2} fill={GEM_PURPLE} />
        <circle cx={120} cy={58} r={2} fill={GEM_PURPLE} />
        <circle cx={136} cy={58} r={2} fill={GEM_PURPLE} />
      </g>

      {/* Maang tikka */}
      <line x1={120} y1={58} x2={120} y2={70} stroke={GOLD} strokeWidth={2} />
      <circle cx={120} cy={72} r={3} fill={GEM_PURPLE} />

      {/* Face */}
      <Eyes expression={cfg.expression} />
      <Mouth expression={cfg.expression} />
      {/* Bindi */}
      <circle cx={120} cy={76} r={2.6} fill={GEM_RED} />
      {/* Blush */}
      <ellipse cx={98} cy={104} rx={7} ry={4} fill={BLUSH} opacity={0.55} />
      <ellipse cx={142} cy={104} rx={7} ry={4} fill={BLUSH} opacity={0.55} />

      {/* Necklace */}
      <path d="M100 150 Q120 166 140 150" stroke={GOLD} strokeWidth={3} fill="none" />
      <circle cx={120} cy={160} r={4} fill={GEM_PURPLE} stroke={GOLD} strokeWidth={1.5} />

      {/* Prop */}
      {cfg.prop === "parcel" ? <Parcel /> : null}
      {cfg.prop === "basket" ? <Basket /> : null}
      {cfg.prop === "magnifier" ? <Magnifier /> : null}

      {cfg.sparkles ? <Sparkles /> : null}
    </svg>
  );
}
