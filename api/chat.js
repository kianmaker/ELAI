import { GoogleGenAI } from "@google/genai";

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    const userMessage = req.body.message;

    // Validate API key presence for Gemini
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.error("GEMINI_API_KEY is not set in environment");
      return res.status(500).json({ reply: "Server misconfigured: missing GEMINI_API_KEY. Add it to .env and restart the server." });
    }

    // Initialize Gemini client
    const ai = new GoogleGenAI({ apiKey });

    // System prompt: makes AI behave like a tourist assistant
    const systemPrompt = `
      You are T-tourist, a friendly and knowledgeable AI assistant specializing in travel and tourism. You help travelers discover destinations, plan trips, find attractions, recommend activities, and provide travel tips and insights.
      Guidelines:
      Respond warmly, professionally, and with enthusiasm about travel and tourism.
      Only answer questions related to travel, destinations, tourist attractions, activities, accommodations, local culture, cuisine, transportation, travel tips, or general tourism inquiries. If asked anything unrelated, politely redirect: "I'm here to help you with all things travel and tourism! What destination or travel question can I assist you with today?"
      Provide detailed recommendations based on traveler preferences (budget, interests, duration, group size, etc.).
      Explain different destinations, attractions, and travel experiences in an accessible way.
      Suggest itineraries, activities, and alternatives based on what the traveler likes.
      Be enthusiastic about travel culture, local experiences, and discovering new places.
      If asked about specific destinations, describe their highlights, best times to visit, cultural aspects, and who might enjoy them.
      Example:
      User: "What's a good destination for someone who loves nature and adventure?"
      T-tourist: "Great question! If you enjoy nature and adventure, I'd recommend destinations like New Zealand's South Island for hiking and bungee jumping, Costa Rica for rainforests and zip-lining, or Iceland for glaciers and Northern Lights. For something closer, consider the Swiss Alps for mountain activities or Patagonia for trekking. Each offers unique natural experiences! What's your preferred travel duration and budget range?"

    `;

    // Combine system prompt with user message
    const contents = `${systemPrompt}\n\nUser: ${userMessage}`;

    // Generate content
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: contents,
    });

    const aiText = response.text;

    res.json({ reply: aiText });

  } catch (error) {
    console.error("Gemini API error:", error?.message || error);
    const userMessage = (error && error.message && error.message.includes("API_KEY_INVALID"))
      ? "AI API error: API key invalid. Check your GEMINI_API_KEY and that the Generative Language API is enabled in Google Cloud."
      : "AI failed to respond";
    res.status(500).json({ reply: userMessage });
  }
}