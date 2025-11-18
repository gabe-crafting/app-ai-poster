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
    const conversations = await ctx.db
      .query("conversations")
      .withIndex("by_userId_updatedAt", (q) => q.eq("userId", userId))
      .order("desc")
      .collect();
    return conversations.map((conv) => ({
      id: conv._id as string,
      title: conv.title,
      createdAt: conv.createdAt,
      updatedAt: conv.updatedAt,
    }));
  },
});

export const create = mutation({
  args: {
    title: v.optional(v.string()),
  },
  handler: async (ctx, { title }) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Unauthenticated");
    }
    const userId = identity.subject;
    const now = Date.now();
    const conversationId = await ctx.db.insert("conversations", {
      title: title || "New Conversation",
      userId,
      createdAt: now,
      updatedAt: now,
    });
    return conversationId;
  },
});

export const update = mutation({
  args: {
    id: v.id("conversations"),
    title: v.string(),
  },
  handler: async (ctx, { id, title }) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Unauthenticated");
    }
    const conversation = await ctx.db.get(id);
    if (!conversation) {
      throw new Error("Conversation not found");
    }
    if (conversation.userId !== identity.subject) {
      throw new Error("Forbidden");
    }
    await ctx.db.patch(id, { title, updatedAt: Date.now() });
  },
});

export const remove = mutation({
  args: {
    id: v.id("conversations"),
  },
  handler: async (ctx, { id }) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Unauthenticated");
    }
    const conversation = await ctx.db.get(id);
    if (!conversation) {
      throw new Error("Conversation not found");
    }
    if (conversation.userId !== identity.subject) {
      throw new Error("Forbidden");
    }
    
    // Delete all posts in this conversation
    const posts = await ctx.db
      .query("posts")
      .withIndex("by_conversationId", (q) => q.eq("conversationId", id))
      .collect();
    
    for (const post of posts) {
      await ctx.db.delete(post._id);
    }
    
    // Delete the conversation
    await ctx.db.delete(id);
  },
});

export const updateTitleFromFirstMessage = mutation({
  args: {
    id: v.id("conversations"),
    firstMessage: v.string(),
  },
  handler: async (ctx, { id, firstMessage }) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Unauthenticated");
    }
    const conversation = await ctx.db.get(id);
    if (!conversation) {
      throw new Error("Conversation not found");
    }
    if (conversation.userId !== identity.subject) {
      throw new Error("Forbidden");
    }
    // Only update if title is still the default
    if (conversation.title === "New Conversation") {
      const title = firstMessage.slice(0, 50).trim() || "New Conversation";
      await ctx.db.patch(id, { title, updatedAt: Date.now() });
    }
  },
});

