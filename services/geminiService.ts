import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult } from "../types";

const parseJSON = (text: string): any => {
    try {
        // Remove markdown code blocks if present to ensure clean JSON parsing
        const cleanText = text.replace(/```json/g, '').replace(/```/g, '').trim();
        return JSON.parse(cleanText);
    } catch (e) {
        console.error("Failed to parse JSON", e);
        throw new Error("Invalid response format from AI. Please try again.");
    }
};

const decodeBase64 = (base64: string): string => {
    try {
        const binaryString = window.atob(base64);
        const bytes = new Uint8Array(binaryString.length);
        for (let i = 0; i < binaryString.length; i++) {
            bytes[i] = binaryString.charCodeAt(i);
        }
        return new TextDecoder().decode(bytes);
    } catch (e) {
        console.error("Failed to decode base64", e);
        return "";
    }
};

export const analyzeResume = async (
    fileBase64: string,
    mimeType: string,
    jobDescription: string
): Promise<AnalysisResult> => {
    
    if (!process.env.API_KEY) {
        throw new Error("API Key is missing. Please set the API_KEY environment variable.");
    }

    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    // Using gemini-2.5-flash for speed and efficiency
    const modelId = "gemini-2.5-flash";

    const systemPrompt = `
    You are an expert ATS (Applicant Tracking System) and Senior Technical Recruiter. 
    Your goal is to compare a candidate's resume against a provided job description.
    
    Analyze the resume deeply for:
    1. Relevance of skills and experience to the Job Description (JD).
    2. Quantifiable achievements.
    3. Keywords matching the JD.
    
    CRITICAL: Return the output ONLY in valid JSON format. Do not include any other text.
    The JSON must strictly follow this structure:
    {
        "matchScore": number (0-100),
        "summary": "string (Executive summary of fit)",
        "matchedSkills": ["string", "string"],
        "missingSkills": ["string", "string"],
        "improvements": [
            { "originalText": "string", "improvedText": "string", "explanation": "string" }
        ],
        "recommendations": ["string", "string"]
    }
    `;

    const userPrompt = `
    Job Description:
    ${jobDescription}

    Please analyze the resume provided above against this Job Description.
    `;

    // Construct the parts array
    const parts: any[] = [];

    // 1. ADD RESUME CONTENT FIRST (Critical for Context)
    if (mimeType === 'text/plain') {
        const decodedText = decodeBase64(fileBase64);
        if (decodedText) {
            parts.push({ text: `RESUME CONTENT:\n${decodedText}` });
        } else {
            parts.push({ inlineData: { mimeType, data: fileBase64 } });
        }
    } else {
        parts.push({
            inlineData: {
                mimeType: mimeType,
                data: fileBase64
            }
        });
    }

    // 2. ADD PROMPT LAST
    parts.push({ text: userPrompt });

    try {
        // We use responseMimeType: "application/json" but REMOVE responseSchema
        // to prevent strict validation errors (RPC code 6) on complex resume parsing.
        // The system prompt is strong enough to enforce structure.
        const response = await ai.models.generateContent({
            model: modelId,
            config: {
                systemInstruction: systemPrompt,
                responseMimeType: "application/json",
                temperature: 0.4, // Lower temperature for more consistent analytical results
            },
            contents: [
                { role: 'user', parts: parts }
            ]
        });

        const text = response.text;
        if (!text) throw new Error("No response from AI");

        const parsedData = parseJSON(text);
        
        // Basic validation to ensure required fields exist
        if (typeof parsedData.matchScore !== 'number') parsedData.matchScore = 0;
        if (!Array.isArray(parsedData.matchedSkills)) parsedData.matchedSkills = [];
        if (!Array.isArray(parsedData.missingSkills)) parsedData.missingSkills = [];
        if (!Array.isArray(parsedData.improvements)) parsedData.improvements = [];
        if (!Array.isArray(parsedData.recommendations)) parsedData.recommendations = [];

        return parsedData as AnalysisResult;

    } catch (error) {
        console.error("Error analyzing resume:", error);
        throw error;
    }
};