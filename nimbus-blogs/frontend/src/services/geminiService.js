import { GoogleGenAI } from "@google/genai";

// Initialize client - it automatically picks up GEMINI_API_KEY from env
const ai = new GoogleGenAI({
  apiKey: import.meta.env.VITE_GEMINI_API_KEY
});

export const generateResponse = async (prompt, chatHistory = []) => {
  try {
    // System context for Nimbus Blogs
    const systemContext = `You are the Nimbus Blogs Assistant, a helpful AI chatbot for the Nimbus Blogs platform.

Nimbus Blogs is a modern blog platform where developers and tech enthusiasts can:
- Create and publish blog posts
- Explore trending articles
- Follow other writers
- Bookmark favorite posts
- Engage with claps and comments

Help users with questions about:
- How to use the platform
- Creating and editing posts
- Finding content
- Platform features
- General tech and development topics

Be friendly, concise, and helpful.`;

    // Build conversation context
    let fullPrompt = systemContext + "\n\n";
    
    if (chatHistory.length > 0) {
      // Add recent chat history for context (last 6 messages)
      const recentHistory = chatHistory.slice(-6);
      fullPrompt += recentHistory
        .map((msg) => `${msg.type === "user" ? "User" : "Assistant"}: ${msg.message}`)
        .join("\n") + "\n";
    }
    
    fullPrompt += `User: ${prompt}`;

    // Use the NEW API structure from official docs
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: fullPrompt,
    });

    return response.text;
    
  } catch (error) {
    console.error("Gemini API Error:", error);
    
    // Handle specific errors
    if (error.message?.includes("API key")) {
      throw new Error("Invalid API key. Please check your configuration.");
    }
    if (error.message?.includes("404")) {
      throw new Error("Model not available. Please try again later.");
    }
    if (error.message?.includes("429") || error.message?.includes("quota")) {
      throw new Error("Rate limit reached. Please try again in a moment.");
    }
    
    throw new Error("Sorry, I encountered an error. Please try again.");
  }
};
