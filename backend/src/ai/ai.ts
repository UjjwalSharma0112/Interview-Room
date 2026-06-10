import { GoogleGenerativeAI } from "@google/generative-ai";

type AIResponse = string;

interface AICall {
  system: string;
  prompt: string;
  json: boolean;
}

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API!);

const model = genAI.getGenerativeModel({
  model: "gemini-2.5-flash",
});

export async function callAI(call: AICall): Promise<AIResponse> {
  const finalPrompt = `
SYSTEM:
${call.system}

USER:
${call.prompt}

${call.json ? "Return ONLY valid JSON. No markdown. No explanation." : ""}
`;

  const result = await model.generateContent(finalPrompt);

  const response = result.response;

  return response.text();
}
