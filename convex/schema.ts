import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  // Other tables here...

  improvementOptions: defineTable({
    // Display title
    title: v.string(),
    // Instruction/prompt sent to the model
    instruction: v.string(),
    // Whether the option is enabled for the user
    enabled: v.boolean(),
    // Clerk user id
    userId: v.string(),
  })
    .index("by_userId", ["userId"]),

  conversations: defineTable({
    // Conversation title (auto-generated from first message or user-set)
    title: v.string(),
    // Clerk user id
    userId: v.string(),
    // Timestamp for ordering
    createdAt: v.number(),
    // Last updated timestamp
    updatedAt: v.number(),
  })
    .index("by_userId", ["userId"])
    .index("by_userId_updatedAt", ["userId", "updatedAt"]),

  posts: defineTable({
    // Message content
    content: v.string(),
    // Type: 'user' or 'ai'
    type: v.union(v.literal("user"), v.literal("ai")),
    // Clerk user id
    userId: v.string(),
    // Conversation id (optional for backward compatibility)
    conversationId: v.optional(v.id("conversations")),
    // Timestamp for ordering
    createdAt: v.number(),
  })
    .index("by_userId", ["userId"])
    .index("by_conversationId", ["conversationId"])
    .index("by_conversationId_createdAt", ["conversationId", "createdAt"]),
});