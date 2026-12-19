export const APPLE_SPRING = {
  type: "spring" as const,
  stiffness: 380,
  damping: 32,
  mass: 0.8,
};

export const GENTLE_SPRING = {
  type: "spring" as const,
  stiffness: 290,
  damping: 30,
  mass: 0.9,
};

export const SHEET_SPRING = {
  type: "spring" as const,
  stiffness: 360,
  damping: 34,
  mass: 0.85,
};

export const TAP_SCALE = { scale: 0.97 };
export const TAP_SCALE_SOFT = { scale: 0.94 };
