/**
 * Every "game feel" number lives here so it can be tuned while playing.
 * Units are game pixels (the game renders at VIEW_W x VIEW_H, then scales up).
 */
export const VIEW_W = 384;
export const VIEW_H = 216;
export const TILE = 16;

export const PLAYER = {
  runSpeed: 118,
  groundAccel: 1000,
  airAccel: 650,
  groundDecel: 1300,
  airDecel: 420,
  jumpVelocity: 318,
  gravity: 900,
  /** Gravity multiplier while falling — snappier than rising. */
  fallGravityMult: 1.65,
  /** Releasing jump early cuts upward speed to this fraction (variable jump height). */
  jumpCutMult: 0.45,
  maxFallSpeed: 390,
  /** Can still jump this long after walking off a ledge. */
  coyoteMs: 95,
  /** A jump pressed this long before landing still fires. */
  jumpBufferMs: 115,
};

export const CAMERA = {
  lerpX: 0.11,
  lerpY: 0.09,
  deadzoneW: 36,
  deadzoneH: 56,
  /** Camera leans ahead in the running direction by this many pixels. */
  lookAhead: 34,
  lookAheadLerp: 0.04,
};

export const JUICE = {
  landSquash: { x: 1.25, y: 0.78 },
  jumpStretch: { x: 0.82, y: 1.2 },
  squashMs: 110,
  hitStopMs: 55,
  bumpShake: 0.004,
};

export const TIMING = {
  banner: 2000,
  preview: 1550,
  victory: 960,
  recovery: 900,
  blink: 80,
  shake: 90,
  bump: 70,
  reveal: 80,
  celebration: 240,
  marker: 850,
  titleFrame: 1000 / 24,
};

export const INTERACTION = {
  chestRadius: 12,
  chestHeight: 20,
  rereadRadius: 48,
  safeMargin: 30,
  fallDepth: 24,
  blockLift: 5,
  maxTitleTurn: 0.55,
  titleSmoothing: 0.14,
};

export const PARROT = {
  range: 100,
  speed: 236,
  followDistance: 17,
  height: 21,
  bob: 2,
  flapMs: 130,
  followMs: 85,
  hintMs: 3200,
  heartMs: 750,
};

export const TRAVEL = {
  entryOffset: 54,
  sparks: 12,
};
