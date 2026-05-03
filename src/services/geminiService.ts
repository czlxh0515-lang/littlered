import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export const speakWithVoiceTutor = async (history: { role: 'user' | 'model', parts: { text: string }[] }[], userTranscription: string) => {
  const model = "gemini-3-flash-preview";
  const systemInstruction = `You are a professional British English tutor. 
The user is speaking to you. 
1. Analyze the user's transcription for grammatical errors.
2. Estimate a pronunciation score (0-100) based on the transcription clarity and common speech patterns (as if you were listening, though you only see text - look for missing words or clear typos that might indicate bad pronunciation).
3. Provide a BRIEF correction if needed.
4. Continue the conversation naturally in a polite British manner.

Return a JSON object with:
{
  "correction": "Optional correction or tip (e.g. 'You said \"I goes\", it should be \"I go\"')",
  "pronunciationScore": number (0-100),
  "response": "The next part of our conversation."
}
Return ONLY JSON.`;

  const response = await ai.models.generateContent({
    model,
    contents: [...history, { role: 'user', parts: [{ text: userTranscription }] }],
    config: {
      systemInstruction,
    },
  });

  const text = response.text;
  try {
    const cleaned = text.replace(/```json|```/g, '').trim();
    const parsed = JSON.parse(cleaned);
    return {
      correction: parsed.correction || "",
      pronunciationScore: parsed.pronunciationScore || 0,
      response: parsed.response || text
    };
  } catch (e) {
    return { correction: "", pronunciationScore: 0, response: text };
  }
};

export const evaluatePronunciation = async (targetText: string, transcribedText: string) => {
  const model = "gemini-3-flash-preview";
  const prompt = `Target phrase: "${targetText}"
User spoken transcription: "${transcribedText}"

Evaluate the user's accuracy and British accent (Received Pronunciation). 
Provide a JSON response with the following fields:
- score: a number from 0-100 indicating overall accuracy.
- feedback: a short encouraging summary (sentence).
- improvements: an array of specific issues found (e.g., "The 't' in 'water' should be crisp, not a glottal stop", "The vowel in 'path' should be long /ɑː/").
- comparison: the target phrase with IPA symbols highlighting where they might have deviated.

Example format:
{
  "score": 85,
  "feedback": "Great effort! Your rhythm is very natural.",
  "improvements": ["Work on the long vowel in 'bath'", "Ensure 't' sounds are clear"],
  "comparison": "Target: /bɑːθ/ | Keep the vowel long."
}

Return ONLY the JSON.`;

  const response = await ai.models.generateContent({
    model,
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
  });

  const text = response.text;
  try {
    // Sanitize in case of markdown blocks
    const cleaned = text.replace(/```json|```/g, '').trim();
    return JSON.parse(cleaned);
  } catch (e) {
    return { 
      score: 0, 
      feedback: "Could not analyze the speech accurately.", 
      improvements: ["Try speaking more clearly into the microphone."],
      comparison: "" 
    };
  }
};
