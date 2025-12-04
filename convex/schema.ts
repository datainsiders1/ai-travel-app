import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

const applicationTables = {
  recommendations: defineTable({
    userId: v.id("users"),
    country: v.string(),
    categories: v.array(v.string()),
    apps: v.array(v.object({
      name: v.string(),
      category: v.string(),
      description: v.string(),
      downloadLink: v.string(),
      rating: v.number(),
    })),
  }).index("by_user", ["userId"]).index("by_country", ["country"]),
  
  userProfiles: defineTable({
    userId: v.id("users"),
    name: v.string(),
    email: v.string(),
    travelPreferences: v.optional(v.array(v.string())),
  }).index("by_user", ["userId"]),
};

export default defineSchema({
  ...authTables,
  ...applicationTables,
});
