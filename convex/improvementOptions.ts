import { mutation } from "./_generated/server";

// Defaults mirrored from app's defaults, but kept server-side to avoid bundling issues
const DEFAULT_OPTIONS = [
  {
    title: "Correct spelling mistakes",
    instruction: "Correct all spelling and grammar mistakes in the post.",
    enabled: true,
  },
  {
    title: "Improve language of the post",
    instruction:
      "Improve the language quality, clarity, and readability of the post.",
    enabled: false,
  },
] as const;

export const ensureDefaultsForUser = mutation({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Unauthenticated");
    }

    const userId = identity.subject;

    // Check if the user already has any options
    const existing = await ctx.db
      .query("improvementOptions")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .take(1);

    if (existing.length > 0) {
      return { created: 0 };
    }

    // Seed defaults
    for (const opt of DEFAULT_OPTIONS) {
      await ctx.db.insert("improvementOptions", {
        title: opt.title,
        instruction: opt.instruction,
        enabled: opt.enabled,
        userId,
      });
    }

    return { created: DEFAULT_OPTIONS.length };
  },
});


