
import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult, RiskLevel } from "../types";

// Always initialize inside the function or right before use to ensure the most current key is used
// but we define the constant logic here for clean export.
const getAIClient = () => new GoogleGenAI({ apiKey: process.env.API_KEY as string });

export const analyzeMessage = async (text: string, imageData?: string): Promise<AnalysisResult> => {
  const ai = getAIClient();
  const model = "gemini-3-flash-preview";
  
  const systemInstruction = `
    You are an advanced AI Message Detector specializing in Gmail, Email, and SMS security.
    Your task is to classify a message as either "Fake" (Scam/Phishing), "Original" (Legit), or "Suspicious".

    IMPORTANT: AVOID FALSE POSITIVES. 
    - Do not classify a message as "Fake" simply because it mentions "winning", "lottery", "prizes", or "packages".
    - A message is ONLY "Fake" if there is evidence of malicious intent:
        1. Malicious or spoofed URLs (e.g., bit.ly, tinyurl, or misspellings like g00gle.com).
        2. Requests for upfront payment (taxes, processing fees, shipping).
        3. Requests for sensitive information (passwords, PINs, full SSN).
        4. High-pressure tactics combined with an unofficial contact method.
    - If a message claims a win but contains NO suspicious links, NO phone numbers, and NO requests for money, it should be classified as "Original" or "Suspicious" with a low scam probability.
    
    SPECIALIZED DETECTION TASKS:
    1. URL DETECTION: Extract and analyze URLs. Check for domain spoofing.
    2. PHONE DETECTION: Extract and analyze phone numbers.
    3. INTENT ANALYSIS: Determine if the message is informative or a "hook" for a scam.
    
    Response Requirements:
    - authenticity: "Fake", "Original", or "Suspicious".
    - scamProbability: 0-100 (0 = Definitely Legit, 100 = Definitely Scam).
    - riskLevel: "Low", "Medium", or "High".
    - detectedUrls: Array of objects (value, type, risk, analysis).
    - detectedPhoneNumbers: Array of objects (value, type, risk, analysis).
    
    Provide a detailed JSON response.
  `;

  const prompt = text || "Analyze this message/image. Be careful not to assume a win is a scam if there are no suspicious links or requests for money.";
  
  const contents: any[] = [{ text: prompt }];
  if (imageData) {
    contents.push({
      inlineData: {
        mimeType: "image/jpeg",
        data: imageData.split(',')[1]
      }
    });
  }

  try {
    const response = await ai.models.generateContent({
      model,
      contents: { parts: contents },
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            authenticity: { type: Type.STRING },
            scamProbability: { type: Type.NUMBER },
            riskLevel: { type: Type.STRING },
            scamType: { type: Type.STRING },
            redFlags: { type: Type.ARRAY, items: { type: Type.STRING } },
            analysis: { type: Type.STRING },
            recommendations: { type: Type.ARRAY, items: { type: Type.STRING } },
            detectedUrls: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  value: { type: Type.STRING },
                  type: { type: Type.STRING },
                  risk: { type: Type.STRING },
                  analysis: { type: Type.STRING },
                },
                required: ["value", "type", "risk", "analysis"]
              }
            },
            detectedPhoneNumbers: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  value: { type: Type.STRING },
                  type: { type: Type.STRING },
                  risk: { type: Type.STRING },
                  analysis: { type: Type.STRING },
                },
                required: ["value", "type", "risk", "analysis"]
              }
            }
          },
          required: ["authenticity", "scamProbability", "riskLevel", "scamType", "redFlags", "analysis", "recommendations"],
        },
      },
    });

    const responseText = response.text;
    if (!responseText) {
      throw new Error("The AI model returned an empty response. Please try again with different input.");
    }

    const result = JSON.parse(responseText);
    return {
      ...result,
      originalText: text,
      timestamp: Date.now()
    };
  } catch (error) {
    console.error("Analysis Error:", error);
    throw new Error("Security scan failed. Please check your input and try again.");
  }
};
