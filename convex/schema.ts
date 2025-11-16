import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  // Other tables here...

  improvementOptions: defineTable({
    improvement: v.optional(v.string()),
    title: v.optional(v.string()),
    userId: v.optional(v.string()),
  }).index("by_userId", ["userId"]),
});