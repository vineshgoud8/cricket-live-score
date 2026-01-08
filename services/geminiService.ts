
// Import GenerateContentResponse to fix typing errors when accessing .text property
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Local Fallback Data for Quota/Error states
const FALLBACK_COMMENTARIES = [
  "Direct hit on the neighbor's scooter! Bhago bhago!",
  "Aunty is looking from the balcony, keep the volume down!",
  "That's a clean window-breaker shot! Who's paying for the glass?",
  "Dhoni style finishing! The ball is lost in the bushes.",
  "Clean bowled! The bail flew further than the ball.",
  "Classic gully drive! Right through the narrow gap between the cars.",
  "Watch out! The delivery skipped off the manhole cover.",
  "One tip out! Oh wait, we aren't playing that rule today.",
  "Huge six! That went straight into the water tank.",
  "Excellent throw! The batsman was miles out."
];

const FALLBACK_PITCHES = [
  "The pitch is a mix of loose gravel and broken asphalt. Spinners will love the dust!",
  "Watch out for the slight slope towards the drain; the ball will cut sharply.",
  "Freshly swept by the local kids. It's playing fast and bouncy today.",
  "The 'good length' area is currently occupied by a parked scooter. Play around it!"
];

/**
 * Utility to call API with exponential backoff
 */
async function callWithRetry<T>(fn: () => Promise<T>, retries = 3, delay = 1000): Promise<T> {
  try {
    return await fn();
  } catch (error: any) {
    const isRateLimit = error?.message?.includes('429') || error?.status === 429;
    if (retries > 0 && (isRateLimit || error?.status >= 500)) {
      await new Promise(resolve => setTimeout(resolve, delay));
      return callWithRetry(fn, retries - 1, delay * 2);
    }
    throw error;
  }
}

export const getPitchPrediction = async (location: string): Promise<string> => {
  const prompt = `Predict a funny and realistic pitch report for a "Gully Cricket" match at: ${location}. 
      Mention things like "broken asphalt", "narrow street", "neighboring aunties", "car parking hazards", and how it will affect the game. Keep it under 60 words.`;

  try {
    // Explicitly type the response to fix 'unknown' type error
    const response: GenerateContentResponse = await callWithRetry(() => ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    }));
    return response.text || FALLBACK_PITCHES[Math.floor(Math.random() * FALLBACK_PITCHES.length)];
  } catch (error) {
    console.warn("Gemini Quota/Error - Using local pitch report");
    return FALLBACK_PITCHES[Math.floor(Math.random() * FALLBACK_PITCHES.length)];
  }
};

export const getPlayerOfTheMatch = async (matchData: any): Promise<string> => {
  const prompt = `Identify the Player of the Match from this scorecard: ${JSON.stringify(matchData)}. 
      Explain why in 2 sentences. Make it sound like a passionate local gully commentator.`;

  try {
    // Explicitly type the response to fix 'unknown' type error
    const response: GenerateContentResponse = await callWithRetry(() => ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    }));
    return response.text || "Unbelievable performance! This player single-handedly owned the street today.";
  } catch (error) {
    return "Great effort! A true gully legend performance that won't be forgotten soon.";
  }
};

export const getBallCommentary = async (ballData: { 
  batsman: string, 
  bowler: string, 
  runs: number, 
  isWicket: boolean, 
  isExtra: boolean,
  extraType?: string,
  score: string
}): Promise<string> => {
  const prompt = `Generate a short, witty, and energetic "Gully Cricket" commentary line for this ball:
      Batsman: ${ballData.batsman}
      Bowler: ${ballData.bowler}
      Result: ${ballData.isWicket ? 'OUT!' : ballData.runs + ' runs'} ${ballData.isExtra ? `(${ballData.extraType})` : ''}
      Current Score: ${ballData.score}
      Requirements: Indian gully cricket slang, local obstacles (balcony, scooter, etc), one punchy sentence.`;

  try {
    // Explicitly type the response to fix 'unknown' type error
    const response: GenerateContentResponse = await callWithRetry(() => ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    }));
    return response.text?.trim() || FALLBACK_COMMENTARIES[Math.floor(Math.random() * FALLBACK_COMMENTARIES.length)];
  } catch (error) {
    console.warn("Gemini Quota/Error - Using local commentary");
    // Return a random local commentary when quota is hit
    return FALLBACK_COMMENTARIES[Math.floor(Math.random() * FALLBACK_COMMENTARIES.length)];
  }
};
