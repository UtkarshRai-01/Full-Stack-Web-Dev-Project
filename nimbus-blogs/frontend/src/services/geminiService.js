
import api from './api.js';

export const generateResponse = async (
  prompt,
  chatHistory = [],
  onChunk = () => {},
  signal
) => {
  try {
    const token = localStorage.getItem('token');

    const headers = {
      'Content-Type': 'application/json',
      ...api.defaults.headers.common
    };

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(
      `${api.defaults.baseURL}/gemini/chat`,
      {
        method: 'POST',
        headers,
        credentials: 'include',
        signal,
        body: JSON.stringify({
          prompt,
          chatHistory
        })
      }
    );

    if (!response.ok) {
      const data = await response.json().catch(() => ({}));

      const error = new Error(
        data.error || `Request failed (${response.status})`
      );

      error.status = response.status;
      throw error;
    }

    if (!response.body) {
      throw new Error('Streaming response unavailable.');
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    let buffer = '';
    let fullResponse = '';
    let completed = false;

    try {
      while (true) {
        const { value, done } = await reader.read();

        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        buffer = buffer.replace(/\r\n/g, '\n');

        const events = buffer.split('\n\n');
        buffer = events.pop() || '';

        for (const event of events) {
          const line = event
            .split('\n')
            .find(item => item.startsWith('data: '));

          if (!line) continue;

          const data = JSON.parse(line.slice(6));

          if (data.type === 'chunk') {
            fullResponse += data.text;
            onChunk(data.text);
          }

          if (data.type === 'error') {
            throw new Error(data.error);
          }

          if (data.type === 'done') {
            completed = true;
            break;
          }
        }

        if (completed) break;
      }
    } catch (error) {
      await reader.cancel().catch(() => {});
      throw error;
    } finally {
      reader.releaseLock();
    }

    if (!completed) {
      throw new Error('Chat connection interrupted.');
    }

    if (!fullResponse.trim()) {
      throw new Error('Gemini returned an empty response.');
    }

    return fullResponse;

  } catch (error) {
    console.error('Gemini API Error:', {
      status: error.status,
      message: error.message,
      code: error.code
    });

    if (error.name === 'AbortError') {
      throw error;
    }

    if (error.status === 401) {
      throw new Error('Please sign in again.');
    }

    if (error.status === 429) {
      throw new Error('Rate limit reached. Please try again shortly.');
    }

    if (error.status === 503 || error.status === 502) {
      throw new Error('Gemini is temporarily unavailable.');
    }

    throw new Error(
      error.message || 'Unable to generate a response.'
    );
  }
};
