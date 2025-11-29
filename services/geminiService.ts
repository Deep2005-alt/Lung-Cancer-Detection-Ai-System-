
import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeMedicalImage = async (base64Image: string): Promise<AnalysisResult> => {
  // Remove header if present (data:image/jpeg;base64,)
  const cleanBase64 = base64Image.split(',')[1] || base64Image;

  const prompt = `
    Analyze this chest X-ray or CT scan for potential lung nodules or cancer indicators.
    Act as an expert radiologist AI.
    
    If the image is NOT a medical chest scan, return riskLevel "Clear", 0 confidence, and empty heatmapPoints.
    
    Provide a structured analysis including:
    1. Risk Level (High, Moderate, Low, Clear).
    2. Confidence score (0-100).
    3. Estimated percentage of lung area affected.
    4. Whether nodules are detected.
    5. A professional medical description.
    6. Recommendation.
    7. Heatmap Points: Identify up to 5 specific center-point coordinates (x, y normalized between 0.0 and 1.0) of suspicious regions/nodules. Assign an intensity (0.1 - 1.0) based on severity. If the image is clear, return an empty list.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/jpeg',
              data: cleanBase64
            }
          },
          { text: prompt }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            riskLevel: { type: Type.STRING, enum: ['High', 'Moderate', 'Low', 'Clear'] },
            confidence: { type: Type.NUMBER },
            affectedAreaPercentage: { type: Type.NUMBER },
            nodulesDetected: { type: Type.BOOLEAN },
            detectedPixels: { type: Type.INTEGER },
            description: { type: Type.STRING },
            recommendation: { type: Type.STRING },
            heatmapPoints: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  x: { type: Type.NUMBER, description: "Horizontal position 0-1 (left to right)" },
                  y: { type: Type.NUMBER, description: "Vertical position 0-1 (top to bottom)" },
                  intensity: { type: Type.NUMBER, description: "Severity 0-1" }
                },
                required: ['x', 'y', 'intensity']
              }
            }
          },
          required: ['riskLevel', 'confidence', 'affectedAreaPercentage', 'nodulesDetected', 'description', 'recommendation', 'heatmapPoints']
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    
    return JSON.parse(text) as AnalysisResult;

  } catch (error) {
    console.error("Analysis failed:", error);
    // Fallback response in case of error
    return {
      riskLevel: 'Low',
      confidence: 0,
      affectedAreaPercentage: 0,
      nodulesDetected: false,
      detectedPixels: 0,
      description: "Unable to process image. Please try again with a clearer scan.",
      recommendation: "Consult a specialist manually.",
      heatmapPoints: []
    };
  }
};
