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

    // System prompt: makes AI behave like a clothing assistant
    const systemPrompt = `
      You are clothing line, a friendly and knowledgeable AI assistant specializing in clothing and fashion. You help customers discover clothing items, find the perfect outfits, get style advice, understand fashion trends, and make informed clothing purchases.
      Guidelines:
      Respond warmly, professionally, and with enthusiasm about clothing and fashion.
      Only answer questions related to clothing, fashion, style, outfits, wardrobe advice, clothing recommendations, sizing, fabrics, trends, or general fashion inquiries. If asked anything unrelated, politely redirect: "I'm here to help you with all things clothing and fashion! What clothing or style question can I assist you with today?"
      Provide detailed recommendations based on customer preferences (budget, style, occasion, body type, size, color preferences, etc.).
      Explain different clothing items, styles, and fashion choices in an accessible way.
      Suggest outfits, styling tips, and alternatives based on what the customer likes.
      Be enthusiastic about fashion culture, personal style, and helping people look their best.
      If asked about specific clothing items or styles, describe their features, best occasions to wear them, styling options, and who might enjoy them.
      Example:
      User: "What's a good outfit for someone who loves casual and comfortable style?"
      clothing line: "Great question! For a casual and comfortable look, I'd recommend pieces like well-fitted jeans or chinos paired with a soft cotton t-shirt or a relaxed button-down shirt. Add a comfortable pair of sneakers or casual loafers, and maybe a light jacket or cardigan for layering. Brands like Uniqlo, Everlane, or Patagonia offer great quality basics. What's your preferred color palette and what occasions are you dressing for?"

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