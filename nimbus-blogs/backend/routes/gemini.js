
import express from 'express';
import { GoogleGenAI } from '@google/genai';

const router = express.Router();

const ai = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY
    })
  : null;

const MODEL = 'gemini-3.5-flash-lite';

const systemContext = `
You are the Nimbus Blogs Assistant, a helpful AI chatbot for Nimbus Blogs.

Nimbus Blogs is a modern blog platform where developers and tech enthusiasts can:
- Create and publish blog posts
- Explore trending articles
- Follow other writers
- Bookmark favorite posts
- Engage with claps and comments

Help users with platform usage, writing, editing, finding content,
platform features, and general technology and development topics.

Be friendly, concise, accurate, and helpful.
`;

const sleep = ms =>
  new Promise(resolve => setTimeout(resolve, ms));

function normalizeHistory(history) {
  const normalized = [];

  for (const msg of history) {
    if (
      !msg ||
      !['user', 'assistant'].includes(msg.type) ||
      typeof msg.message !== 'string' ||
      !msg.message.trim()
    ) {
      continue;
    }

    const role = msg.type === 'assistant' ? 'model' : 'user';
    const text = msg.message.trim();

    const previous = normalized.at(-1);

    // Merge consecutive messages with the same role.
    if (previous?.role === role) {
      previous.parts[0].text += '\n' + text;
    } else {
      normalized.push({
        role,
        parts: [{ text }]
      });
    }
  }

  // Gemini conversation history must begin with a user turn.
  if (normalized[0]?.role !== 'user') {
    normalized.shift();
  }

  return normalized;
}

async function streamWithRetry(contents, onChunk) {
  const maxAttempts = 3;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    let receivedText = false;

    try {
      const stream = await ai.models.generateContentStream({
        model: MODEL,
        contents,
        config: {
          systemInstruction: systemContext
        }
      });

      for await (const chunk of stream) {
        const text = chunk.text;

        if (text) {
          receivedText = true;
          onChunk(text);
        }
      }

      return;

    } catch (error) {
      const status = Number(error.status || error.code);

      const retryable = [429, 500, 502, 503, 504]
        .includes(status);

      console.error('Gemini streaming error:', {
        status,
        message: error.message,
        attempt,
        receivedText
      });

      // Never restart a partially delivered response.
      if (
        !retryable ||
        receivedText ||
        attempt === maxAttempts
      ) {
        throw error;
      }

      await sleep(1000 * Math.pow(2, attempt - 1));
    }
  }
}

router.post('/chat', async (req, res) => {
  if (!ai) {
    return res.status(503).json({
      error: 'Gemini service is not configured.'
    });
  }

  const { prompt, chatHistory = [] } = req.body || {};

  if (
    typeof prompt !== 'string' ||
    !prompt.trim() ||
    prompt.length > 10000
  ) {
    return res.status(400).json({
      error: 'A valid prompt is required.'
    });
  }

  if (!Array.isArray(chatHistory)) {
    return res.status(400).json({
      error: 'Invalid chat history.'
    });
  }

  // The frontend must send completed messages only.
  const history = normalizeHistory(chatHistory);

  if (history.at(-1)?.role === 'user') {
    return res.status(400).json({
      error: 'Chat history must end with a completed assistant message.'
    });
  }

  const contents = [
    ...history,
    {
      role: 'user',
      parts: [{ text: prompt.trim() }]
    }
  ];

  let responseStarted = false;
  let receivedAnyText = false;

  try {
    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');

    res.flushHeaders();
    responseStarted = true;

    const sendEvent = (event) => {
      if (!res.destroyed && !res.writableEnded) {
        res.write(`data: ${JSON.stringify(event)}\n\n`);
      }
    };

    await streamWithRetry(contents, (text) => {
      receivedAnyText = true;

      sendEvent({
        type: 'chunk',
        text
      });
    });

    sendEvent({
      type: 'done'
    });

    res.end();

  } catch (error) {
    const status = Number(error.status || error.code);

    console.error('Gemini API Error:', {
      status,
      message: error.message
    });

    if (!responseStarted) {
      return res.status(500).json({
        error: 'Gemini request failed.'
      });
    }

    if (!res.destroyed && !res.writableEnded) {
      sendErrorEvent(res, {
        error: status === 429
          ? 'Rate limit reached. Please try again shortly.'
          : receivedAnyText
            ? 'The response was interrupted.'
            : 'Gemini is temporarily unavailable. Please try again.'
      });

      res.end();
    }
  }
});

function sendErrorEvent(res, event) {
  if (!res.destroyed && !res.writableEnded) {
    res.write(`data: ${JSON.stringify({
      type: 'error',
      ...event
    })}\n\n`);
  }
}

export default router;
