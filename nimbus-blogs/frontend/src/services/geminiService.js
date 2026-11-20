import api from './api.js';

export const generateResponse = async (prompt, chatHistory = []) => {
  try {
    const response = await api.post('/gemini/chat', {
      prompt,
      chatHistory: chatHistory.slice(-6)
    });

    return response.data.response;

  } catch (error) {
    console.error('Gemini API Error:', error);

    const status = error.response?.status;
    const message = error.response?.data?.error;

    if (status === 429) {
      throw new Error(
        'Rate limit reached. Please try again in a moment.'
      );
    }

    if (status === 503) {
      throw new Error(
        'Gemini service is temporarily unavailable.'
      );
    }

    if (message) {
      throw new Error(message);
    }

    if (error.code === 'ECONNABORTED') {
      throw new Error(
        'Request timed out. Please try again.'
      );
    }

    throw new Error(
      'Sorry, I encountered an error. Please try again.'
    );
  }
};
