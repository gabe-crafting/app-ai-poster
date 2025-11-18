import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const listForUser = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      return [];
    }
    const userId = identity.subject;
    const posts = await ctx.db
      .query("posts")
      .withIndex("by_userId_createdAt", (q) => q.eq("userId", userId))
      .order("asc")
      .collect();
    return posts.map((post) => ({
      id: post._id as string,
      content: post.content,
      type: post.type,
    }));
  },
});

export const create = mutation({
  args: {
    content: v.string(),
    type: v.union(v.literal("user"), v.literal("ai")),
  },
  handler: async (ctx, { content, type }) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Unauthenticated");
    }
    const userId = identity.subject;
    const postId = await ctx.db.insert("posts", {
      content,
      type,
      userId,
      createdAt: Date.now(),
    });
    return postId;
  },
});

export const update = mutation({
  args: {
    id: v.id("posts"),
    content: v.string(),
  },
  handler: async (ctx, { id, content }) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Unauthenticated");
    }
    const post = await ctx.db.get(id);
    if (!post) {
      throw new Error("Post not found");
    }
    if (post.userId !== identity.subject) {
      throw new Error("Forbidden");
    }
    await ctx.db.patch(id, { content });
  },
});

export const remove = mutation({
  args: {
    id: v.id("posts"),
  },
  handler: async (ctx, { id }) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Unauthenticated");
    }
    const post = await ctx.db.get(id);
    if (!post) {
      throw new Error("Post not found");
    }
    if (post.userId !== identity.subject) {
      throw new Error("Forbidden");
    }
    await ctx.db.delete(id);
  },
});

