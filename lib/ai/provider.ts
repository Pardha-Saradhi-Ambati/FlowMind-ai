import Groq from "groq-sdk";
import { Workflow } from "@/types/workflow";
import { SYSTEM_PROMPTS } from "./prompts";
import { cleanJsonResponse, isValidWorkflow } from "./parser";

export interface AIProvider {
    generateText(prompt: string): Promise<string>;
    generateWorkflow(prompt: string): Promise<Workflow>;
}

export class GroqProvider implements AIProvider {
    private client: Groq;
    private model: string;

    constructor() {
        const apiKey = process.env.GROQ_API_KEY;
        if (!apiKey) {
            throw new Error("GROQ_API_KEY environment variable is not defined");
        }
        this.client = new Groq({ apiKey });
        // Use a lightweight, fast Groq model suitable for text generation
        this.model = "llama-3.1-8b-instant";
    }

    async generateText(prompt: string): Promise<string> {
        try {
            const chatCompletion = await this.client.chat.completions.create({
                messages: [{ role: "user", content: prompt }],
                model: this.model,
            });

            const content = chatCompletion.choices[0]?.message?.content;
            if (!content) {
                throw new Error("Received empty response from Groq completion API");
            }
            return content;
        } catch (error: any) {
            throw new Error(`Groq API request failed: ${error.message || error}`);
        }
    }

    async generateWorkflow(prompt: string): Promise<Workflow> {
        try {
            const chatCompletion = await this.client.chat.completions.create({
                messages: [
                    { role: "system", content: SYSTEM_PROMPTS.WORKFLOW_GENERATOR },
                    { role: "user", content: prompt }
                ],
                model: this.model,
                response_format: { type: "json_object" },
            });

            const content = chatCompletion.choices[0]?.message?.content;
            if (!content) {
                throw new Error("Received empty response from Groq completion API");
            }

            const cleaned = cleanJsonResponse(content);
            const parsed = JSON.parse(cleaned);

            if (!isValidWorkflow(parsed)) {
                throw new Error("The AI response did not conform to the required Workflow schema.");
            }

            return parsed;
        } catch (error: any) {
            throw new Error(`Workflow generation failed: ${error.message || error}`);
        }
    }
}

// Global reusable provider instance helper
let activeProvider: AIProvider | null = null;

export function getAIProvider(): AIProvider {
    if (!activeProvider) {
        activeProvider = new GroqProvider();
    }
    return activeProvider;
}

/**
 * Reusable utility to generate plain text from active AI Provider.
 */
export async function generateText(prompt: string): Promise<string> {
    const provider = getAIProvider();
    return await provider.generateText(prompt);
}

/**
 * Reusable utility to generate a structured Workflow from active AI Provider.
 */
export async function generateWorkflow(prompt: string): Promise<Workflow> {
    const provider = getAIProvider();
    return await provider.generateWorkflow(prompt);
}
