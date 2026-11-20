
import express from 'express';
import { GoogleGenAI } from '@google/genai';

const router = express.Router();

// Initialize Gemini using the private Render environment variable
const ai = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY
    })
  : null;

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

// POST /api/gemini/chat
router.post('/chat', async (req, res) => {
  try {
    // Check API key configuration
    if (!ai) {
      return res.status(503).json({
        error: 'Gemini service is not configured.'
      });
    }

    const { prompt, chatHistory = [] } = req.body;

    // Validate prompt
    if (typeof prompt !== 'string' || !prompt.trim()) {
      return res.status(400).json({
        error: 'A valid prompt is required.'
      });
    }

    // Validate chat history
    if (!Array.isArray(chatHistory)) {
      return res.status(400).json({
        error: 'Invalid chat history.'
      });
    }

    // Use the last 6 messages for context
    const recentHistory = chatHistory.slice(-6);

    const historyText = recentHistory
      .map((msg) => {
        if (
          !msg ||
          !['user', 'assistant'].includes(msg.type) ||
          typeof msg.message !== 'string'
        ) {
          return null;
        }

        const role =
          msg.type === 'user' ? 'User' : 'Assistant';

        return `${role}: ${msg.message.slice(0, 4000)}`;
      })
      .filter(Boolean)
      .join('\n');

    // Build conversation context
    let fullPrompt = systemContext + '\n\n';

    if (historyText) {
      fullPrompt += historyText + '\n';
    }

    fullPrompt += `User: ${prompt.trim().slice(0, 4000)}`;

    // Generate Gemini response
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash-lite',
      contents: fullPrompt,
    });

    return res.json({
      response: response.text
    });

  } catch (error) {
    console.error('Gemini API Error:', error.message);

    // Handle specific errors
    if (
      error.message?.includes('API key') ||
      error.message?.includes('API_KEY')
    ) {
      return res.status(500).json({
        error: 'Gemini API configuration error.'
      });
    }

    if (
      error.message?.includes('404')
    ) {
      return res.status(503).json({
        error: 'Model not available. Please try again later.'
      });
    }

    if (
      error.message?.includes('429') ||
      error.message?.toLowerCase().includes('quota')
    ) {
      return res.status(429).json({
        error: 'Rate limit reached. Please try again in a moment.'
      });
    }

    return res.status(500).json({
      error: 'Sorry, I encountered an error. Please try again.'
    });
  }
});

export default router;
