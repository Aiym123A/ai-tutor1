"use client";

import { useEffect, useId, useRef } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";

export type OrbState = "idle" | "listening" | "speaking" | "thinking";

interface Props {
  state: OrbState;
  size?: number;
  accentFrom?: string;
  accentTo?: string;
  /** Local microphone volume 0..1 — when the user is speaking. */
  micVolume?: number;
  /** Agent audio track volume 0..1 — when the tutor is speaking. */
  agentVolume?: number;
}

// Pulse params per state. Speaking is the most alive; idle is a soft breath.
const PULSE: Record<
  OrbState,
  {
    duration: number;
    scaleMax: number;
    ringScaleMax: number;
    grainFreq: number; // turbulence base frequency — bigger = finer grain
    grainOpacity: number;
  }
> = {
  idle: {
    duration: 4.2,
    scaleMax: 1.035,
    ringScaleMax: 1.05,
    grainFreq: 1.6,
    grainOpacity: 0.55,
  },
  listening: {
    duration: 2.4,
    scaleMax: 1.06,
    ringScaleMax: 1.12,
    grainFreq: 2.1,
    grainOpacity: 0.7,
  },
  speaking: {
    duration: 1.05,
    scaleMax: 1.09,
    ringScaleMax: 1.22,
    grainFreq: 2.6,
    grainOpacity: 0.85,
  },
  thinking: {
    duration: 2.0,
    scaleMax: 1.045,
    ringScaleMax: 1.08,
    grainFreq: 1.8,
    grainOpacity: 0.6,
  },
};

