import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import ValidatorCore from "./validator-core";
import { buildFormula, needsFivePlusChoice } from "./formula-builder-v2";
import { findPlayableAiMove } from "./ai-helper";

import chemunkIdle from "./assets/characters/chemunk_idle.webp";
import chemunkThink from "./assets/characters/chemunk_think.webp";
import chemunkAttack from "./assets/characters/chemunk_attack.webp";
import chemunkHit from "./assets/characters/chemunk_hit.webp";
import chemunkCongrats from "./assets/characters/chemunk_congrats.webp";

import chemelIdle from "./assets/characters/chemel_idle.webp";
import chemelThink from "./assets/characters/chemel_think.webp";
import chemelAttack from "./assets/characters/chemel_attack.webp";
import chemelHit from "./assets/characters/chemel_hit.webp";
import chemelCongrats from "./assets/characters/chemel_congrats.webp";

import chemistIdle from "./assets/characters/chemist_idle.webp";
import chemistThink from "./assets/characters/chemist_think.webp";
import chemistAttack from "./assets/characters/chemist_attack.webp";
import chemistHit from "./assets/characters/chemist_hit.webp";
import chemistCongrats from "./assets/characters/chemist_congrats.webp";

import playerIdle from "./assets/characters/player_idle.webp";
import playerThink from "./assets/characters/player_think.webp";
import playerAttack from "./assets/characters/player_attack.webp";
import playerHit from "./assets/characters/player_hit.webp";
import playerCongrats from "./assets/characters/player_congrats.webp";

import chemtahIdle from "./assets/characters/chemtah_idle.webp";
import chemtahThink from "./assets/characters/chemtah_think.webp";
import chemtahAttack from "./assets/characters/chemtah_attack.webp";
import chemtahHit from "./assets/characters/chemtah_hit.webp";
import chemtahCongrats from "./assets/characters/chemtah_congrats.webp";

import chemeleonIdle from "./assets/characters/chemeleon_idle.webp";
import chemeleonThink from "./assets/characters/chemeleon_think.webp";
import chemeleonAttack from "./assets/characters/chemeleon_attack.webp";
import chemeleonHit from "./assets/characters/chemeleon_hit.webp";
import chemeleonCongrats from "./assets/characters/chemeleon_congrats.webp";

import chempanzeeIdle from "./assets/characters/chempanzee_idle.webp";
import chempanzeeThink from "./assets/characters/chempanzee_think.webp";
import chempanzeeAttack from "./assets/characters/chempanzee_attack.webp";
import chempanzeeHit from "./assets/characters/chempanzee_hit.webp";
import chempanzeeCongrats from "./assets/characters/chempanzee_congrats.webp";

const STARTING_HAND_SIZE = 8;
const GAMES_PER_STAGE = 5;
const DEFAULT_ATTACK_CARD_THRESHOLD = 5;
const ATTACK_DRAW_PENALTY = 2;
const HISTORY_ROUNDS_TO_KEEP = 3;

const NOBLE_GASES = new Set(["He", "Ne", "Ar", "Kr", "Xe", "Rn"]);

function isNumberCardValue(value) {
  return /^\d+$|^5\+$/.test(String(value));
}

function getDistinctElementsFromCards(cards) {
  return [
    ...new Set(
      cards
        .map((c) => c.value)
        .filter((value) => !isNumberCardValue(value))
    ),
  ];
}

function isPureElementSelection(cards) {
  const elements = getDistinctElementsFromCards(cards);
  const hasNumberCard = cards.some((c) => isNumberCardValue(c.value));
  return cards.length > 0 && elements.length === 1 && !hasNumberCard;
}

function isAllowedPureElementInChemeleon(cards) {
  const elements = getDistinctElementsFromCards(cards);
  const hasNumberCard = cards.some((c) => isNumberCardValue(c.value));
  return cards.length > 0 && elements.length === 1 && !hasNumberCard && NOBLE_GASES.has(elements[0]);
}

function applyChallengePlayRule({ ok, cards, formula, gameMode, challengeKey }) {
  if (!ok) return { ok };

  if (gameMode === "challenge" && challengeKey === "chemeleon") {
    const pureElementFormula = /^([A-Z][a-z]?)(\d+)?$/.test(formula || "");

    if (pureElementFormula && !NOBLE_GASES.has((formula.match(/^([A-Z][a-z]?)/) || [])[1])) {
      return {
        ok: false,
        reason: "Chemeleon only allows compounds, except noble gases.",
      };
    }
  }

  return { ok: true };
}

const STAGE_W = 1440;
const STAGE_H = 900;
const OUTER_PAD = 10;

const STAGE_ORDER = ["chemunk", "chemel", "chemist"];

const CARD_COUNTS = {
  H: 10,
  O: 10,
  C: 5,
  N: 3,
  P: 3,
  S: 3,
  F: 4,
  Cl: 4,
  Br: 4,
  I: 4,
  B: 1,
  Si: 1,
  He: 1,
  Ne: 1,
  Ar: 1,

  Li: 1,
  Be: 1,
  Na: 1,
  Mg: 1,
  Al: 1,
  K: 1,
  Ca: 1,
  Sc: 1,
  Ti: 1,
  V: 1,
  Fe: 1,
  Co: 1,
  Ni: 1,
  Cu: 1,
  Zn: 1,
  Mn: 1,
  Cr: 1,
  Sn: 1,
  Pb: 1,
  Ag: 1,
  Hg: 1,

  "2": 15,
  "3": 5,
  "4": 5,
  "5+": 1,
};

const STAGES = {
  chemunk: {
    key: "chemunk",
    name: "Chemunk",
    icon: "🐿️",
    builderMode: "auto",
    accent: "#d97706",
    accentSoft: "#f59e0b",
    tint: "rgba(245, 158, 11, 0.14)",
  },
  chemel: {
    key: "chemel",
    name: "Chemel",
    icon: "🐫",
    builderMode: "ordered",
    accent: "#0f766e",
    accentSoft: "#14b8a6",
    tint: "rgba(20, 184, 166, 0.12)",
  },
  chemist: {
    key: "chemist",
    name: "Chemist",
    icon: "👨‍🔬",
    builderMode: "ordered",
    accent: "#4338ca",
    accentSoft: "#818cf8",
    tint: "rgba(99, 102, 241, 0.14)",
  },

  chemtah: {
    key: "chemtah",
    name: "Chemtah",
    icon: "🐆",
    builderMode: "ordered",
    accent: "#ea580c",
    accentSoft: "#fb923c",
    tint: "rgba(249, 115, 22, 0.14)",
  },
  chemeleon: {
    key: "chemeleon",
    name: "Chemeleon",
    icon: "🦎",
    builderMode: "ordered",
    accent: "#16a34a",
    accentSoft: "#4ade80",
    tint: "rgba(34, 197, 94, 0.14)",
  },
  chempanzee: {
    key: "chempanzee",
    name: "Chempanzee",
    icon: "🐒",
    builderMode: "ordered",
    accent: "#7c3aed",
    accentSoft: "#a78bfa",
    tint: "rgba(124, 58, 237, 0.14)",
  },
};


const PANEL_TINTS = {
  chemunk: {
    panelBg: "linear-gradient(180deg, #5b4527 0%, #725632 100%)",
    border: "#c59b58",
    shadow: "0 12px 28px rgba(120, 88, 24, 0.24)",
    pillBg: "rgba(91,69,39,0.76)",
    pillBorder: "#c59b58",
    overlay: "linear-gradient(180deg, rgba(255,255,255,0.08), transparent 38%)",
    seaBg: "linear-gradient(180deg, #40372d 0%, #54473a 100%)",
    seaBorder: "#b79c71",
  },
  chemel: {
    panelBg: "linear-gradient(180deg, #34473a 0%, #45604e 100%)",
    border: "#8fb083",
    shadow: "0 12px 28px rgba(74, 111, 61, 0.22)",
    pillBg: "rgba(52,71,58,0.78)",
    pillBorder: "#8fb083",
    overlay: "linear-gradient(180deg, rgba(255,255,255,0.08), transparent 38%)",
    seaBg: "linear-gradient(180deg, #2c3d34 0%, #3f5649 100%)",
    seaBorder: "#7fa172",
  },
  chemist: {
    panelBg: "linear-gradient(180deg, #30425b 0%, #40597a 100%)",
    border: "#89a9d2",
    shadow: "0 12px 28px rgba(49, 83, 130, 0.24)",
    pillBg: "rgba(48,66,91,0.78)",
    pillBorder: "#89a9d2",
    overlay: "linear-gradient(180deg, rgba(255,255,255,0.08), transparent 38%)",
    seaBg: "linear-gradient(180deg, #2a384d 0%, #3b506d 100%)",
    seaBorder: "#7e9fc9",
  },
  player: {
    panelBg: "linear-gradient(180deg, #1f4370 0%, #2d5d97 100%)",
    border: "#7fb0f4",
    shadow: "0 12px 28px rgba(37, 99, 235, 0.22)",
    pillBg: "rgba(31,67,112,0.80)",
    pillBorder: "#7fb0f4",
    overlay: "linear-gradient(180deg, rgba(255,255,255,0.08), transparent 40%)",
  },
};

const CHARACTER_IMAGES = {
  chemunk: {
    idle: chemunkIdle,
    think: chemunkThink,
    attack: chemunkAttack,
    hit: chemunkHit,
    congrats: chemunkCongrats,
  },
  chemel: {
    idle: chemelIdle,
    think: chemelThink,
    attack: chemelAttack,
    hit: chemelHit,
    congrats: chemelCongrats,
  },
  chemist: {
    idle: chemistIdle,
    think: chemistThink,
    attack: chemistAttack,
    hit: chemistHit,
    congrats: chemistCongrats,
  },

  chemtah: {
    idle: chemtahIdle,
    think: chemtahThink,
    attack: chemtahAttack,
    hit: chemtahHit,
    congrats: chemtahCongrats,
  },
  chemeleon: {
    idle: chemeleonIdle,
    think: chemeleonThink,
    attack: chemeleonAttack,
    hit: chemeleonHit,
    congrats: chemeleonCongrats,
  },
  chempanzee: {
    idle: chempanzeeIdle,
    think: chempanzeeThink,
    attack: chempanzeeAttack,
    hit: chempanzeeHit,
    congrats: chempanzeeCongrats,
  },

  player: {
    idle: playerIdle,
    think: playerThink,
    attack: playerAttack,
    hit: playerHit,
    congrats: playerCongrats,
  },
};

const UI = {
  bg: "#08111f",
  shell: "#0f172a",
  panel: "rgba(22, 31, 48, 0.88)",
  panelStrong: "rgba(32, 45, 68, 0.94)",
  border: "rgba(148, 163, 184, 0.24)",
  borderStrong: "rgba(148, 163, 184, 0.42)",
  text: "#e8eef8",
  textSoft: "#c5d1e2",
  textMuted: "#94a3b8",
  player: "#60a5fa",
  playerSoft: "#93c5fd",
  playerTint: "rgba(96, 165, 250, 0.24)",
  shadowLg: "0 24px 60px rgba(2, 6, 23, 0.44)",
  shadowMd: "0 14px 30px rgba(2, 6, 23, 0.34)",
  shadowSm: "0 8px 18px rgba(2, 6, 23, 0.28)",
};

const STUDENT_GUIDE_URL =
  "https://docs.google.com/document/d/1mCxRhXlmvY9GON8JiYvFf2r1DS4avKOQA1x_XUs3Q20/edit?usp=sharing";

const STUDENT_GUIDE_ZH_URL =
  "https://docs.google.com/document/d/10kT79xeDkiNigiJRTgNAiEzL51DJmYkYkxP_XGB4vgQ/edit?usp=sharing";

