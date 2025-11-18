import { action } from "./_generated/server";
import { v } from "convex/values";

export const generatePost = action({
  args: {
    text: v.string(),
    agent: v.string(), // 'chatgpt' | others (currently ignored; we route to OpenAI)
    language: v.string(),
    limitPost: v.boolean(),
    characterLimit: v.optional(v.number()),
    improvementOptions: v.array(
      v.object({
        title: v.string(),
        instruction: v.string(),
      })
    ),
  },
  handler: async (ctx, args) => {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new Error("Missing OPENAI_API_KEY");
    }

    const improvements = args.improvementOptions
      .map((o) => `- ${o.title}: ${o.instruction}`)
      .join("\n");

    const constraints = [
      `Language: ${args.language}`,
      args.limitPost && args.characterLimit
        ? `Character limit: ${args.characterLimit}`
        : null,
    ]
      .filter(Boolean)
      .join("\n");

    const system = [
      "You are an assistant that improves and drafts social media posts.",
      "Apply the user's selected improvement options faithfully.",
      "Prefer concise, direct, and engaging wording suitable for social media.",
    ].join("\n");

    const user = [
      `User post:\n${args.text}`,
      improvements ? `\nImprovement options:\n${improvements}` : "",
      constraints ? `\nConstraints:\n${constraints}` : "",
    ].join("\n");

    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
        temperature: 0.7,
      }),
    });

    if (!res.ok) {
      const err = await res.text().catch(() => "");
      throw new Error(`OpenAI error: ${res.status} ${res.statusText} ${err}`);
    }

    const data = (await res.json()) as {
      choices: { message?: { content?: string } }[];
    };

    const content =
      data.choices?.[0]?.message?.content?.trim() ??
      "Sorry, I couldn't generate a response.";

    return { content };
  },
});


