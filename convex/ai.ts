import { action } from "./_generated/server";
import { v } from "convex/values";

export const generatePost = action({
  args: {
    text: v.string(),
    agent: v.string(), // 'chatgpt' | 'grok'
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
    // Determine API configuration based on agent
    const isGrok = args.agent === "grok";
    
    let apiKey: string | undefined;
    let apiUrl: string;
    let model: string;
    let apiName: string;

    if (isGrok) {
      apiKey = process.env.XAI_API_KEY;
      apiUrl = "https://api.x.ai/v1/chat/completions";
      model = "grok-3";
      apiName = "xAI";
    } else {
      // Default to OpenAI/ChatGPT
      apiKey = process.env.OPENAI_API_KEY;
      apiUrl = "https://api.openai.com/v1/chat/completions";
      model = "gpt-4o-mini";
      apiName = "OpenAI";
    }

    if (!apiKey) {
      const envVarName = isGrok ? "XAI_API_KEY" : "OPENAI_API_KEY";
      throw new Error(`Missing ${envVarName}`);
    }

    // Trim whitespace from API key to prevent authentication issues
    apiKey = apiKey.trim();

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
      "The output should be only the improvement version of the user's post. Don't include any other text or explanation."
    ].join("\n");

    const user = [
      `User post:\n${args.text}`,
      improvements ? `\nImprovement options:\n${improvements}` : "",
      constraints ? `\nConstraints:\n${constraints}` : "",
    ].join("\n");

    const res = await fetch(apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
        temperature: 0.7,
      }),
    });

    if (!res.ok) {
      const err = await res.text().catch(() => "");
      throw new Error(
        `${apiName} error: ${res.status} ${res.statusText} ${err}`
      );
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


