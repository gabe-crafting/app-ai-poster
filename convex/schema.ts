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
});