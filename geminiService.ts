import { GoogleGenAI, Chat } from "@google/genai";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  console.warn("Gemini API key not found. Please set the API_KEY environment variable.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY! });

const model = 'gemini-2.5-flash';

export const createChat = (language: string): Chat | null => {
  if (!API_KEY) {
    return null;
  }
  return ai.chats.create({
    model: model,
    config: {
        thinkingConfig: { thinkingBudget: 0 },
        // FIX: systemInstruction must be inside the config object.
        systemInstruction: `You are Flex AI, an expert programmer AI assistant integrated into a code editor. You are helping a user with their ${language} code.
- Provide concise and helpful responses.
- Format your answers in Markdown.
- When suggesting code, use markdown code blocks with the correct language identifier (\`\`\`${language}).`
    },
  });
};

export const refactorCodeWithAi = async (
  code: string,
  language: string
): Promise<string> => {
  if (!API_KEY) {
    throw new Error("Gemini API key is not configured. Please add it to your environment variables to enable the AI Assistant.");
  }

  const fullPrompt = `You are an expert programmer AI assistant specializing in code refactoring. Your task is to refactor the following ${language} code for improved clarity, performance, and adherence to best practices. Your response MUST contain ONLY the complete, refactored code for ${language} inside a single markdown code block. Do not include any explanations, comments about your changes, or any text outside of the code block.

Original Code:
\`\`\`${language}
${code}
\`\`\`
`;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: fullPrompt,
      config: {
        thinkingConfig: { thinkingBudget: 0 },
      },
    });

    const text = response.text;
    // Regex to extract code from a markdown block, tolerant to language specifier
    const codeBlockRegex = /```(?:\w+)?\n([\s\S]*?)```/;
    const match = text.match(codeBlockRegex);

    if (match && match[1]) {
      return match[1].trim();
    } else {
      // If the model didn't follow instructions, its response is the error.
      throw new Error(`AI response was not in the expected format. Full response:\n${text}`);
    }
  } catch (error) {
    console.error("Error calling Gemini API for refactoring:", error);
    if (error instanceof Error) {
        throw error; // Re-throw the error to be caught by the UI component
    }
    throw new Error("An unknown error occurred while contacting the AI assistant for refactoring.");
  }
};