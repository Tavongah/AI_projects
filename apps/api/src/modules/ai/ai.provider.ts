export interface AiMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface AiCompletionResult {
  content: string;
  tokenCount?: number;
  provider: string;
  model: string;
}

export interface AiProvider {
  readonly name: string;
  complete(messages: AiMessage[], options?: { json?: boolean }): Promise<AiCompletionResult>;
}
