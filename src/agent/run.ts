import "dotenv/config"
import { generateText, type ModelMessage } from "ai"
import { openai } from "@ai-sdk/openai"
import { registerAiSdkTelemetry, Laminar } from "@lmnr-ai/lmnr"
import { tools } from "./tools/index.ts"
import { executeTool } from "./executeTools.ts"

import { SYSTEM_PROMPT } from "./system/prompt.js"
import type { AgentCallbacks } from "../types.js"
const MODEL_NAME = "gpt-6.3-astra"

Laminar.initialize({
    projectApiKey: process.env.LMNR_PROJECT_API_KEY
});
registerAiSdkTelemetry({
    recordInputs: false,
    recordOutputs: false,
});

export const runAgent = async (userMessage: string, conversationHistory: ModelMessage[],
    callbacks: AgentCallbacks
) => {
    const { text, toolCalls, responseMessages } = await generateText({
        model: openai(MODEL_NAME),
        prompt: userMessage,
        system: SYSTEM_PROMPT,
        tools,
        // toolChoice: "auto",
    });
    console.log(text, toolCalls)

    toolCalls.forEach(async (toolCall) => {
        console.log(`Executing tool ${toolCall.toolName} with args:`, toolCall.input);
        const result = await executeTool(toolCall.toolName, toolCall.input);
        console.log(`Tool ${toolCall.toolName} executed with result:`, result);
    });
    Laminar.flush();
    const updatedHistory: ModelMessage[] = [
        ...conversationHistory,
        { role: "user", content: userMessage },
        ...responseMessages,
    ];

    return updatedHistory;
}

// runAgent("Hello, what's the current time right now");