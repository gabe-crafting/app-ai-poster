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

  posts: defineTable({
    // Message content
    content: v.string(),
    // Type: 'user' or 'ai'
    type: v.union(v.literal("user"), v.literal("ai")),
    // Clerk user id
    userId: v.string(),
    // Timestamp for ordering
    createdAt: v.number(),
  })
    .index("by_userId", ["userId"])
    .index("by_userId_createdAt", ["userId", "createdAt"]),
});