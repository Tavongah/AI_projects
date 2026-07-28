import { env } from "../../config/env.js";
import type { AiMessage, AiCompletionResult, AiProvider } from "./ai.provider.js";

export class OpenAiProvider implements AiProvider {
  readonly name = "OPENAI";

  async complete(messages: AiMessage[], options?: { json?: boolean }): Promise<AiCompletionResult> {
    if (!env.OPENAI_API_KEY) {
      throw new Error("OPENAI_API_KEY is not configured");
    }

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.OPENAI_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: env.OPENAI_MODEL,
        messages,
        ...(options?.json ? { response_format: { type: "json_object" } } : {})
      })
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`OpenAI API error: ${response.status} ${text}`);
    }

    const data = (await response.json()) as {
      choices: Array<{ message: { content: string } }>;
      usage?: { total_tokens?: number };
    };

    return {
      content: data.choices[0]?.message.content ?? "",
      tokenCount: data.usage?.total_tokens,
      provider: this.name,
      model: env.OPENAI_MODEL
    };
  }
}

export function getAiProvider(): AiProvider {
  return new OpenAiProvider();
}