function useViewport() {
  const [vp, setVp] = useState({
    width: typeof window === "undefined" ? 1600 : window.innerWidth,
    height: typeof window === "undefined" ? 1000 : window.innerHeight,
  });

  useEffect(() => {
    function onResize() {
      setVp({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    }
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  return vp;
}

function shuffleArray(array) {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildDeck() {
  const cards = [];
  let id = 1;

  Object.entries(CARD_COUNTS).forEach(([value, count]) => {
    for (let i = 0; i < count; i += 1) {
      cards.push({ id: id++, value });
    }
  });

  return shuffleArray(cards);
}

function drawCards(deck, n) {
  return {
    drawn: deck.slice(0, n),
    nextDeck: deck.slice(n),
  };
}

function reshuffleDiscardIntoDeck(discardPile) {
  if (!discardPile.length) return [];
  return shuffleArray([...discardPile]);
}

function drawWithReshuffle(deck, discardPile) {
  if (deck.length > 0) {
    return {
      drawn: deck[0],
      nextDeck: deck.slice(1),
      nextDiscardPile: discardPile,
      reshuffled: false,
    };
  }

  if (discardPile.length > 0) {
    const reshuffledDeck = reshuffleDiscardIntoDeck(discardPile);
    return {
      drawn: reshuffledDeck[0] || null,
      nextDeck: reshuffledDeck.slice(1),
      nextDiscardPile: [],
      reshuffled: true,
    };
  }

  return {
    drawn: null,
    nextDeck: deck,
    nextDiscardPile: discardPile,
    reshuffled: false,
  };
}

function drawMultipleWithReshuffle(deck, discardPile, count) {
  let currentDeck = deck;
  let currentDiscardPile = discardPile;
  const drawn = [];
  let reshuffledAny = false;

  for (let i = 0; i < count; i += 1) {
    const result = drawWithReshuffle(currentDeck, currentDiscardPile);
    if (!result.drawn) break;
    drawn.push(result.drawn);
    currentDeck = result.nextDeck;
    currentDiscardPile = result.nextDiscardPile;
    reshuffledAny = reshuffledAny || result.reshuffled;
  }

  return {
    drawn,
    nextDeck: currentDeck,
    nextDiscardPile: currentDiscardPile,
    reshuffled: reshuffledAny,
  };
}

function removeCardsFromHand(hand, cardsToRemove) {
  const removeIds = new Set(cardsToRemove.map((c) => c.id));
  return hand.filter((card) => !removeIds.has(card.id));
}

function createInitialGame() {
  const fullDeck = buildDeck();
  const playerDraw = drawCards(fullDeck, STARTING_HAND_SIZE);
  const aiDraw = drawCards(playerDraw.nextDeck, STARTING_HAND_SIZE);

  return {
    playerHand: playerDraw.drawn,
    aiHand: aiDraw.drawn,
    deck: aiDraw.nextDeck,
    discardPile: [],
    turn: "player",
    statusMessage: "Player turn.",
    winner: null,
    playResult: null,
    playerLastPlay: null,
    aiLastPlay: null,
  };
}

function getAttackRule(gameMode, challengeKey) {
  if (gameMode === "challenge" && challengeKey === "chempanzee") {
    return {
      cardThreshold: 4,
      triggerNumbers: new Set(["4", "5+"]),
    };
  }

  return {
    cardThreshold: DEFAULT_ATTACK_CARD_THRESHOLD,
    triggerNumbers: new Set(["5+"]),
  };
}

function isAttackPlay(cards, gameMode, challengeKey) {
  const rule = getAttackRule(gameMode, challengeKey);

  const hasTriggerNumber = cards.some((card) =>
    rule.triggerNumbers.has(String(card.value))
  );

  return hasTriggerNumber || cards.length >= rule.cardThreshold;
}

function tokeniseFormulaForSea(formula) {
  if (!formula) return [];
  return formula.match(/[A-Z][a-z]?|\d+/g) || [];
}

function getHandStep(count, availableWidth, cardWidth) {
  if (count <= 1) return cardWidth;
  const naturalWidth = count * cardWidth;
  if (naturalWidth <= availableWidth) return cardWidth;

  const fitStep = Math.floor((availableWidth - cardWidth) / (count - 1));
  const minStep = 18;
  return Math.max(minStep, Math.min(cardWidth, fitStep));
}

function SidePortrait({
  title,
  icon,
  imageSrc,
  score,
  accent,
  accentSoft,
  tint,
  isPlayer = false,
}) {
  return (
    <div
      style={{
        background: isPlayer
          ? `linear-gradient(180deg, rgba(37,99,235,0.34), rgba(15,23,42,0.96))`
          : `linear-gradient(180deg, ${tint}, rgba(15,23,42,0.96))`,
        border: `1px solid ${UI.borderStrong}`,
        borderRadius: 30,
        color: UI.text,
        padding: 18,
        boxSizing: "border-box",
        display: "grid",
        gridTemplateRows: "auto auto 1fr auto",
        alignContent: "start",
        justifyItems: "center",
        gap: 12,
        height: "100%",
        boxShadow: UI.shadowMd,
        overflow: "hidden",
        position: "relative",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(circle at top right, ${accentSoft}22, transparent 52%)`,
          pointerEvents: "none",
        }}
      />

      <div
        style={{
          position: "relative",
          zIndex: 1,
          fontSize: 11,
          letterSpacing: 1.3,
          textTransform: "uppercase",
          color: UI.textMuted,
          fontWeight: 700,
          marginTop: 2,
        }}
      >
        {isPlayer ? "Player" : "Opponent"}
      </div>

      <div
        style={{
          position: "relative",
          zIndex: 1,
          fontSize: 28,
          fontWeight: 800,
          lineHeight: 1,
          textAlign: "center",
        }}
      >
        {title}
      </div>

      <div
        style={{
          position: "relative",
          zIndex: 1,
          width: 136,
          height: 136,
          borderRadius: 30,
          display: "grid",
          placeItems: "center",
          background: "rgba(10, 17, 31, 0.78)",
          border: `1px solid ${UI.border}`,
          boxShadow: "inset 0 1px 0 rgba(255,255,255,0.08)",
          overflow: "hidden",
        }}
      >
        {imageSrc ? (
          <img
            src={imageSrc}
            alt={title}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "center center",
              display: "block",
            }}
          />
        ) : (
          <div style={{ fontSize: 58 }}>{icon}</div>
        )}
      </div>

      <div
        style={{
          position: "relative",
          zIndex: 1,
          width: "100%",
          background: "rgba(16, 24, 38, 0.86)",
          border: `1px solid ${UI.border}`,
          borderRadius: 16,
          padding: "24x 12px 14px",
          textAlign: "center",
          boxSizing: "border-box",
        }}
      >
        <div
          style={{
            fontSize: 11,
            textTransform: "uppercase",
            letterSpacing: 1.2,
            color: UI.textMuted,
            fontWeight: 700,
            marginBottom: 4,
          }}
        >
          Score
        </div>
        <div
          style={{
            fontSize: 34,
            lineHeight: 1,
            fontWeight: 800,
            color: accent,
          }}
        >
          {score}
        </div>
      </div>
    </div>
  );
}

function Box({ children, style = {}, tone = "default" }) {
  const toneBg =
    tone === "accent"
      ? "linear-gradient(180deg, rgba(26,37,58,0.98), rgba(38,53,79,0.94))"
      : UI.panel;

  return (
    <div
      style={{
        background: toneBg,
        border: `1px solid ${UI.border}`,
        boxShadow: UI.shadowSm,
        borderRadius: 22,
        padding: 13,
        boxSizing: "border-box",
        backdropFilter: "blur(8px)",
        ...style,
      }}
    >
      {children}
    </div>
  );
}

function SectionLabel({ children, color = UI.textMuted }) {
  return (
    <div
      style={{
        marginBottom: 8,
        fontWeight: 800,
        fontSize: 11,
        letterSpacing: 1.2,
        color,
        textTransform: "uppercase",
      }}
    >
      {children}
    </div>
  );
}

function StatChip({ label, value, accent }) {
  return (
    <div
      style={{
        borderRadius: 18,
        padding: "10px 12px",
        background: "rgba(17, 24, 39, 0.86)",
        border: `1px solid ${UI.border}`,
      }}
    >
      <div
        style={{
          fontSize: 10,
          letterSpacing: 1,
          textTransform: "uppercase",
          color: UI.textMuted,
          fontWeight: 800,
          marginBottom: 3,
        }}
      >
        {label}
      </div>
      <div
        style={{
          fontSize: 20,
          fontWeight: 800,
          color: accent || UI.text,
          lineHeight: 1,
        }}
      >
        {value}
      </div>
    </div>
  );
}

function ActionButton({ children, onClick, disabled = false, style = {}, kind = "secondary" }) {
  const isPrimary = kind === "primary";
  const [hovered, setHovered] = useState(false);

  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      disabled={disabled}
      style={{
        width: "100%",
        background: isPrimary
          ? "linear-gradient(180deg, #3b82f6, #1d4ed8)"
          : "linear-gradient(180deg, rgba(30,41,59,0.96), rgba(15,23,42,0.94))",
        color: isPrimary ? "#ffffff" : UI.text,
        border: isPrimary ? "1px solid rgba(37,99,235,0.88)" : `1px solid ${UI.borderStrong}`,
        boxShadow: isPrimary
          ? hovered && !disabled
            ? "0 16px 30px rgba(30, 64, 175, 0.34)"
            : "0 12px 26px rgba(30, 64, 175, 0.26)"
          : hovered && !disabled
          ? "0 10px 22px rgba(15, 23, 42, 0.12)"
          : "0 8px 20px rgba(15, 23, 42, 0.08)",
        borderRadius: 18,
        padding: "10px 12px",
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.45 : 1,
        fontWeight: 800,
        letterSpacing: 0.1,
        transform: hovered && !disabled ? "translateY(-1px)" : "translateY(0)",
        transition: "transform 0.15s ease, box-shadow 0.15s ease, opacity 0.15s ease",
        ...style,
      }}
    >
      {children}
    </button>
  );
}

function getCardFamily(label) {
  const isNumber = /^\d+$|^5\+$/.test(label);

  if (isNumber) {
    if (label === "2") return "count2";
    if (label === "3") return "count3";
    if (label === "4") return "count4";
    return "count5";
  }

  const metals = new Set([
    "Li", "Be", "Na", "Mg", "Al", "K", "Ca",
    "Sc", "Ti", "V", "Fe", "Co", "Ni", "Cu", "Zn", "Mn", "Cr",
    "Sn", "Pb", "Ag", "Hg",
  ]);

  return metals.has(label) ? "elementGray" : "elementBlue";
}

function getCardTheme(label, selected) {
  const family = getCardFamily(label);

  const themes = {
    elementBlue: {
      background: selected
        ? "linear-gradient(180deg, #eff6ff, #dbeafe)"
        : "linear-gradient(180deg, #f8fbff, #dbeafe)",
      border: selected ? "#2563eb" : "rgba(37, 99, 235, 0.25)",
      text: "#0f172a",
      subtext: "#475569",
    },
    elementGray: {
      background: selected
        ? "linear-gradient(180deg, #f8fafc, #e2e8f0)"
        : "linear-gradient(180deg, #f8fafc, #e5e7eb)",
      border: selected ? "#2563eb" : "rgba(100, 116, 139, 0.30)",
      text: "#0f172a",
      subtext: "#475569",
    },
    count2: {
      background: selected
        ? "linear-gradient(180deg, #fff7cc, #fde68a)"
        : "linear-gradient(180deg, #fef3c7, #fde68a)",
      border: selected ? "#2563eb" : "rgba(217, 119, 6, 0.36)",
      text: "#0f172a",
      subtext: "#475569",
    },
    count3: {
      background: selected
        ? "linear-gradient(180deg, #fde7b2, #fcd34d)"
        : "linear-gradient(180deg, #fde7b2, #fbbf24)",
      border: selected ? "#2563eb" : "rgba(180, 83, 9, 0.34)",
      text: "#0f172a",
      subtext: "#475569",
    },
    count4: {
      background: selected
        ? "linear-gradient(180deg, #fed7aa, #fb923c)"
        : "linear-gradient(180deg, #fed7aa, #fdba74)",
      border: selected ? "#2563eb" : "rgba(194, 65, 12, 0.34)",
      text: "#0f172a",
      subtext: "#475569",
    },
    count5: {
      background: selected
        ? "linear-gradient(180deg, #ef4444, #fb923c)"
        : "linear-gradient(180deg, #f43f5e, #fdba74)",
      border: selected ? "#2563eb" : "rgba(190, 24, 93, 0.42)",
      text: "#ffffff",
      subtext: "rgba(255,255,255,0.86)",
    },
  };

  return themes[family];
}

function getGroupLabel(label) {
  const groups = {
    H: 1, He: 18,
    B: 13, C: 14, N: 15, O: 16, F: 17, Ne: 18,
    Na: 1, Mg: 2, Al: 13, Si: 14, P: 15, S: 16, Cl: 17, Ar: 18,
    Li: 1, Be: 2, K: 1, Ca: 2,
    Sc: 3, Ti: 4, V: 5, Cr: 6, Mn: 7, Fe: 8, Co: 9, Ni: 10, Cu: 11, Zn: 12,
    Br: 17, I: 17, Ag: 11, Sn: 14, Pb: 14, Hg: 12,
  };

  return groups[label] ? `Group ${groups[label]}` : "";
}

function HandCard({ label, selected, onClick, disabled, interactive, width = 84, height = 126 }) {
  const isCount = /^\d+$|^5\+$/.test(label);
  const isFivePlus = label === "5+";
  const isWide = label.length >= 2;
  const theme = getCardTheme(label, selected);
  const groupLabel = isCount ? "" : getGroupLabel(label);
  const [hovered, setHovered] = useState(false);

  return (
    <button
      onClick={interactive ? onClick : undefined}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      disabled={interactive ? disabled : true}
      style={{
        width,
        height,
        borderRadius: 20,
        border: selected ? "2px solid #2563eb" : `1px solid ${theme.border}`,
        background: theme.background,
        boxShadow: selected
          ? "0 18px 26px rgba(37, 99, 235, 0.22)"
          : hovered && interactive && !disabled
          ? "0 12px 22px rgba(15, 23, 42, 0.14)"
          : "0 8px 18px rgba(15, 23, 42, 0.10)",
        transform: `translateY(${selected ? -10 : hovered && interactive && !disabled ? -4 : 0}px)`,
        transition: "transform 0.16s ease, box-shadow 0.16s ease, border-color 0.16s ease",
        position: "relative",
        padding: 0,
        cursor: interactive ? (disabled ? "not-allowed" : "pointer") : "default",
        opacity: interactive && disabled ? 0.52 : 1,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(180deg, rgba(255,255,255,0.72), transparent 35%)",
          pointerEvents: "none",
        }}
      />

      <div
        style={{
          position: "absolute",
          top: 10,
          left: 11,
          fontSize: isCount ? 20 : isWide ? 18 : 22,
          fontWeight: 800,
          lineHeight: 1,
          color: theme.text,
        }}
      >
        {label}
      </div>

      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 3,
          pointerEvents: "none",
          paddingTop: 4,
        }}
      >
        {isFivePlus ? (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(2, 1fr)",
              gap: "4px 12px",
              fontSize: 21,
              fontWeight: 900,
              lineHeight: 1,
              color: theme.text,
            }}
          >
            <div>5</div>
            <div>6</div>
            <div>7</div>
            <div>8</div>
          </div>
        ) : (
          <>
            <div
              style={{
                fontSize: isCount ? 40 : isWide ? 36 : 44,
                fontWeight: 900,
                lineHeight: 1,
                color: theme.text,
              }}
            >
              {label}
            </div>
            {groupLabel ? (
              <div
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  color: theme.subtext,
                  lineHeight: 1.1,
                }}
              >
                {groupLabel}
              </div>
            ) : null}
          </>
        )}
      </div>
    </button>
  );
}

function SeaTokenCard({ value }) {
  const isCount = /^\d+$|^5\+$/.test(value);
  const isFivePlus = value === "5+";
  const isWide = value.length >= 2;
  const theme = getCardTheme(value, false);
  const groupLabel = isCount ? "" : getGroupLabel(value);

  return (
    <div
      style={{
        width: 50,
        height: 74,
        borderRadius: 14,
        border: `1px solid ${theme.border}`,
        background: theme.background,
        position: "relative",
        boxShadow: "0 6px 16px rgba(15, 23, 42, 0.08)",
        flex: "0 0 auto",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(180deg, rgba(255,255,255,0.72), transparent 35%)",
          pointerEvents: "none",
        }}
      />

      <div
        style={{
          position: "absolute",
          top: 5,
          left: 6,
          fontSize: isCount ? 12 : isWide ? 10 : 13,
          fontWeight: 800,
          lineHeight: 1,
          color: theme.text,
        }}
      >
        {value}
      </div>

      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 2,
          pointerEvents: "none",
          paddingTop: 2,
        }}
      >
        {isFivePlus ? (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(2, 1fr)",
              gap: "2px 6px",
              fontSize: 11,
              fontWeight: 900,
              lineHeight: 1,
              color: theme.text,
            }}
          >
            <div>5</div>
            <div>6</div>
            <div>7</div>
            <div>8</div>
          </div>
        ) : (
          <>
            <div
              style={{
                fontSize: isCount ? 22 : isWide ? 19 : 24,
                fontWeight: 900,
                lineHeight: 1,
                color: theme.text,
              }}
            >
              {value}
            </div>
            {groupLabel ? (
              <div
                style={{
                  fontSize: 6,
                  fontWeight: 700,
                  color: theme.subtext,
                  lineHeight: 1.05,
                }}
              >
                {groupLabel}
              </div>
            ) : null}
          </>
        )}
      </div>
    </div>
  );
}

function SeaPlay({ entry, accent }) {
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    const t = requestAnimationFrame(() => setEntered(true));
    return () => cancelAnimationFrame(t);
  }, [entry.id]);

  return (
    <div
      title={entry.displayFormula}
      style={{
        border: `1px solid ${UI.border}`,
        borderRadius: 14,
        padding: 4,
        background: "rgba(16, 24, 38, 0.86)",
        display: "grid",
        gap: 2,
        alignContent: "start",
        minWidth: 0,
        maxWidth: 520,
        boxShadow: "0 8px 18px rgba(15, 23, 42, 0.06)",
        overflow: "visible",
        opacity: entered ? 1 : 0,
        transform: entered ? "translateY(0) scale(1)" : "translateY(10px) scale(0.98)",
        transition: "opacity 0.18s ease, transform 0.18s ease",
      }}
    >
      <div
        style={{
          fontSize: 12,
          fontWeight: 800,
          color: accent,
          lineHeight: 1.2,
          wordBreak: "break-word",
          minHeight: 14,
        }}
      >
        {entry.displayFormula}
      </div>

      <div
        style={{
          display: "flex",
          gap: 3,
          alignItems: "flex-start",
          flexWrap: "wrap",
          minHeight: 74,
          alignContent: "flex-start",
        }}
      >
        {entry.tokens.map((token, idx) => (
          <SeaTokenCard key={`${entry.id}-${idx}`} value={token} />
        ))}
      </div>
    </div>
  );
}

function SeaRow({ label, entries, accent, muted = false }) {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "110px minmax(0, 1fr)",
        gap: 6,
        alignItems: "start",
        minHeight: 78,
      }}
    >
      <div
        style={{
          fontSize: 14,
          fontWeight: 800,
          color: muted ? UI.textMuted : UI.textSoft,
          lineHeight: 1.2,
          paddingTop: 4,
          letterSpacing: 0.2,
          textTransform: "uppercase",
        }}
      >
        {label}
      </div>

      <div
        style={{
          display: "flex",
          gap: 5,
          alignItems: "flex-start",
          flexWrap: "wrap",
          rowGap: 5,
          minHeight: 52,
          overflow: "hidden",
        }}
      >
        {entries.length === 0 ? (
          <div
            style={{
              color: UI.textMuted,
              fontSize: 14,
              lineHeight: 1.25,
              paddingTop: 10,
            }}
          >
            —
          </div>
        ) : (
          entries.map((entry) => <SeaPlay key={entry.id} entry={entry} accent={accent} />)
        )}
      </div>
    </div>
  );
}

function HandZone({
  title,
  cards,
  selectedIds = [],
  onToggle = () => {},
  interactive,
  disabled,
  accent,
  tint,
}) {
  const outerRef = useRef(null);
  const [innerWidth, setInnerWidth] = useState(0);

  useLayoutEffect(() => {
    const node = outerRef.current;
    if (!node) return undefined;

    const measure = () => setInnerWidth(node.clientWidth || 0);
    measure();

    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(measure);
      observer.observe(node);
      return () => observer.disconnect();
    }

    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  const cardWidth = 98;
  const cardHeight = 144;
  const usableWidth = Math.max(140, innerWidth - 28);
  const step = getHandStep(cards.length, usableWidth, cardWidth);
  const totalWidth = cards.length > 0 ? cardWidth + (cards.length - 1) * step : 0;
  const selectedSet = new Set(selectedIds);
  const selectedCount = selectedIds.length;

  return (
    <div
      style={{
        display: "grid",
        gridTemplateRows: "auto 1fr",
        gap: 8,
        minHeight: 0,
        height: "100%",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 10,
          padding: "0 4px",
        }}
      >
        <div style={{ display: "flex", alignItems: "baseline", gap: 10, flexWrap: "wrap" }}>
          <div style={{ fontSize: 22, fontWeight: 900, color: accent }}>{title}</div>
          <div style={{ fontSize: 13, fontWeight: 700, color: UI.textMuted }}>
            {cards.length} cards
          </div>
        </div>

        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            borderRadius: 999,
            padding: "7px 12px",
            border: `1px solid ${tint?.pillBorder || UI.border}`,
            background: tint?.pillBg || "rgba(255,255,255,0.72)",
            color: selectedCount > 0 ? accent : UI.textMuted,
            fontSize: 13,
            fontWeight: 800,
            boxShadow: "0 4px 10px rgba(15,23,42,0.06)",
          }}
        >
          Selected {selectedCount}
        </div>
      </div>

      <div
        style={{
          position: "relative",
          minHeight: 0,
          height: "100%",
          borderRadius: 22,
          border: `1px solid ${tint?.border || UI.border}`,
          background:
            tint?.panelBg ||
            "linear-gradient(180deg, rgba(255,255,255,0.86), rgba(248,250,252,0.82))",
          boxShadow: tint?.shadow || UI.shadowSm,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              tint?.overlay ||
              "linear-gradient(180deg, rgba(255,255,255,0.50), transparent 30%)",
            pointerEvents: "none",
          }}
        />

        <div
          ref={outerRef}
          style={{
            position: "absolute",
            left: 14,
            right: 14,
            top: 14,
            bottom: 12,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              position: "relative",
              width: Math.max(totalWidth, usableWidth),
              height: 160,
              margin: "0 auto",
            }}
          >
            {cards.map((card, index) => {
              const selected = selectedSet.has(card.id);
              const dimmed = selectedCount > 0 && !selected;

              return (
                <div
                  key={card.id}
                  style={{
                    position: "absolute",
                    left: index * step,
                    top: 8,
                    zIndex: selected ? 20 + index : index,
                    opacity: dimmed ? 0.72 : 1,
                    transition: "opacity 0.16s ease, transform 0.16s ease",
                  }}
                >
                  <HandCard
                    label={card.value}
                    selected={selected}
                    onClick={() => onToggle(card.id)}
                    disabled={disabled}
                    interactive={interactive}
                    width={cardWidth}
                    height={cardHeight}
                  />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

function FiveChoiceStrip({ chosenFive, setChosenFive, disabled }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8 }}>
      {[5, 6, 7, 8].map((n) => {
        const active = chosenFive === n;
        return (
          <button
            key={n}
            onClick={() => setChosenFive(n)}
            disabled={disabled}
            style={{
              minHeight: 42,
              borderRadius: 14,
              border: active ? "1px solid rgba(37,99,235,0.55)" : `1px solid ${UI.border}`,
              background: active
                ? "linear-gradient(180deg, #1d4ed8, #2563eb)"
                : "rgba(15,23,42,0.86)",
              color: "#f8fafc",
              fontWeight: 800,
              cursor: disabled ? "not-allowed" : "pointer",
              opacity: disabled ? 0.5 : 1,
              fontSize: 17,
              boxShadow: active ? "0 8px 16px rgba(37,99,235,0.12)" : "none",
            }}
          >
            {n}
          </button>
        );
      })}
    </div>
  );
}

function AttackFlashOverlay({ data }) {
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    const t = requestAnimationFrame(() => setEntered(true));
    return () => cancelAnimationFrame(t);
  }, [data.id]);

  return (
    <div
      style={{
        position: "absolute",
        top: 78,
        left: "50%",
        transform: `translateX(-50%) scale(${entered ? 1 : 0.92})`,
        opacity: entered ? 1 : 0,
        transition: "transform 0.22s ease, opacity 0.22s ease",
        zIndex: 26,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          minWidth: 700,
          maxWidth: 860,
          borderRadius: 32,
          padding: "18px 24px",
          background:
            "linear-gradient(180deg, rgba(20,29,45,0.98), rgba(31,45,68,0.96))",
          border: `1px solid ${UI.borderStrong}`,
          boxShadow: "0 24px 50px rgba(15, 23, 42, 0.24)",
          display: "grid",
          gridTemplateColumns: "1fr auto 1fr",
          alignItems: "center",
          gap: 18,
          overflow: "hidden",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(circle at center, rgba(251,191,36,0.22), transparent 36%), radial-gradient(circle at center, rgba(249,115,22,0.14), transparent 58%)",
          }}
        />

        <div
          style={{
            position: "relative",
            zIndex: 1,
            display: "grid",
            justifyItems: "center",
            gap: 6,
          }}
        >
          <div
            style={{
              width: 146,
              height: 146,
              borderRadius: 30,
              overflow: "hidden",
              border: "2px solid rgba(245, 158, 11, 0.44)",
              background: "rgba(10,17,31,0.92)",
              boxShadow: "0 16px 28px rgba(245, 158, 11, 0.18)",
            }}
          >
            <img
              src={data.attackerImage}
              alt={data.attackerName}
              style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
            />
          </div>
          <div style={{ fontSize: 18, fontWeight: 900, color: UI.text }}>{data.attackerName}</div>
        </div>

        <div
          style={{
            position: "relative",
            zIndex: 1,
            display: "grid",
            justifyItems: "center",
            gap: 6,
            padding: "0 10px",
          }}
        >
          <div
            style={{
              fontSize: 46,
              fontWeight: 1000,
              color: "#b45309",
              lineHeight: 1,
              letterSpacing: 1.2,
              textShadow: "0 4px 18px rgba(245, 158, 11, 0.24)",
            }}
          >
            ATTACK!
          </div>
          <div
            style={{
              fontSize: 16,
              fontWeight: 800,
              color: UI.textSoft,
              textTransform: "uppercase",
              letterSpacing: 1.4,
            }}
          >
            Penalty Draw {ATTACK_DRAW_PENALTY}
          </div>
        </div>

        <div
          style={{
            position: "relative",
            zIndex: 1,
            display: "grid",
            justifyItems: "center",
            gap: 6,
          }}
        >
          <div
            style={{
              width: 146,
              height: 146,
              borderRadius: 30,
              overflow: "hidden",
              border: "2px solid rgba(239, 68, 68, 0.34)",
              background: "rgba(10,17,31,0.92)",
              boxShadow: "0 16px 28px rgba(239, 68, 68, 0.14)",
            }}
          >
            <img
              src={data.defenderImage}
              alt={data.defenderName}
              style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
            />
          </div>
          <div style={{ fontSize: 18, fontWeight: 900, color: UI.text }}>{data.defenderName}</div>
        </div>
      </div>
    </div>
  );
}

function ResultOverlay({
  title,
  subtitle,
  accent,
  actionLabel,
  onAction,
  secondaryLabel,
  onSecondary,
  leftTitle,
  leftImage,
  rightTitle,
  rightImage,
}) {
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "grid",
        placeItems: "center",
        background: "rgba(15, 23, 42, 0.22)",
        backdropFilter: "blur(4px)",
        zIndex: 30,
      }}
    >
      <div
        style={{
          width: 820,
          maxWidth: "calc(100% - 48px)",
          borderRadius: 32,
          padding: 28,
          boxSizing: "border-box",
          background: "linear-gradient(180deg, rgba(18,27,42,0.98), rgba(29,42,64,0.96))",
          border: `1px solid ${UI.borderStrong}`,
          boxShadow: "0 28px 60px rgba(15, 23, 42, 0.24)",
          display: "grid",
          gap: 18,
          textAlign: "center",
        }}
      >
        <div
          style={{
            width: 72,
            height: 72,
            borderRadius: 999,
            margin: "0 auto",
            display: "grid",
            placeItems: "center",
            fontSize: 34,
            fontWeight: 900,
            color: "#ffffff",
            background: `linear-gradient(180deg, ${accent}, ${accent})`,
            boxShadow: `0 12px 28px ${accent}55`,
          }}
        >
          ✓
        </div>

        <div>
          <div style={{ fontSize: 38, fontWeight: 1000, color: UI.text, lineHeight: 1.05 }}>
            {title}
          </div>
          <div style={{ fontSize: 17, color: UI.textSoft, marginTop: 8, lineHeight: 1.35 }}>
            {subtitle}
          </div>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
            gap: 18,
            alignItems: "start",
          }}
        >
          <div
            style={{
              display: "grid",
              justifyItems: "center",
              gap: 6,
            }}
          >
            <div
              style={{
                width: 180,
                height: 180,
                borderRadius: 30,
                overflow: "hidden",
                border: `1px solid ${UI.border}`,
                background: "rgba(255,255,255,0.88)",
                boxShadow: "0 12px 24px rgba(15, 23, 42, 0.12)",
              }}
            >
              <img
                src={leftImage}
                alt={leftTitle}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  objectPosition: "center center",
                  display: "block",
                }}
              />
            </div>
            <div style={{ fontSize: 18, fontWeight: 900, color: UI.text }}>{leftTitle}</div>
          </div>

          <div
            style={{
              display: "grid",
              justifyItems: "center",
              gap: 6,
            }}
          >
            <div
              style={{
                width: 180,
                height: 180,
                borderRadius: 30,
                overflow: "hidden",
                border: `1px solid ${UI.border}`,
                background: "rgba(255,255,255,0.88)",
                boxShadow: "0 12px 24px rgba(15, 23, 42, 0.12)",
              }}
            >
              <img
                src={rightImage}
                alt={rightTitle}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  objectPosition: "center center",
                  display: "block",
                }}
              />
            </div>
            <div style={{ fontSize: 18, fontWeight: 900, color: UI.text }}>{rightTitle}</div>
          </div>
        </div>

        <div style={{ display: "grid", gap: 10 }}>
          <ActionButton onClick={onAction} kind="primary" style={{ minHeight: 58, fontSize: 20 }}>
            {actionLabel}
          </ActionButton>
          {secondaryLabel ? (
            <ActionButton onClick={onSecondary} style={{ minHeight: 52, fontSize: 18 }}>
              {secondaryLabel}
            </ActionButton>
          ) : null}
        </div>
      </div>
    </div>
  );
}



function MenuButton({ label, sublabel, onClick, accent = "#2563eb", soft = "rgba(37,99,235,0.10)", disabled = false }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        width: "100%",
        minHeight: 86,
        borderRadius: 22,
        border: `1px solid ${disabled ? "rgba(148,163,184,0.28)" : `${accent}33`}`,
        background: disabled
          ? "linear-gradient(180deg, rgba(30,41,59,0.78), rgba(15,23,42,0.82))"
          : `linear-gradient(180deg, ${soft}, rgba(19,28,43,0.94))`,
        color: UI.text,
        boxShadow: disabled ? "none" : "0 16px 34px rgba(2, 6, 23, 0.34)",
        padding: "16px 18px",
        display: "grid",
        gap: 6,
        textAlign: "left",
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.72 : 1,
      }}
    >
      <div style={{ fontSize: 24, fontWeight: 900, lineHeight: 1.1 }}>{label}</div>
      <div style={{ fontSize: 14, lineHeight: 1.35, color: UI.textSoft }}>{sublabel}</div>
    </button>
  );
}

function HomeInfoCard({ title, body, accent = UI.textMuted }) {
  return (
    <div
      style={{
        borderRadius: 22,
        border: `1px solid ${UI.border}`,
        background: "linear-gradient(180deg, rgba(18,27,42,0.98), rgba(28,41,61,0.94))",
        boxShadow: UI.shadowSm,
        padding: 18,
        display: "grid",
        gap: 8,
      }}
    >
      <div style={{ fontSize: 13, fontWeight: 900, letterSpacing: 1.1, textTransform: "uppercase", color: accent }}>
        {title}
      </div>
      <div style={{ fontSize: 15, lineHeight: 1.45, color: UI.textSoft }}>{body}</div>
    </div>
  );
}

function SmallTopButton({ children, onClick, disabled = false }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        minHeight: 38,
        borderRadius: 14,
        border: `1px solid ${UI.border}`,
        background: disabled
          ? "linear-gradient(180deg, rgba(30,41,59,0.74), rgba(15,23,42,0.82))"
          : "linear-gradient(180deg, rgba(30,41,59,0.96), rgba(15,23,42,0.94))",
        color: UI.text,
        fontWeight: 800,
        fontSize: 14,
        padding: "0 12px",
        cursor: disabled ? "not-allowed" : "pointer",
        boxShadow: disabled ? "none" : UI.shadowSm,
      }}
    >
      {children}
    </button>
  );
}

function TopLinkButton({ children, href }) {
  return (
    <button
      onClick={() => window.open(href, "_blank", "noopener,noreferrer")}
      style={{
        minHeight: 38,
        borderRadius: 14,
        border: `1px solid ${UI.border}`,
        background:
          "linear-gradient(180deg, rgba(30,41,59,0.96), rgba(15,23,42,0.94))",
        color: UI.text,
        fontWeight: 800,
        fontSize: 14,
        padding: "0 12px",
        cursor: "pointer",
        boxShadow: UI.shadowSm,
        whiteSpace: "nowrap",
      }}
    >
      {children}
    </button>
  );
}

export default function App() {
  const viewport = useViewport();

  const scale = useMemo(() => {
    const fitW = (viewport.width - OUTER_PAD * 2) / STAGE_W;
    const fitH = (viewport.height - OUTER_PAD * 2) / STAGE_H;
    return Math.min(fitW, fitH, 1);
  }, [viewport.width, viewport.height]);

  const sessionRef = useRef(0);
  const expressionTimeouts = useRef([]);
  const attackFlashTimeoutRef = useRef(null);

  const [stage, setStage] = useState("chemunk");
  const [gameNumber, setGameNumber] = useState(1);
  const [playerGamePoints, setPlayerGamePoints] = useState(0);
  const [aiGamePoints, setAiGamePoints] = useState(0);
  const [stageResult, setStageResult] = useState(null);
  const [exchangeRound, setExchangeRound] = useState(1);

  const currentStage = STAGES[stage];
  const opponentPanelTint = PANEL_TINTS[currentStage.key] || PANEL_TINTS.chemunk;
  const playerPanelTint = PANEL_TINTS.player;

 const CHALLENGE_OPTIONS = [
  {
    key: "chemtah",
    icon: "🐆",
    image: chemtahIdle,
    name: "Chemtah",
    accent: "#ea580c",
    soft: "rgba(249,115,22,0.12)",
    summary: "At the end of each turn, draw 1 card automatically.",
  },
  {
    key: "chemeleon",
    icon: "🦎",
    image: chemeleonIdle,
    name: "Chemeleon",
    accent: "#16a34a",
    soft: "rgba(34,197,94,0.12)",
    summary:
      "Except for noble gases, only compounds may be played; pure elements cannot be played. Each draw action becomes Draw +2.",
  },
  {
    key: "chempanzee",
    icon: "🐒",
    image: chempanzeeIdle,
    name: "Chempanzee",
    accent: "#7c3aed",
    soft: "rgba(124,58,237,0.12)",
    summary:
      'The "5+ and five-card Attack rule" is replaced by the "4+ and four-card Attack rule": playing a 4, a 5+, or any valid 4-card formula triggers Attack.',
  },
];

  const initialGame = useMemo(() => createInitialGame(), []);

  const [playerHand, setPlayerHand] = useState(initialGame.playerHand);
  const [aiHand, setAiHand] = useState(initialGame.aiHand);
  const [deck, setDeck] = useState(initialGame.deck);
  const [discardPile, setDiscardPile] = useState(initialGame.discardPile);
  const [selectedIds, setSelectedIds] = useState([]);
  const [chosenFive, setChosenFive] = useState(null);
  const [turn, setTurn] = useState(initialGame.turn);
  const [statusMessage, setStatusMessage] = useState(initialGame.statusMessage);
  const [statusTone, setStatusTone] = useState("info");
  const [playResult, setPlayResult] = useState(initialGame.playResult);
  const [playerLastPlay, setPlayerLastPlay] = useState(initialGame.playerLastPlay);
  const [aiLastPlay, setAiLastPlay] = useState(initialGame.aiLastPlay);
  const [winner, setWinner] = useState(initialGame.winner);
  const [playHistory, setPlayHistory] = useState([]);

  const [opponentExpression, setOpponentExpression] = useState("idle");
  const [playerExpression, setPlayerExpression] = useState("idle");
  const [opponentExpressionLocked, setOpponentExpressionLocked] = useState(false);
  const [playerExpressionLocked, setPlayerExpressionLocked] = useState(false);

  const [attackFlash, setAttackFlash] = useState(null);
  const [screen, setScreen] = useState("home");
  const [homePanel, setHomePanel] = useState("menu");
  const [rulesLang, setRulesLang] = useState("en");
  const [gameMode, setGameMode] = useState("campaign");
  const [challengeKey, setChallengeKey] = useState(null);

  const isChallengeMode = gameMode === "challenge";
  const isChemunkCampaign = gameMode === "campaign" && stage === "chemunk";
  const playerBuilderMode = isChemunkCampaign ? "auto" : "ordered";
  const aiBuilderMode = "auto";
  const aiStrategy = isChallengeMode || stage === "chemist" ? "largest" : "first";


  function clearExpressionTimers() {
    expressionTimeouts.current.forEach((id) => clearTimeout(id));
    expressionTimeouts.current = [];
  }

  function clearAttackFlashTimer() {
    if (attackFlashTimeoutRef.current) {
      clearTimeout(attackFlashTimeoutRef.current);
      attackFlashTimeoutRef.current = null;
    }
  }

  function pulseExpression(setter, lockSetter, value, ms = 900, fallback = "idle") {
    lockSetter(true);
    setter(value);
    const id = setTimeout(() => {
      setter(fallback);
      lockSetter(false);
    }, ms);
    expressionTimeouts.current.push(id);
  }

  function triggerAttackFlash(attackerKey, defenderKey, attackerName, defenderName) {
    clearAttackFlashTimer();

    setAttackFlash({
      id: `${Date.now()}-${Math.random()}`,
      attackerName,
      defenderName,
      attackerImage: CHARACTER_IMAGES[attackerKey].attack,
      defenderImage: CHARACTER_IMAGES[defenderKey].hit,
    });

    attackFlashTimeoutRef.current = setTimeout(() => {
      setAttackFlash(null);
      attackFlashTimeoutRef.current = null;
    }, 1900);
  }

  useEffect(() => {
    return () => {
      clearExpressionTimers();
      clearAttackFlashTimer();
    };
  }, []);

  function newSession() {
    sessionRef.current += 1;
    clearExpressionTimers();
    clearAttackFlashTimer();
    setAttackFlash(null);
  }

  function setFeedback(message, tone = "info") {
    setStatusMessage(message);
    setStatusTone(tone);
  }

  function resetSelection() {
    setSelectedIds([]);
    setChosenFive(null);
  }

  function clearHistory() {
    setPlayHistory([]);
    setExchangeRound(1);
  }

  function resetExpressions() {
    setOpponentExpression("idle");
    setPlayerExpression("idle");
    setOpponentExpressionLocked(false);
    setPlayerExpressionLocked(false);
  }

  function resetGameOnly(customMessage = "Player turn.") {
    const game = createInitialGame();
    setPlayerHand(game.playerHand);
    setAiHand(game.aiHand);
    setDeck(game.deck);
    setDiscardPile(game.discardPile);
    setSelectedIds([]);
    setChosenFive(null);
    setTurn("player");
    setStatusMessage(customMessage);
    setStatusTone("info");
    setPlayResult(null);
    setPlayerLastPlay(null);
    setAiLastPlay(null);
    setWinner(null);
    resetExpressions();
  }

  function startFreshGame(customMessage) {
    newSession();
    clearHistory();
    resetGameOnly(customMessage);
  }

  function restartCurrentGame() {
    startFreshGame(`Game ${gameNumber}. Player turn.`);
  }

  function handleFullReset() {
    newSession();
    setGameMode("campaign");
    setChallengeKey(null);
    setStage("chemunk");
    setGameNumber(1);
    setPlayerGamePoints(0);
    setAiGamePoints(0);
    setStageResult(null);
    clearHistory();
    resetGameOnly("Game 1. Player turn.");
  }

  function returnToChallengeMenu() {
    newSession();
    setGameMode("challenge");
    setChallengeKey(null);
    setStage("chemunk");
    setGameNumber(1);
    setPlayerGamePoints(0);
    setAiGamePoints(0);
    setStageResult(null);
    clearHistory();
    resetGameOnly("Choose a challenge stage.");
    setScreen("home");
    setHomePanel("challenge");
  }

  function openHome(panel = "menu") {
    newSession();
    setScreen("home");
    setHomePanel(panel);
    setAttackFlash(null);
  }

  function startCampaignFromHome() {
    setGameMode("campaign");
    setChallengeKey(null);
    setStage("chemunk");
    setGameNumber(1);
    setPlayerGamePoints(0);
    setAiGamePoints(0);
    setStageResult(null);
    clearHistory();
    resetGameOnly("Chemunk. Game 1. Player turn.");
    setScreen("game");
    setHomePanel("menu");
  }

  function openChallengeMenu() {
    setHomePanel("challenge");
  }

  function startChallengeFromHome(optionKey) {
    setGameMode("challenge");
    setChallengeKey(optionKey);
    setStage(optionKey);
    setGameNumber(1);
    setPlayerGamePoints(0);
    setAiGamePoints(0);
    setStageResult(null);
    clearHistory();
    const option = CHALLENGE_OPTIONS.find((item) => item.key === optionKey);
    resetGameOnly(`Challenge Mode. ${option?.name || optionKey}. Player turn.`);
    setScreen("game");
    setHomePanel("menu");
  }

  function openRules(lang) {
    setRulesLang(lang);
    setHomePanel("rules");
  }

  function toggleCard(id) {
    if (turn !== "player" || winner || stageResult) return;

    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  const selectedCards = useMemo(
    () =>
      selectedIds
        .map((id) => playerHand.find((card) => card.id === id))
        .filter(Boolean),
    [playerHand, selectedIds]
  );

  const mustChooseFive = useMemo(
    () => needsFivePlusChoice(selectedCards),
    [selectedCards]
  );

  const currentChallenge = challengeKey
    ? CHALLENGE_OPTIONS.find((option) => option.key === challengeKey)
    : null;

  function getManualDrawCount() {
    return gameMode === "challenge" && challengeKey === "chemeleon" ? 2 : 1;
  }

  function shouldAutoRefillEndTurn() {
    return gameMode === "challenge" && challengeKey === "chemtah";
  }

  function applyChemtahEndTurnRefill(hand, currentDeck, currentDiscardPile) {
    if (!shouldAutoRefillEndTurn() || hand.length === 0) {
      return {
        nextHand: hand,
        nextDeck: currentDeck,
        nextDiscardPile: currentDiscardPile,
        drawn: [],
      };
    }

    const refill = drawMultipleWithReshuffle(currentDeck, currentDiscardPile, 1);

    return {
      nextHand: [...hand, ...refill.drawn],
      nextDeck: refill.nextDeck,
      nextDiscardPile: refill.nextDiscardPile,
      drawn: refill.drawn,
    };
  }

  const preview = useMemo(() => {
    return buildFormula({
      tokens: selectedCards,
      chosenFive,
      validateFn: (formula) => ValidatorCore.validate(formula),
      mode: playerBuilderMode,
    });
  }, [selectedCards, chosenFive, playerBuilderMode]);

  useEffect(() => {
    if (winner || stageResult || playerExpressionLocked) return;

    if (turn === "player" && selectedCards.length > 0) {
      setPlayerExpression("think");
      return;
    }

    setPlayerExpression("idle");
  }, [selectedCards, turn, winner, stageResult, playerExpressionLocked]);

  useEffect(() => {
    if (winner || stageResult || opponentExpressionLocked) return;

    if (turn === "ai") {
      setOpponentExpression("think");
    } else {
      setOpponentExpression("idle");
    }
  }, [turn, winner, stageResult, opponentExpressionLocked]);

  useEffect(() => {
    if (stageResult === "cleared" || stageResult === "advance") {
      clearExpressionTimers();
      setPlayerExpression("congrats");
      setOpponentExpression("congrats");
      setPlayerExpressionLocked(true);
      setOpponentExpressionLocked(true);
      return;
    }

    if (winner === "player") {
      clearExpressionTimers();
      setPlayerExpression("congrats");
      setOpponentExpression("hit");
      setPlayerExpressionLocked(true);
      setOpponentExpressionLocked(true);
      return;
    }

    if (winner === "ai") {
      clearExpressionTimers();
      setOpponentExpression("congrats");
      setPlayerExpression("hit");
      setPlayerExpressionLocked(true);
      setOpponentExpressionLocked(true);
    }
  }, [stageResult, winner]);

  function pushHistory(side, round, formula, displayFormula) {
    setPlayHistory((prev) => [
      ...prev,
      {
        id: `${side}-${round}-${prev.length + 1}`,
        side,
        round,
        formula,
        displayFormula,
        tokens: tokeniseFormulaForSea(formula),
      },
    ]);
  }

  function finishGame(winnerKey) {
    if (winner) return winnerKey;

    clearExpressionTimers();
    clearAttackFlashTimer();
    setAttackFlash(null);

    if (winnerKey === "player") {
      setWinner("player");
      setFeedback("Player wins this game.", "success");
      setPlayerGamePoints((prev) => prev + 1);
      setPlayerExpression("congrats");
      setOpponentExpression("hit");
      setPlayerExpressionLocked(true);
      setOpponentExpressionLocked(true);
      return "player";
    }

    if (winnerKey === "ai") {
      setWinner("ai");
      setFeedback("AI wins this game.", "warning");
      setAiGamePoints((prev) => prev + 1);
      setOpponentExpression("congrats");
      setPlayerExpression("hit");
      setPlayerExpressionLocked(true);
      setOpponentExpressionLocked(true);
      return "ai";
    }

    return null;
  }

  function checkWinner(nextPlayerHand, nextAiHand) {
    if (nextPlayerHand.length === 0) return finishGame("player");
    if (nextAiHand.length === 0) return finishGame("ai");
    return null;
  }

  function handlePlay() {
    if (turn !== "player" || winner || stageResult) return;

    if (selectedCards.length === 0) {
      setFeedback("Select cards first.", "error");
      return;
    }

    if (mustChooseFive && !chosenFive) {
      setFeedback("Choose a value for 5+ first.", "error");
      return;
    }

    const built = buildFormula({
      tokens: selectedCards,
      chosenFive,
      validateFn: (formula) => ValidatorCore.validate(formula),
      mode: playerBuilderMode,
    });

    const rawValidation = ValidatorCore.validate(built.formula);
const challengeValidation = applyChallengePlayRule({
  ok: rawValidation.ok,
  cards: selectedCards,
  formula: built.formula,
  gameMode,
  challengeKey,
});

const validation = challengeValidation.ok
  ? rawValidation
  : { ...rawValidation, ok: false, reason: challengeValidation.reason };
    setPlayResult({ built, validation });

    if (!validation.ok) {
      setFeedback(validation.reason, "error");
      pulseExpression(setPlayerExpression, setPlayerExpressionLocked, "hit", 700);
      return;
    }

    let nextPlayerHand = removeCardsFromHand(playerHand, selectedCards);
    const attackTriggered = isAttackPlay(selectedCards, gameMode, challengeKey);

    let nextAiHand = aiHand;
    let nextDeck = deck;
    let nextDiscardPile = [...discardPile, ...selectedCards];
    let attackMessage = "";
    let refillMessage = "";

    if (attackTriggered) {
      const attackDraw = drawMultipleWithReshuffle(
        deck,
        nextDiscardPile,
        ATTACK_DRAW_PENALTY
      );

      nextAiHand = [...aiHand, ...attackDraw.drawn];
      nextDeck = attackDraw.nextDeck;
      nextDiscardPile = attackDraw.nextDiscardPile;
      attackMessage =
        attackDraw.drawn.length > 0
          ? ` Attack! ${currentStage.name} draws ${attackDraw.drawn.length}.`
          : " Attack triggered.";
    }

    setPlayerLastPlay({
      formula: built.formula,
      displayFormula: built.displayFormula,
      reason: validation.reason,
    });

    pushHistory("player", exchangeRound, built.formula, built.displayFormula);
    resetSelection();

    if (attackTriggered) {
      pulseExpression(setPlayerExpression, setPlayerExpressionLocked, "attack", 950);
      pulseExpression(setOpponentExpression, setOpponentExpressionLocked, "hit", 1150);
      triggerAttackFlash("player", stage, "Player", currentStage.name);
    } else {
      setPlayerExpression("idle");
    }

    if (nextPlayerHand.length === 0) {
      setPlayerHand(nextPlayerHand);
      setAiHand(nextAiHand);
      setDeck(nextDeck);
      setDiscardPile(nextDiscardPile);
      const gameWinner = checkWinner(nextPlayerHand, nextAiHand);
      if (gameWinner) return;
    }

    const refill = applyChemtahEndTurnRefill(nextPlayerHand, nextDeck, nextDiscardPile);
    nextPlayerHand = refill.nextHand;
    nextDeck = refill.nextDeck;
    nextDiscardPile = refill.nextDiscardPile;
    if (refill.drawn.length > 0) {
      refillMessage = ` End-turn refill: you draw ${refill.drawn.length}.`;
    }

    setPlayerHand(nextPlayerHand);
    setAiHand(nextAiHand);
    setDeck(nextDeck);
    setDiscardPile(nextDiscardPile);

    const gameWinner = checkWinner(nextPlayerHand, nextAiHand);
    if (gameWinner) return;

    setTurn("ai");
    setFeedback(
      `You played ${built.displayFormula}.${attackMessage}${refillMessage}`,
      attackTriggered ? "success" : "info"
    );
  }

  function handlePlayerDraw() {
    if (turn !== "player" || winner || stageResult) return;

    const drawCount = getManualDrawCount();
    const drawResult = drawMultipleWithReshuffle(deck, discardPile, drawCount);

    if (drawResult.drawn.length === 0) {
      setFeedback("No cards available to draw.", "error");
      return;
    }

    let nextPlayerHand = [...playerHand, ...drawResult.drawn];
    let nextDeck = drawResult.nextDeck;
    let nextDiscardPile = drawResult.nextDiscardPile;
    let refillMessage = "";

    const refill = applyChemtahEndTurnRefill(nextPlayerHand, nextDeck, nextDiscardPile);
    nextPlayerHand = refill.nextHand;
    nextDeck = refill.nextDeck;
    nextDiscardPile = refill.nextDiscardPile;
    if (refill.drawn.length > 0) {
      refillMessage = ` End-turn refill: you draw ${refill.drawn.length}.`;
    }

    setDeck(nextDeck);
    setDiscardPile(nextDiscardPile);
    setPlayerHand(nextPlayerHand);
    resetSelection();
    setTurn("ai");
    setFeedback(`You drew ${drawResult.drawn.map((card) => card.value).join(", ")}.${refillMessage}`, "info");
  }

  useEffect(() => {
    if (turn !== "ai" || winner || stageResult) return;

    const effectSession = sessionRef.current;

    const timer = setTimeout(() => {
      if (sessionRef.current !== effectSession) return;

      const move = findPlayableAiMove(
        aiHand,
        (formula) => ValidatorCore.validate(formula),
        aiBuilderMode,
        aiStrategy
      );

      if (sessionRef.current !== effectSession) return;

      if (!move) {
        const drawResult = drawMultipleWithReshuffle(deck, discardPile, 1);

        if (sessionRef.current !== effectSession) return;

        if (drawResult.drawn.length === 0) {
          setAiLastPlay({
            formula: "",
            displayFormula: "No move",
            reason: "AI found no valid move",
          });
          setTurn("player");
          setFeedback("AI found no move.", "info");
          setOpponentExpression("idle");
          return;
        }

        let nextAiHand = [...aiHand, ...drawResult.drawn];
        let nextDeck = drawResult.nextDeck;
        let nextDiscardPile = drawResult.nextDiscardPile;
        let refillMessage = "";

        const refill = applyChemtahEndTurnRefill(nextAiHand, nextDeck, nextDiscardPile);
        nextAiHand = refill.nextHand;
        nextDeck = refill.nextDeck;
        nextDiscardPile = refill.nextDiscardPile;
        if (refill.drawn.length > 0) {
          refillMessage = ` End-turn refill: ${currentStage.name} draws ${refill.drawn.length}.`;
        }

        setDeck(nextDeck);
        setDiscardPile(nextDiscardPile);
        setAiHand(nextAiHand);
        setAiLastPlay({
          formula: "",
          displayFormula: `Draw ${drawResult.drawn.map((card) => card.value).join(", ")}`,
          reason: "AI drew a card",
        });
        setExchangeRound((prev) => prev + 1);
        setTurn("player");
        setFeedback(`AI drew ${drawResult.drawn.map((card) => card.value).join(", ")}.${refillMessage}`, "info");
        setOpponentExpression("idle");
        return;
      }

      const nextAiHandAfterPlay = removeCardsFromHand(aiHand, move.cards);
      const attackTriggered = isAttackPlay(move.cards, gameMode, challengeKey);

      let nextPlayerHand = playerHand;
      let nextDeck = deck;
      let nextDiscardPile = [...discardPile, ...move.cards];
      let attackMessage = "";

      if (attackTriggered) {
        const attackDraw = drawMultipleWithReshuffle(
          deck,
          nextDiscardPile,
          ATTACK_DRAW_PENALTY
        );

        nextPlayerHand = [...playerHand, ...attackDraw.drawn];
        nextDeck = attackDraw.nextDeck;
        nextDiscardPile = attackDraw.nextDiscardPile;
        attackMessage =
          attackDraw.drawn.length > 0
            ? ` Attack! You draw ${attackDraw.drawn.length}.`
            : " Attack triggered.";
      }

      if (sessionRef.current !== effectSession) return;

      let resolvedAiHand = nextAiHandAfterPlay;
      let resolvedPlayerHand = nextPlayerHand;
      let resolvedDeck = nextDeck;
      let resolvedDiscardPile = nextDiscardPile;
      let refillMessage = "";

      setAiLastPlay({
        formula: move.formula,
        displayFormula: move.displayFormula,
        reason: move.reason,
      });

      pushHistory("ai", exchangeRound, move.formula, move.displayFormula);

      if (attackTriggered) {
        pulseExpression(setOpponentExpression, setOpponentExpressionLocked, "attack", 950);
        pulseExpression(setPlayerExpression, setPlayerExpressionLocked, "hit", 1150);
        triggerAttackFlash(stage, "player", currentStage.name, "Player");
      } else {
        setOpponentExpression("idle");
      }

      if (resolvedAiHand.length === 0) {
        setAiHand(resolvedAiHand);
        setPlayerHand(resolvedPlayerHand);
        setDeck(resolvedDeck);
        setDiscardPile(resolvedDiscardPile);
        const gameWinner = checkWinner(resolvedPlayerHand, resolvedAiHand);
        if (gameWinner) return;
      }

      const refill = applyChemtahEndTurnRefill(resolvedAiHand, resolvedDeck, resolvedDiscardPile);
      resolvedAiHand = refill.nextHand;
      resolvedDeck = refill.nextDeck;
      resolvedDiscardPile = refill.nextDiscardPile;
      if (refill.drawn.length > 0) {
        refillMessage = ` End-turn refill: ${currentStage.name} draws ${refill.drawn.length}.`;
      }

      setAiHand(resolvedAiHand);
      setPlayerHand(resolvedPlayerHand);
      setDeck(resolvedDeck);
      setDiscardPile(resolvedDiscardPile);

      const gameWinner = checkWinner(resolvedPlayerHand, resolvedAiHand);
      if (gameWinner) return;

      setExchangeRound((prev) => prev + 1);
      setTurn("player");
      setFeedback(
        `AI played ${move.displayFormula}.${attackMessage}${refillMessage}`,
        attackTriggered ? "warning" : "info"
      );
    }, 500);

    return () => clearTimeout(timer);
  }, [
    turn,
    winner,
    stageResult,
    aiHand,
    deck,
    discardPile,
    playerHand,
    stage,
    exchangeRound,
    currentStage.name,
  ]);

  function handleNextGame() {
    if (!winner || gameNumber >= GAMES_PER_STAGE) return;
    setGameNumber((prev) => prev + 1);
    startFreshGame(`Game ${gameNumber + 1}. Player turn.`);
  }

  function handleResolveStage() {
    if (gameNumber !== GAMES_PER_STAGE || !winner) return;

    newSession();
    clearHistory();

    if (playerGamePoints > aiGamePoints) {
  const currentIndex = STAGE_ORDER.indexOf(stage);

  if (currentIndex === STAGE_ORDER.length - 1) {
  setStageResult("campaignCleared");
  setFeedback("Campaign cleared. Challenge mode unlocked.", "success");
  return;
}

  setStageResult("advance");
  setFeedback("Stage cleared.", "success");
  return;
}

    setStageResult("retry");
    setFeedback("Stage failed.", "error");
  }

  function handleAdvanceStage() {
    const currentIndex = STAGE_ORDER.indexOf(stage);
    if (currentIndex === -1 || currentIndex === STAGE_ORDER.length - 1) return;

    const nextStage = STAGE_ORDER[currentIndex + 1];

    newSession();
    setStage(nextStage);
    setGameNumber(1);
    setPlayerGamePoints(0);
    setAiGamePoints(0);
    setStageResult(null);
    clearHistory();
    resetGameOnly(`${STAGES[nextStage].name}. Game 1. Player turn.`);
  }

  function handleRetryStage() {
    newSession();
    setGameNumber(1);
    setPlayerGamePoints(0);
    setAiGamePoints(0);
    setStageResult(null);
    clearHistory();
    resetGameOnly(`Retry ${currentStage.name}. Game 1. Player turn.`);
  }

function handleTopRightAction() {
  if (stageResult === "campaignCleared") {
    openChallengeMenu();
    setScreen("home");
    return;
  }

  if (stageResult === "cleared") {
    if (gameMode === "challenge") {
      returnToChallengeMenu();
    } else {
      handleFullReset();
    }
    return;
  }

  if (stageResult === "advance") {
    if (gameMode === "challenge") {
      returnToChallengeMenu();
    } else {
      handleAdvanceStage();
    }
    return;
  }

  if (stageResult === "retry") {
    handleRetryStage();
    return;
  }

  if (winner && gameNumber < GAMES_PER_STAGE) {
    handleNextGame();
    return;
  }

  if (winner && gameNumber === GAMES_PER_STAGE && !stageResult) {
    handleResolveStage();
    return;
  }

  restartCurrentGame();
}

  function getTopRightLabel() {
  if (stageResult === "campaignCleared") return "Go to Challenges";
  if (stageResult === "cleared") return gameMode === "challenge" ? "Back to Challenge" : "Restart Campaign";
  if (stageResult === "advance") return gameMode === "challenge" ? "Back to Challenge" : "Next Stage";
  if (stageResult === "retry") return "Retry Stage";
  if (winner && gameNumber < GAMES_PER_STAGE) return "Next Game";
  if (winner && gameNumber === GAMES_PER_STAGE && !stageResult) return "Resolve Stage";
  return "Restart Game";
}

  const canAct = turn === "player" && !winner && !stageResult;
  const playLabel = preview.displayFormula || "(empty)";
  const hasSelection = selectedCards.length > 0;
  const rawPreviewValidation =
  hasSelection && !mustChooseFive ? ValidatorCore.validate(preview.formula) : null;

const previewValidation =
  rawPreviewValidation && rawPreviewValidation.ok
    ? { ...rawPreviewValidation, ...applyChallengePlayRule({
    ok: rawPreviewValidation.ok,
    cards: selectedCards,
    formula: preview.formula,
    gameMode,
    challengeKey,
  }) }
    : rawPreviewValidation;
  const attackPreview = isAttackPlay(selectedCards, gameMode, challengeKey);
  const previewStatus = !hasSelection
    ? { tone: "idle", label: "No cards selected", detail: "Select cards to build a formula.", accent: UI.textMuted, bg: "linear-gradient(180deg, rgba(23,33,50,0.98), rgba(15,23,42,0.95))" }
    : mustChooseFive && !chosenFive
    ? { tone: "warning", label: "Choose 5+ value", detail: "Select 5, 6, 7, or 8 before playing.", accent: "#f59e0b", bg: "linear-gradient(180deg, rgba(71,45,12,0.98), rgba(120,53,15,0.90))" }
    : previewValidation && !previewValidation.ok
    ? { tone: "error", label: "Invalid formula", detail: previewValidation.reason, accent: "#f87171", bg: "linear-gradient(180deg, rgba(69,22,28,0.98), rgba(127,29,29,0.92))" }
    : attackPreview
    ? { tone: "attack", label: "Attack play", detail: `Opponent draws ${ATTACK_DRAW_PENALTY}.`, accent: "#fb923c", bg: "linear-gradient(180deg, rgba(79,35,10,0.98), rgba(154,52,18,0.92))" }
    : { tone: "ready", label: "Ready to play", detail: "Valid formula.", accent: UI.player, bg: "linear-gradient(180deg, rgba(20,50,95,0.98), rgba(29,78,216,0.86))" };
  const playEnabled = canAct && hasSelection && !(mustChooseFive && !chosenFive) && (!previewValidation || previewValidation.ok);

  const recentRounds = [...new Set(playHistory.map((entry) => entry.round))]
    .sort((a, b) => a - b)
    .slice(-HISTORY_ROUNDS_TO_KEEP);

  const recentHistory = playHistory.filter((entry) => recentRounds.includes(entry.round));
  const aiHistory = recentHistory.filter((entry) => entry.side === "ai");
  const playerHistory = recentHistory.filter((entry) => entry.side === "player");

  const messageStyle = {
    info: { border: "rgba(148, 163, 184, 0.28)", bg: "rgba(19,28,43,0.92)", color: UI.textSoft },
    success: { border: "rgba(34, 197, 94, 0.28)", bg: "rgba(20,83,45,0.88)", color: "#bbf7d0" },
    warning: { border: "rgba(245, 158, 11, 0.32)", bg: "rgba(120,53,15,0.88)", color: "#fde68a" },
    error: { border: "rgba(239, 68, 68, 0.28)", bg: "rgba(127,29,29,0.88)", color: "#fecaca" },
  }[statusTone] || { border: `1px solid ${UI.border}`, bg: UI.panelStrong, color: UI.textSoft };

const rulesCopy = {
  en: {
    title: "How to Play",
    sections: [
      {
        title: "Goal",
        items: [
          "Use the cards in your hand to form valid chemical formulae, play one set at a time, and continue until all cards in hand have been played."
        ]
      },
      {
        title: "Valid formulae",
        items: [
          "Ionic compounds: only 1 type of cation + 1 type of anion",
          "Inorganic covalent compounds: only 2 elements",
          "Organic compounds: only 1 carbon atom",
          "Some common acids are accepted as special cases"
        ]
      },
      {
        title: "Notes",
        items: [
          "Each turn, you may either play one chemical formula or draw 1 card",
          "Brackets are added automatically by the system and are not playable cards",
          "The game uses a simplified chemistry rule set, so some real formulae may still be rejected",
          "5+ can be assigned as 5, 6, 7, or 8",
          "5+ Attack and five-card Attack are separate rules and depend on the current stage"
        ]
      }
    ]
  },

  zh: {
    title: "玩法說明",
    sections: [
      {
        title: "遊戲目標",
        items: [
          "利用手上的卡牌組成有效化學式，作為一次出牌，直至出完所有手牌。"
        ]
      },
      {
        title: "有效化學式",
        items: [
          "離子化合物：只接受 1 種陽離子 + 1 種陰離子",
          "無機共價化合物：只接受 2 種元素",
          "有機化合物：只接受 1 個碳原子",
          "部分常見酸類：作特例接受"
        ]
      },
      {
        title: "補充規則",
        items: [
          "每一回合可以選擇打出一組化學式，或者抽一張牌",
          "括號只是系統自動補上的格式，不是可獨立打出的卡牌",
          "本遊戲只採用一套簡化化學規則；有些真實存在的化學式，若超出本遊戲規則範圍，仍會被判為不可接受",
          "5+ 可指定為 5、6、7 或 8",
          "5+攻擊與五張牌攻擊是兩條獨立規則，請按當前關卡規則處理"
        ]
      }
    ]
  }
};

const rulesContent = rulesCopy[rulesLang] || rulesCopy.zh;

  const homeScreen = (
    <div
      style={{
  width: STAGE_W,
  minHeight: STAGE_H,
  height: "auto",
  transform: `scale(${scale})`,
  transformOrigin: "top left",
  background:
    "linear-gradient(180deg, rgba(8,17,31,0.96), rgba(15,23,42,0.98)), linear-gradient(180deg, #0f172a, #1e293b)",
  fontFamily:
    'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  boxSizing: "border-box",
  padding: 28,
  overflowY: "auto",
  overflowX: "hidden",
  borderRadius: 32,
  border: `1px solid ${UI.border}`,
  boxShadow: UI.shadowLg,
  position: "relative",
}}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: 32,
          background:
            "radial-gradient(circle at 16% 18%, rgba(245,158,11,0.10), transparent 22%), radial-gradient(circle at 84% 16%, rgba(37,99,235,0.10), transparent 24%), radial-gradient(circle at 56% 84%, rgba(20,184,166,0.08), transparent 22%)",
          pointerEvents: "none",
        }}
      />

      <div
        style={{
          position: "relative",
          zIndex: 1,
          display: "grid",
          gridTemplateRows: "auto 1fr",
          gap: 20,
          height: "100%",
        }}
      >
        <div style={{ position: "relative", minHeight: 148 }}>
          <div
  style={{
    position: "absolute",
    top: 0,
    right: 0,
    display: "flex",
    gap: 8,
    flexWrap: "wrap",
    justifyContent: "flex-end",
  }}
>
  <TopLinkButton href={STUDENT_GUIDE_URL}>Student Guide</TopLinkButton>
  <TopLinkButton href={STUDENT_GUIDE_ZH_URL}>學生指南</TopLinkButton>
  {homePanel !== "menu" ? (
    <SmallTopButton onClick={() => setHomePanel("menu")}>Menu</SmallTopButton>
  ) : null}
</div>

          <div
            style={{
              maxWidth: 820,
              margin: "0 auto",
              textAlign: "center",
              display: "grid",
              gap: 10,
              justifyItems: "center",
              paddingTop: 6,
            }}
          >
            <div style={{ fontSize: 18, fontWeight: 900, color: "#f8fafc", letterSpacing: 2.2, textTransform: "uppercase" }}>
              CHEMISPLAY
            </div>
            <div style={{ fontSize: 54, fontWeight: 1000, lineHeight: 0.98, color: UI.text, letterSpacing: "-0.03em", margin: 0, textShadow: "0 2px 10px rgba(15, 23, 42, 0.22)" }}>
              花鼠・駱駝・化學家
            </div>
            <div style={{ fontSize: 22, fontWeight: 800, lineHeight: 1.35, color: "#dbeafe", maxWidth: 760, margin: 0 }}>
              Learn chemistry through card play
            </div>
            
          </div>
        </div>

        {homePanel === "menu" ? (
  <div
    style={{
      display: "grid",
      gridTemplateColumns: "minmax(0, 560px)",
      justifyContent: "center",
      gap: 24,
      alignItems: "stretch",
      minHeight: 0,
    }}
  >
    <div
      style={{
        borderRadius: 28,
        border: "1px solid rgba(148, 163, 184, 0.24)",
        background: "linear-gradient(180deg, rgba(24,34,52,0.96), rgba(33,46,69,0.96))",
        boxShadow: "0 18px 40px rgba(2, 6, 23, 0.34)",
        padding: 22,
        display: "grid",
        gap: 14,
        alignContent: "start",
      }}
    >
      <MenuButton
        label="通關模式 / Campaign"
        sublabel="依序挑戰 Chemunk、Chemel、Chemist。"
        onClick={startCampaignFromHome}
        accent={STAGES.chemunk.accent}
        soft="rgba(245,158,11,0.28)"
      />
      <MenuButton
        label="挑戰模式 / Challenge"
        sublabel="進入 Chemtah、Chemeleon、Chempanzee 三關挑戰。"
        onClick={openChallengeMenu}
        accent="#7c3aed"
        soft="rgba(124,58,237,0.22)"
      />
      <MenuButton
        label="English Rules"
        sublabel="Read a compact rules summary in English."
        onClick={() => openRules("en")}
        accent="#2563eb"
        soft="rgba(37,99,235,0.22)"
      />
      <MenuButton
        label="中文說明"
        sublabel="閱讀簡潔中文版玩法說明。"
        onClick={() => openRules("zh")}
        accent="#0f766e"
        soft="rgba(20,184,166,0.22)"
      />

      <div
  style={{
    display: "grid",
    gap: 6,
    justifyItems: "center",
    textAlign: "center",
    fontSize: 14,
    lineHeight: 1.5,
    color: UI.textSoft,
  }}
>
  <div style={{ fontSize: 15, fontWeight: 900, color: "#f8fafc" }}>
    Alpha v0.1.0
  </div>

  <div>Alpha build. Feedback and bug reports are welcome.</div>

  <div>辭職老師 workhardplaycards</div>

  <div>
    YouTube:{" "}
    <a
      href="https://www.youtube.com/@workhardplaycards2"
      target="_blank"
      rel="noreferrer"
      style={{
        color: "#67e8f9",
        textDecoration: "none",
        fontWeight: 700,
      }}
    >
      @workhardplaycards2
    </a>
  </div>

  <div>
    Threads:{" "}
    <a
      href="https://www.threads.com/@dsebiopark"
      target="_blank"
      rel="noreferrer"
      style={{
        color: "#67e8f9",
        textDecoration: "none",
        fontWeight: 700,
      }}
    >
      @dsebiopark
    </a>
  </div>
</div>
    </div>
  </div>

        ) : homePanel === "challenge" ? (
          <div
            style={{
              borderRadius: 28,
              border: `1px solid ${UI.borderStrong}`,
              background: "linear-gradient(180deg, rgba(18,27,42,0.98), rgba(29,42,64,0.96))",
              boxShadow: UI.shadowMd,
              padding: 22,
              display: "grid",
              gridTemplateRows: "auto auto 1fr",
              gap: 16,
              minHeight: 0,
            }}
          >
            <div
  style={{
    display: "grid",
    gridTemplateColumns: "1fr auto 1fr",
    alignItems: "start",
    gap: 12,
  }}
>
  <div />

  <div
    style={{
      display: "grid",
      gap: 8,
      justifyItems: "center",
      textAlign: "center",
    }}
  >
    <div
      style={{
        fontSize: 14,
        fontWeight: 900,
        letterSpacing: 1.1,
        textTransform: "uppercase",
        color: "#8b5cf6",
      }}
    >
      Challenge Mode
    </div>

    <div
      style={{
        fontSize: 34,
        fontWeight: 950,
        color: "#f8fafc",
        lineHeight: 1.05,
      }}
    >
      Challenge Selection
    </div>
  </div>

  <div
    style={{
      display: "flex",
      gap: 8,
      justifySelf: "end",
    }}
  >
    <SmallTopButton onClick={() => setHomePanel("menu")}>Back</SmallTopButton>
  </div>
</div>

                        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 14, alignContent: "start" }}>
              {CHALLENGE_OPTIONS.map((option) => (
                <button
                  key={option.key}
                  onClick={() => startChallengeFromHome(option.key)}
                  style={{
                    borderRadius: 22,
                    border: `1px solid ${option.accent}55`,
                    background: `linear-gradient(180deg, rgba(15,23,42,0.94), ${option.soft})`,
                    boxShadow: "0 14px 28px rgba(2, 6, 23, 0.28)",
                    padding: 18,
                    display: "grid",
                    gap: 8,
                    textAlign: "left",
                    cursor: "pointer",
                  }}
                >
                  <div
  style={{
    width: 84,
    height: 84,
    borderRadius: 20,
    overflow: "hidden",
    border: `1px solid ${option.accent}55`,
    background: "rgba(15,23,42,0.75)",
    boxShadow: "0 10px 22px rgba(2, 6, 23, 0.24)",
  }}
>
  <img
    src={option.image}
    alt={option.name}
    style={{
      width: "100%",
      height: "100%",
      objectFit: "cover",
      objectPosition: "center center",
      display: "block",
    }}
  />
</div>
                  <div style={{ fontSize: 24, fontWeight: 900, color: "#f8fafc" }}>{option.name}</div>
                  <div style={{ fontSize: 15, lineHeight: 1.45, color: UI.textSoft }}>{option.summary}</div>
                  <div style={{ fontSize: 12, fontWeight: 800, color: option.accent, letterSpacing: 0.6, textTransform: "uppercase" }}>
                    Start challenge
                  </div>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div
            style={{
              borderRadius: 28,
              border: `1px solid ${UI.borderStrong}`,
              background: "linear-gradient(180deg, rgba(18,27,42,0.98), rgba(29,42,64,0.96))",
              boxShadow: UI.shadowMd,
              padding: 22,
              display: "grid",
              gridTemplateRows: "auto 1fr",
              gap: 16,
              minHeight: 0,
            }}
          >
            <div
  style={{
    display: "grid",
    gridTemplateColumns: "1fr auto 1fr",
    alignItems: "start",
    gap: 12,
  }}
>
  <div />

  <div
    style={{
      display: "grid",
      gap: 6,
      justifyItems: "center",
      textAlign: "center",
    }}
  >
    <div
      style={{
        fontSize: 14,
        fontWeight: 900,
        letterSpacing: 1.1,
        textTransform: "uppercase",
        color: rulesLang === "en" ? UI.player : "#2dd4bf",
      }}
    >
      {rulesLang === "en" ? "English rules" : "中文說明"}
    </div>

    <div
      style={{
        fontSize: 34,
        fontWeight: 950,
        color: "#f8fafc",
        lineHeight: 1.05,
      }}
    >
      {rulesContent.title}
    </div>
  </div>

  <div
    style={{
      display: "flex",
      gap: 8,
      justifySelf: "end",
    }}
  >
    <SmallTopButton onClick={() => setHomePanel("menu")}>Back</SmallTopButton>
  </div>
</div>

            <div
  style={{
    display: "grid",
    gap: 14,
    alignContent: "start",
    paddingBottom: 24,
  }}
>
  {rulesContent.sections.map((section, sectionIndex) => (
    <div
      key={sectionIndex}
      style={{
        borderRadius: 18,
        border: `1px solid ${UI.border}`,
        background: "linear-gradient(180deg, rgba(30,41,59,0.92), rgba(15,23,42,0.90))",
        padding: "16px 18px",
        display: "grid",
        gap: 12,
      }}
    >
      <div
        style={{
          fontSize: 18,
          fontWeight: 900,
          color: "#f8fafc",
          lineHeight: 1.2,
          textAlign: "center",
        }}
      >
        {section.title}
      </div>

      <div
        style={{
          display: "grid",
          gap: 10,
          maxWidth: 760,
          width: "100%",
          margin: "0 auto",
        }}
      >
        {section.items.map((item, itemIndex) => (
          <div
            key={itemIndex}
            style={{
              fontSize: 15,
              lineHeight: 1.65,
              color: UI.textSoft,
              textAlign: "left",
              paddingLeft: 4,
            }}
          >
            • {item}
          </div>
        ))}
      </div>
    </div>
  ))}
</div>
          </div>
        )}
      </div>
    </div>
  );

  const overlayConfig =
    stageResult === "cleared"
      ? gameMode === "challenge"
        ? {
            title: "Challenge cleared",
            subtitle: `${currentChallenge?.name || "Challenge"} completed.`,
            accent: "#16a34a",
            actionLabel: "Back to Challenge",
            onAction: returnToChallengeMenu,
            leftTitle: "Player",
            leftImage: CHARACTER_IMAGES.player.congrats,
            rightTitle: currentChallenge?.name || currentStage.name,
            rightImage: CHARACTER_IMAGES[stage].congrats,
          }
        : {
            title: "Campaign cleared",
            subtitle: "You completed Chemunk, Chemel, and Chemist.",
            accent: "#16a34a",
            actionLabel: "Restart Campaign",
            onAction: handleFullReset,
            leftTitle: "Player",
            leftImage: CHARACTER_IMAGES.player.congrats,
            rightTitle: currentStage.name,
            rightImage: CHARACTER_IMAGES[stage].congrats,
          }
      : stageResult === "advance"
? gameMode === "challenge"
  ? {
      title: `${currentStage.name} cleared`,
      subtitle: `You won the stage ${playerGamePoints}–${aiGamePoints}.`,
      accent: currentStage.accent,
      actionLabel: "Back to Challenge",
      onAction: returnToChallengeMenu,
      secondaryLabel: "Restart This Game",
      onSecondary: restartCurrentGame,
      leftTitle: "Player",
      leftImage: CHARACTER_IMAGES.player.congrats,
      rightTitle: currentStage.name,
      rightImage: CHARACTER_IMAGES[stage].congrats,
    }
  : {
      title: `${currentStage.name} cleared`,
      subtitle: `You won the stage ${playerGamePoints}–${aiGamePoints}.`,
      accent: currentStage.accent,
      actionLabel: "Next Stage",
      onAction: handleAdvanceStage,
      secondaryLabel: "Restart This Game",
      onSecondary: restartCurrentGame,
      leftTitle: "Player",
      leftImage: CHARACTER_IMAGES.player.congrats,
      rightTitle: currentStage.name,
      rightImage: CHARACTER_IMAGES[stage].congrats,
    }
      : stageResult === "retry"
      ? {
          title: `${currentStage.name} failed`,
          subtitle: `Stage score ${playerGamePoints}–${aiGamePoints}.`,
          accent: "#dc2626",
          actionLabel: "Restart Stage",
          onAction: handleRetryStage,
          secondaryLabel: "Restart This Game",
          onSecondary: restartCurrentGame,
          leftTitle: currentStage.name,
          leftImage: CHARACTER_IMAGES[stage].congrats,
          rightTitle: "Player",
          rightImage: CHARACTER_IMAGES.player.hit,
        }
      : winner === "player"
      ? {
          title: "Game won",
          subtitle: `You won game ${gameNumber}.`,
          accent: "#16a34a",
          actionLabel: gameNumber < GAMES_PER_STAGE ? "Next Game" : "Resolve Stage",
          onAction: handleTopRightAction,
          secondaryLabel: "Restart This Game",
          onSecondary: restartCurrentGame,
          leftTitle: "Player",
          leftImage: CHARACTER_IMAGES.player.congrats,
          rightTitle: currentStage.name,
          rightImage: CHARACTER_IMAGES[stage].hit,
        }
      : winner === "ai"
      ? {
          title: "Game lost",
          subtitle: `${currentStage.name} won game ${gameNumber}.`,
          accent: "#f59e0b",
          actionLabel: gameNumber < GAMES_PER_STAGE ? "Next Game" : "Resolve Stage",
          onAction: handleTopRightAction,
          secondaryLabel: "Restart This Game",
          onSecondary: restartCurrentGame,
          leftTitle: currentStage.name,
          leftImage: CHARACTER_IMAGES[stage].congrats,
          rightTitle: "Player",
          rightImage: CHARACTER_IMAGES.player.hit,
        }
      : null;

  if (screen === "home") {
    return (
      <div
        style={{
          position: "fixed",
          inset: 0,
          width: "100vw",
          height: "100vh",
          overflow: "hidden",
          background: "#0f172a",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: OUTER_PAD,
          boxSizing: "border-box",
        }}
      >
        <div
          style={{
            width: STAGE_W * scale,
            height: STAGE_H * scale,
            position: "relative",
          }}
        >
          {homeScreen}
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        width: "100vw",
        height: "100vh",
        overflow: "hidden",
        background: "#0f172a",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: OUTER_PAD,
        boxSizing: "border-box",
      }}
    >
      <div
        style={{
          width: STAGE_W * scale,
          height: STAGE_H * scale,
          position: "relative",
        }}
      >
        <div
          style={{
            width: STAGE_W,
            height: STAGE_H,
            transform: `scale(${scale})`,
            transformOrigin: "top left",
            background:
              "linear-gradient(180deg, rgba(8,17,31,0.94), rgba(15,23,42,0.96)), linear-gradient(180deg, #0f172a, #1e293b)",
            fontFamily:
              'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
            boxSizing: "border-box",
            padding: 18,
            overflow: "hidden",
            borderRadius: 32,
            border: `1px solid ${UI.border}`,
            boxShadow: UI.shadowLg,
            position: "relative",
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: 32,
              background: `radial-gradient(circle at 12% 12%, ${currentStage.tint}, transparent 24%), radial-gradient(circle at 86% 14%, rgba(37,99,235,0.10), transparent 26%)`,
              pointerEvents: "none",
            }}
          />

          {attackFlash ? <AttackFlashOverlay data={attackFlash} /> : null}

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "220px minmax(0, 1fr) 226px",
              gridTemplateRows: "224px 262px 238px",
              gridTemplateAreas: `
                "leftRail oppHand sidebar"
                "leftRail center sidebar"
                "leftRail playerHand sidebar"
              `,
              gap: 14,
              height: "100%",
              position: "relative",
              zIndex: 1,
            }}
          >
            <div
              style={{
                gridArea: "leftRail",
                display: "grid",
                gridTemplateRows: "1fr 1fr",
                gap: 14,
                minHeight: 0,
              }}
            >
              <SidePortrait
                title={currentStage.name}
                icon={currentStage.icon}
                imageSrc={CHARACTER_IMAGES[stage][opponentExpression]}
                score={aiGamePoints}
                accent={currentStage.accent}
                accentSoft={currentStage.accentSoft}
                tint={currentStage.tint}
              />

              <SidePortrait
                title="Player"
                icon="🧑"
                imageSrc={CHARACTER_IMAGES.player[playerExpression]}
                score={playerGamePoints}
                accent={UI.player}
                accentSoft={UI.playerSoft}
                tint={UI.playerTint}
                isPlayer
              />
            </div>

            <div style={{ gridArea: "oppHand" }}>
              <HandZone
                title="Opponent Hand"
                cards={aiHand}
                interactive={false}
                disabled={false}
                accent={currentStage.accent}
                tint={opponentPanelTint}
              />
            </div>

            <div
              style={{
                gridArea: "sidebar",
                display: "grid",
                gridTemplateRows: "auto auto auto 1fr",
                gap: 10,
                minWidth: 0,
              }}
            >
              <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, flexWrap: "wrap" }}>
  <TopLinkButton href={STUDENT_GUIDE_URL}>Student Guide</TopLinkButton>
  <TopLinkButton href={STUDENT_GUIDE_ZH_URL}>學生指南</TopLinkButton>
  <SmallTopButton onClick={() => openHome("menu")}>Home</SmallTopButton>
</div>
              <Box
  tone="accent"
  style={{
    display: "grid",
    gap: 12,
    padding: 14,
  }}
>
  <div
    style={{
      display: "grid",
      gap: 4,
      justifyItems: "center",
      textAlign: "center",
    }}
  >
    <SectionLabel color="#8b5cf6">Stage</SectionLabel>
    <div
      style={{
        fontSize: 20,
        fontWeight: 900,
        color: "#f8fafc",
        lineHeight: 1.1,
      }}
    >
      {currentStage.name}
    </div>
    <div
      style={{
        fontSize: 12,
        color: UI.textMuted,
        fontWeight: 700,
      }}
    >
      Game {gameNumber} of 5
    </div>
  </div>

  <div
    style={{
      display: "flex",
      justifyContent: "center",
      gap: 8,
      flexWrap: "wrap",
    }}
  >
    <div
      style={{
        padding: "6px 12px",
        borderRadius: 999,
        fontSize: 12,
        fontWeight: 800,
        border: `1px solid ${UI.border}`,
        background:
          gameMode === "campaign"
            ? "rgba(255,255,255,0.14)"
            : "rgba(255,255,255,0.06)",
        color: gameMode === "campaign" ? "#f8fafc" : UI.textMuted,
      }}
    >
      Campaign
    </div>

    {gameMode === "challenge" && currentChallenge ? (
      <div
        style={{
          padding: "6px 12px",
          borderRadius: 999,
          fontSize: 12,
          fontWeight: 800,
          border: "1px solid rgba(251,146,60,0.45)",
          background: "rgba(251,146,60,0.12)",
          color: "#fdba74",
        }}
      >
        {currentChallenge.name}
      </div>
    ) : null}
  </div>

  <div
    style={{
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: 10,
    }}
  >
    <div
      style={{
  borderRadius: 16,
  border: `1px solid ${UI.border}`,
  background: "linear-gradient(180deg, rgba(15,23,42,0.92), rgba(15,23,42,0.78))",
  padding: "10px 8px",
  display: "grid",
  gap: 3,
  minHeight: 42,
  alignContent: "center",
  justifyItems: "center",
  textAlign: "center",
}}
    >
      <div
        style={{
          fontSize: 10,
          fontWeight: 900,
          letterSpacing: 1,
          textTransform: "uppercase",
          color: UI.textMuted,
        }}
      >
        Turn
      </div>
      <div
        style={{
          fontSize: 16,
          fontWeight: 900,
          lineHeight: 1.05,
          color: "#60a5fa",
        }}
      >
        {turn === "player" ? "Player" : "Opponent"}
      </div>
    </div>

    <div
      style={{
  borderRadius: 16,
  border: `1px solid ${UI.border}`,
  background: "linear-gradient(180deg, rgba(15,23,42,0.92), rgba(15,23,42,0.78))",
  padding: "10px 8px",
  display: "grid",
  gap: 3,
  minHeight: 42,
  alignContent: "center",
  justifyItems: "center",
  textAlign: "center",
}}
    >
      <div
        style={{
          fontSize: 10,
          fontWeight: 900,
          letterSpacing: 1,
          textTransform: "uppercase",
          color: UI.textMuted,
        }}
      >
        Deck
      </div>
      <div
        style={{
          fontSize: 16,
          fontWeight: 900,
          lineHeight: 1.05,
          color: "#f8fafc",
        }}
      >
        {deck.length}
      </div>
    </div>

    <div
      style={{
  borderRadius: 16,
  border: `1px solid ${UI.border}`,
  background: "linear-gradient(180deg, rgba(15,23,42,0.92), rgba(15,23,42,0.78))",
  padding: "10px 8px",
  display: "grid",
  gap: 3,
        minHeight: 42,
        alignContent: "center",
        justifyItems: "center",
        textAlign: "center",
      }}
    >
      <div
        style={{
          fontSize: 10,
          fontWeight: 900,
          letterSpacing: 1,
          textTransform: "uppercase",
          color: UI.textMuted,
        }}
      >
        Round
      </div>
      <div
        style={{
          fontSize: 16,
          fontWeight: 900,
          lineHeight: 1.05,
          color: "#f8fafc",
        }}
      >
        {exchangeRound}
      </div>
    </div>

    <div
      style={{
  borderRadius: 16,
  border: `1px solid ${UI.border}`,
  background: "linear-gradient(180deg, rgba(15,23,42,0.92), rgba(15,23,42,0.78))",
  padding: "10px 8px",
  display: "grid",
  gap: 3,
  minHeight: 42,
  alignContent: "center",
  justifyItems: "center",
  textAlign: "center",
}}
    >
      <div
        style={{
          fontSize: 10,
          fontWeight: 900,
          letterSpacing: 1,
          textTransform: "uppercase",
          color: UI.textMuted,
        }}
      >
        Stage
      </div>
      <div
        style={{
          fontSize: 16,
          fontWeight: 900,
          lineHeight: 1.05,
          color: "#60a5fa",
        }}
      >
        {playerGamePoints}-{aiGamePoints}
      </div>
    </div>
  </div>
</Box>

              <Box
  style={{
    background: previewStatus.bg,
    border: `1px solid ${previewStatus.accent}33`,
    padding: 12,
  }}
>
  <SectionLabel color={previewStatus.accent}>Decision</SectionLabel>

  <div style={{ display: "grid", gap: 6 }}>
    <div>
      <div
        style={{
          fontSize: 12,
          fontWeight: 900,
          letterSpacing: 1.1,
          textTransform: "uppercase",
          color: previewStatus.accent,
          marginBottom: 4,
        }}
      >
        {previewStatus.label}
      </div>

      <div
        style={{
          fontSize: playLabel === "(empty)" ? 20 : 26,
          fontWeight: 900,
          lineHeight: 1.08,
          color: hasSelection ? UI.text : UI.textMuted,
          wordBreak: "break-word",
          minHeight: 42,
        }}
      >
        {playLabel}
      </div>

      <div
        style={{
          fontSize: 13,
          lineHeight: 1.25,
          color: previewStatus.accent,
          fontWeight: previewStatus.tone === "error" ? 800 : 700,
          marginTop: 2,
        }}
      >
        {previewStatus.detail}
      </div>
    </div>

    {mustChooseFive ? (
      <div style={{ display: "grid", gap: 8 }}>
        <div
          style={{
            fontSize: 10,
            fontWeight: 900,
            letterSpacing: 1,
            textTransform: "uppercase",
            color: UI.textMuted,
          }}
        >
          5+ value
        </div>
        <FiveChoiceStrip
          chosenFive={chosenFive}
          setChosenFive={setChosenFive}
          disabled={!canAct}
        />
      </div>
    ) : null}
  </div>
</Box>

                            <div style={{ display: "grid", gap: 8, alignSelf: "end" }}>
  <ActionButton
    onClick={handleTopRightAction}
    kind={winner || stageResult ? "secondary" : "danger"}
    style={{
      minHeight: 46,
      fontSize: 16,
    }}
  >
    {getTopRightLabel()}
  </ActionButton>

  <ActionButton
    onClick={handlePlayerDraw}
    disabled={!canAct}
    style={{
      minHeight: 56,
      fontSize: 19,
    }}
  >
    {gameMode === "challenge" && challengeKey === "chemeleon" ? "Draw +2" : "Draw +1"}
  </ActionButton>

  <ActionButton
    onClick={handlePlay}
    disabled={!playEnabled}
    kind="primary"
    style={{
      minHeight: 72,
      fontSize: 28,
    }}
  >
    {playLabel}
  </ActionButton>
</div>
            </div>

            <div
              style={{
                gridArea: "center",
                minWidth: 0,
                minHeight: 0,
              }}
            >
              <Box
                style={{
                  height: "100%",
                  display: "grid",
                  gridTemplateRows: "auto auto auto",
                  gap: 4,
                  alignItems: "start",
                  background: opponentPanelTint.seaBg,
                  border: `1px solid ${opponentPanelTint.seaBorder}`,
                  boxShadow: "0 10px 24px rgba(15, 23, 42, 0.06)",
                  overflow: "hidden",
                  padding: 10,
                }}
              >
                <SeaRow label="Opponent" entries={aiHistory} accent={currentStage.accent} />
                <div style={{ height: 1, background: "linear-gradient(90deg, transparent, rgba(100,116,139,0.28), transparent)" }} />
                <SeaRow label="Player" entries={playerHistory} accent={UI.player} />
              </Box>
            </div>

            <div style={{ gridArea: "playerHand", overflow: "hidden" }}>
              <HandZone
                title="Your Hand"
                cards={playerHand}
                selectedIds={selectedIds}
                onToggle={toggleCard}
                interactive
                disabled={!canAct}
                accent={UI.player}
                tint={playerPanelTint}
              />
            </div>
          </div>

          {overlayConfig ? (
            <ResultOverlay
              title={overlayConfig.title}
              subtitle={overlayConfig.subtitle}
              accent={overlayConfig.accent}
              actionLabel={overlayConfig.actionLabel}
              onAction={overlayConfig.onAction}
              secondaryLabel={overlayConfig.secondaryLabel}
              onSecondary={overlayConfig.onSecondary}
              leftTitle={overlayConfig.leftTitle}
              leftImage={overlayConfig.leftImage}
              rightTitle={overlayConfig.rightTitle}
              rightImage={overlayConfig.rightImage}
            />
          ) : null}
        </div>
      </div>
    </div>
  );
}