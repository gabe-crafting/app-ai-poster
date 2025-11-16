import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { Id } from "./_generated/dataModel";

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

export const listForUser = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Unauthenticated");
    }
    const userId = identity.subject;
    return await ctx.db
      .query("improvementOptions")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .collect();
  },
});

export const setEnabled = mutation({
  args: {
    id: v.id("improvementOptions"),
    enabled: v.boolean(),
  },
  handler: async (ctx, { id, enabled }) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Unauthenticated");
    }
    const doc = await ctx.db.get(id);
    if (!doc) return;
    if (doc.userId !== identity.subject) {
      throw new Error("Forbidden");
    }
    await ctx.db.patch(id, { enabled });
  },
});

export const update = mutation({
  args: {
    id: v.id("improvementOptions"),
    title: v.string(),
    instruction: v.string(),
  },
  handler: async (ctx, { id, title, instruction }) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Unauthenticated");
    }
    const doc = await ctx.db.get(id);
    if (!doc) return;
    if (doc.userId !== identity.subject) {
      throw new Error("Forbidden");
    }
    await ctx.db.patch(id, { title, instruction });
  },
});

export const remove = mutation({
  args: {
    id: v.id("improvementOptions"),
  },
  handler: async (ctx, { id }) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Unauthenticated");
    }
    const doc = await ctx.db.get(id);
    if (!doc) return;
    if (doc.userId !== identity.subject) {
      throw new Error("Forbidden");
    }
    await ctx.db.delete(id);
  },
});

export const addCustom = mutation({
  args: {
    title: v.string(),
    instruction: v.string(),
  },
  handler: async (ctx, { title, instruction }) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Unauthenticated");
    }
    const userId = identity.subject;
    const id = await ctx.db.insert("improvementOptions", {
      title,
      instruction,
      enabled: true,
      userId,
    });
    return id as Id<"improvementOptions">;
  },
});


