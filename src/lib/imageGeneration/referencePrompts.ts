export const REFERENCE_LEVEL_PROMPTS: Record<number, string> = {
    1: "Take very loose inspiration only — same energy and mood. Layout and colors are completely up to you.",
    2: "Use the reference for color palette and visual style. Layout can differ significantly.",
    3: "Mirror the general composition and color scheme. Should feel like the same channel.",
    4: "Closely follow the layout, color palette, text placement, and composition. New content, same structure.",

    // ── Level 5 — exact clone, face swap only ─────────────────────────────────
    5:
        "Recreate this thumbnail with pixel-perfect accuracy — identical layout, " +
        "colors, text style, composition, background, and all visual elements. " +
        "PERSON: If a face reference is provided, replace the person's facial identity " +
        "with the provided face while keeping their exact pose, body position, " +
        "clothing, and facial expression unchanged. The body and clothes are from " +
        "the reference; only the face identity changes. " +
        "TEXT: If new text is specified by the user, replace the text with that. " +
        "Otherwise reproduce the exact text from the reference thumbnail word for word, " +
        "same font style, same size, same placement, same color.",
};
