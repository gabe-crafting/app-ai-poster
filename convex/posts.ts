import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const listForConversation = query({
  args: {
    conversationId: v.id("conversations"),
  },
  handler: async (ctx, { conversationId }) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      return [];
    }
    const userId = identity.subject;
    
    // Verify conversation belongs to user
    const conversation = await ctx.db.get(conversationId);
    if (!conversation || conversation.userId !== userId) {
      return [];
    }
    
    const posts = await ctx.db
      .query("posts")
      .withIndex("by_conversationId_createdAt", (q) => q.eq("conversationId", conversationId))
      .order("asc")
      .collect();
    return posts.map((post) => ({
      id: post._id as string,
      content: post.content,
      type: post.type,
    }));
  },
});

// Helper function to migrate orphaned posts for current user
export const migrateUserOrphanedPosts = mutation({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Unauthenticated");
    }
    const userId = identity.subject;

    // Get all posts for this user without conversationId
    const allUserPosts = await ctx.db
      .query("posts")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .collect();
    
    const orphanedPosts = allUserPosts.filter((post) => !post.conversationId);

    if (orphanedPosts.length === 0) {
      return { migrated: 0, message: "No orphaned posts found" };
    }

    // Sort posts by createdAt to maintain order
    orphanedPosts.sort((a, b) => a.createdAt - b.createdAt);

    // Create a migration conversation
    const conversationId = await ctx.db.insert("conversations", {
      title: "Migrated Posts",
      userId,
      createdAt: orphanedPosts[0].createdAt,
      updatedAt: orphanedPosts[orphanedPosts.length - 1].createdAt,
    });

    // Assign all orphaned posts to this conversation
    for (const post of orphanedPosts) {
      await ctx.db.patch(post._id, {
        conversationId,
      });
    }

    return {
      migrated: orphanedPosts.length,
      conversationId: conversationId as string,
      message: `Migrated ${orphanedPosts.length} posts into a new conversation`,
    };
  },
});

export const create = mutation({
  args: {
    content: v.string(),
    type: v.union(v.literal("user"), v.literal("ai")),
    conversationId: v.id("conversations"),
  },
  handler: async (ctx, { content, type, conversationId }) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Unauthenticated");
    }
    const userId = identity.subject;
    
    // Verify conversation belongs to user
    const conversation = await ctx.db.get(conversationId);
    if (!conversation || conversation.userId !== userId) {
      throw new Error("Forbidden");
    }
    
    const postId = await ctx.db.insert("posts", {
      content,
      type,
      userId,
      conversationId,
      createdAt: Date.now(),
    });
    
    // Update conversation's updatedAt timestamp
    await ctx.db.patch(conversationId, { updatedAt: Date.now() });
    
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