export function VoiceOrb({
  state,
  size = 280,
  accentFrom = "#6957e6",
  accentTo = "#8d77f4",
  micVolume = 0,
  agentVolume = 0,
}: Props) {
  const p = PULSE[state];
  const haloSize = Math.round(size * 1.55);
  // Unique ids so multiple orbs on the page don't clash with SVG filter ids.
  const uid = useId().replace(/:/g, "");
  const grainFilterId = `orb-grain-${uid}`;
  const grainGradId = `orb-grad-${uid}`;

  // Smooth the volume signal — track-volume hooks update every audio frame and
  // would jitter visually. A spring eases the response to ~120ms tail.
  const liveTarget = useMotionValue(0);
  const liveVolume = useSpring(liveTarget, {
    stiffness: 220,
    damping: 18,
    mass: 0.5,
  });
  const lastWho = useRef<"mic" | "agent">("agent");
  useEffect(() => {
    // Use whichever side is louder right now — visually represents the
    // dominant speaker. Boost the floor so micro-noise doesn't drive it.
    const mic = micVolume > 0.04 ? micVolume : 0;
    const agent = agentVolume > 0.04 ? agentVolume : 0;
    const dominant = Math.max(mic, agent);
    lastWho.current = agent >= mic ? "agent" : "mic";
    liveTarget.set(dominant);
  }, [micVolume, agentVolume, liveTarget]);

  // Scale boost from live audio — caps at +12% so it never gets cartoonish.
  const liveScale = useTransform(liveVolume, [0, 1], [1, 1.12]);
  // Halo opacity gets a kick from live volume too.
  const liveGlow = useTransform(liveVolume, [0, 1], [0, 0.55]);
  // A second halo layer that lights up when the USER speaks (cyan-ish).
  // Helps users see their own pulse in the conversation.
  const micPulse = useTransform(liveVolume, (v) =>
    lastWho.current === "mic" ? v : 0,
  );

  return (
    <div
      className="relative flex items-center justify-center select-none"
      style={{ width: haloSize, height: haloSize }}
    >
      {/* Outer halo — biggest soft glow, slow pulse */}
      <motion.div
        aria-hidden
        className="absolute rounded-full"
        style={{
          width: haloSize,
          height: haloSize,
          background: `radial-gradient(circle at 50% 50%, ${accentFrom}80 0%, ${accentTo}40 40%, transparent 70%)`,
          filter: "blur(40px)",
        }}
        animate={{ scale: [1, p.ringScaleMax, 1], opacity: [0.7, 1, 0.7] }}
        transition={{
          duration: p.duration * 1.4,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />

      {/* Mid ring — accent breathing ring with stronger color, faster pulse */}
      <motion.div
        aria-hidden
        className="absolute rounded-full"
        style={{
          width: Math.round(size * 1.18),
          height: Math.round(size * 1.18),
          background: `radial-gradient(circle at 50% 45%, ${accentFrom}, transparent 65%)`,
          filter: "blur(18px)",
          opacity: 0.6,
        }}
        animate={{ scale: [1, p.ringScaleMax * 0.94, 1] }}
        transition={{
          duration: p.duration,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />

      {/* Live-audio mic pulse — only visible when the USER is speaking. Gives
          the learner a visible heartbeat of their own voice. */}
      <motion.div
        aria-hidden
        className="absolute rounded-full pointer-events-none"
        style={{
          width: Math.round(size * 1.45),
          height: Math.round(size * 1.45),
          background:
            "radial-gradient(circle at 50% 50%, rgba(141,119,244,0.55) 0%, rgba(34,211,238,0.25) 45%, transparent 75%)",
          filter: "blur(28px)",
          opacity: micPulse,
        }}
      />

      {/* Live-audio agent glow — visible when the tutor is speaking. */}
      <motion.div
        aria-hidden
        className="absolute rounded-full pointer-events-none"
        style={{
          width: Math.round(size * 1.3),
          height: Math.round(size * 1.3),
          background: `radial-gradient(circle at 50% 50%, ${accentFrom}, transparent 65%)`,
          filter: "blur(22px)",
          opacity: liveGlow,
        }}
      />

      {/* Live-volume scale wrapper — multiplies with the inner state-pulse so
          the orb breathes on rhythm AND kicks instantly on audio. */}
      <motion.div
        className="relative"
        style={{
          width: size,
          height: size,
          scale: liveScale,
        }}
      >
        {/* Core orb with state-rhythm pulse — contains all surface layers */}
        <motion.div
          className="relative w-full h-full rounded-full overflow-hidden"
          style={{
            background: `radial-gradient(circle at 32% 28%, rgba(255,255,255,0.85) 0%, ${accentFrom} 38%, ${accentTo} 75%, #2c1a8a 100%)`,
            boxShadow:
              "0 30px 80px -20px rgba(67, 38, 184, 0.55), inset 0 -18px 60px rgba(0,0,0,0.28), inset 0 14px 32px rgba(255,255,255,0.20)",
          }}
          animate={{ scale: [1, p.scaleMax, 1] }}
          transition={{
            duration: p.duration,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
        {/* Granular noise layer — gives the speckled "particle dust" look */}
        <motion.svg
          aria-hidden
          width="100%"
          height="100%"
          viewBox="0 0 200 200"
          className="absolute inset-0"
          style={{
            mixBlendMode: "screen",
            pointerEvents: "none",
          }}
          animate={{ opacity: [p.grainOpacity * 0.85, p.grainOpacity, p.grainOpacity * 0.85] }}
          transition={{
            duration: p.duration,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          <defs>
            <radialGradient id={grainGradId} cx="50%" cy="42%" r="65%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
              <stop offset="55%" stopColor={accentTo} stopOpacity="0.9" />
              <stop offset="100%" stopColor={accentFrom} stopOpacity="0.0" />
            </radialGradient>
            <filter id={grainFilterId} x="0" y="0" width="100%" height="100%">
              {/* feTurbulence: base frequency = grain density, octaves = detail layers */}
              <feTurbulence
                type="fractalNoise"
                baseFrequency={p.grainFreq}
                numOctaves={2}
                stitchTiles="stitch"
                seed="3"
              >
                {/* Slowly mutate seed to give a living dust feel */}
                <animate
                  attributeName="seed"
                  values="3;7;11;5;3"
                  dur={`${p.duration * 4}s`}
                  repeatCount="indefinite"
                />
              </feTurbulence>
              <feColorMatrix
                type="matrix"
                values="0 0 0 0 1
                        0 0 0 0 1
                        0 0 0 0 1
                        0 0 0 1.4 -0.4"
              />
              {/* Composite the noise as a luminance mask onto the colored circle below */}
              <feComposite in2="SourceGraphic" operator="in" />
            </filter>
          </defs>
          {/* The colored circle that gets masked by the turbulence */}
          <circle
            cx="100"
            cy="100"
            r="96"
            fill={`url(#${grainGradId})`}
            filter={`url(#${grainFilterId})`}
          />
        </motion.svg>

        {/* Animated specular highlight (drifts subtly to feel alive) */}
        <motion.div
          aria-hidden
          className="absolute rounded-full"
          style={{
            width: "55%",
            height: "55%",
            left: "12%",
            top: "10%",
            background:
              "radial-gradient(circle at 30% 30%, rgba(255,255,255,0.85), transparent 60%)",
            filter: "blur(6px)",
            mixBlendMode: "screen",
          }}
          animate={{
            x: [0, 6, 0, -4, 0],
            y: [0, -4, 0, 6, 0],
          }}
          transition={{
            duration: p.duration * 2.2,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />

        {/* Inner glow — moves with the breath to suggest internal energy */}
        <motion.div
          aria-hidden
          className="absolute inset-0"
          style={{
            background: `radial-gradient(circle at 65% 70%, ${accentTo}90, transparent 50%)`,
            mixBlendMode: "screen",
          }}
          animate={{ opacity: [0.55, 0.9, 0.55] }}
          transition={{
            duration: p.duration,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />

        {/* Faint rotating gradient bands to give a 'liquid' feel */}
        <motion.div
          aria-hidden
          className="absolute inset-0"
          style={{
            background: `conic-gradient(from 0deg, transparent 0%, ${accentTo}30 25%, transparent 50%, ${accentFrom}40 75%, transparent 100%)`,
            mixBlendMode: "overlay",
            opacity: 0.35,
          }}
          animate={{ rotate: 360 }}
          transition={{
            duration: state === "speaking" ? 9 : 18,
            repeat: Infinity,
            ease: "linear",
          }}
        />
        </motion.div>
      </motion.div>

      {/* Outer ripple — only when actively speaking */}
      {state === "speaking" && (
        <>
          <Ripple delay={0} size={size} color={accentFrom} />
          <Ripple delay={0.55} size={size} color={accentFrom} />
        </>
      )}
    </div>
  );
}

function Ripple({
  delay,
  size,
  color,
}: {
  delay: number;
  size: number;
  color: string;
}) {
  return (
    <motion.div
      aria-hidden
      className="absolute rounded-full pointer-events-none"
      style={{
        width: size,
        height: size,
        border: `2px solid ${color}`,
      }}
      initial={{ scale: 1, opacity: 0.55 }}
      animate={{ scale: 1.6, opacity: 0 }}
      transition={{
        duration: 1.6,
        repeat: Infinity,
        ease: "easeOut",
        delay,
      }}
    />
  );
}
