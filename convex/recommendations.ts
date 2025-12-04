import { query, mutation, action } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";
import OpenAI from "openai";

const openai = new OpenAI({
  baseURL: process.env.CONVEX_OPENAI_BASE_URL,
  apiKey: process.env.CONVEX_OPENAI_API_KEY,
});

export const generateRecommendations = action({
  args: {
    country: v.string(),
    categories: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    const categoriesText = args.categories.length > 0 
      ? args.categories.join(", ") 
      : "Transportation, Food Delivery, Navigation, Translation, Currency Exchange, Weather, Accommodation, Local Events, Emergency Services, Shopping";

    const prompt = `Generate the top 10 mobile apps for travelers visiting ${args.country}. Focus on these categories: ${categoriesText}.

For each app, provide:
1. App name
2. Category (from the list provided)
3. Brief description (max 50 words)
4. Download link (App Store or Google Play - use real links if possible, otherwise use placeholder)
5. Rating (out of 5)

Format as JSON array with this structure:
[
  {
    "name": "App Name",
    "category": "Category",
    "description": "Brief description",
    "downloadLink": "https://apps.apple.com/...",
    "rating": 4.5
  }
]

Focus on apps that are specifically useful in ${args.country} or widely used there.`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
    });

    const content = response.choices[0].message.content;
    if (!content) {
      throw new Error("No response from AI");
    }

    try {
      // Extract JSON from markdown code fences if present
      let jsonString = content.trim();
      const codeBlockMatch = jsonString.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
      if (codeBlockMatch) {
        jsonString = codeBlockMatch[1].trim();
      }

      const apps = JSON.parse(jsonString);
      return apps;
    } catch (error) {
      console.error("Failed to parse AI response:", content);
      throw new Error("Failed to parse AI response");
    }
  },
});

export const saveRecommendation = mutation({
  args: {
    country: v.string(),
    categories: v.array(v.string()),
    apps: v.array(v.object({
      name: v.string(),
      category: v.string(),
      description: v.string(),
      downloadLink: v.string(),
      rating: v.number(),
    })),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Must be logged in to save recommendations");
    }

    return await ctx.db.insert("recommendations", {
      userId,
      country: args.country,
      categories: args.categories,
      apps: args.apps,
    });
  },
});

export const getUserRecommendations = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      return [];
    }

    return await ctx.db
      .query("recommendations")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .order("desc")
      .take(10);
  },
});

export const createUserProfile = mutation({
  args: {
    name: v.string(),
    email: v.string(),
    travelPreferences: v.optional(v.array(v.string())),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Must be logged in to create profile");
    }

    // Check if profile already exists
    const existingProfile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .first();

    if (existingProfile) {
      return await ctx.db.patch(existingProfile._id, {
        name: args.name,
        email: args.email,
        travelPreferences: args.travelPreferences,
      });
    }

    return await ctx.db.insert("userProfiles", {
      userId,
      name: args.name,
      email: args.email,
      travelPreferences: args.travelPreferences,
    });
  },
});

export const getUserProfile = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      return null;
    }

    return await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .first();
  },
});
