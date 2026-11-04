/** Shared by the UI and server; prices and plan limits must have one source. */
export const PLAN_STYLE_LIMITS: Record<string, number> = { Free: 1, Basic: 1, Plus: 3, Pro: 6 };
export const STYLE_CREDIT_COST = 5;
export const STYLE_IMAGE_MAX_BYTES = 5 * 1024 * 1024;
export const STYLE_MIN_IMAGES = 3;
export const STYLE_MAX_IMAGES = 6;
