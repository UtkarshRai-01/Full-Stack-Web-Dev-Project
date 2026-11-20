
import React, { useState, useRef, useEffect } from "react";
import {
  IoChatbubbleEllipsesOutline,
  IoClose,
  IoSend
} from "react-icons/io5";

import { generateResponse } from "../../services/geminiService";
import "./ChatBot.css";

const STORAGE_KEY = "nimbusChat";

const INITIAL_MESSAGE = {
  type: "bot",
  message: "Hi! I'm your Nimbus Blogs assistant. How can I help you today?"
};

const ChatBot = () => {
  const [isOpen, setIsOpen] = useState(false);

  const [messages, setMessages] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);

      if (!saved) return [INITIAL_MESSAGE];

      const parsed = JSON.parse(saved);

      if (!Array.isArray(parsed)) return [INITIAL_MESSAGE];

      return parsed
        .filter(
          msg =>
            msg &&
            ["user", "bot"].includes(msg.type) &&
            typeof msg.message === "string"
        )
        .map(msg => ({
          ...msg,
          streaming: false
        }));
    } catch {
      return [INITIAL_MESSAGE];
    }
  });

  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const messagesEndRef = useRef(null);
  const abortController = useRef(null);
  const sendingRef = useRef(false);

  // Persist conversation history.
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(messages)
      );
    } catch (error) {
      console.error("Failed to save chat history:", error);
    }
  }, [messages]);

  // Cancel unfinished requests when component unmounts.
  useEffect(() => {
    return () => {
      abortController.current?.abort();
    };
  }, []);

  // Auto-scroll when messages update.
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth"
    });
  }, [messages]);

  const handleSend = async () => {
    const userMessage = input.trim();

    if (!userMessage || sendingRef.current) return;

    sendingRef.current = true;

    const controller = new AbortController();
    abortController.current = controller;

    // Use completed messages only.
    // Convert frontend bot messages to backend assistant messages.
    const chatHistory = messages
      .filter(msg => !msg.streaming && !msg.error)
      .map(msg => ({
        type: msg.type === "bot" ? "assistant" : "user",
        message: msg.message
      }));

    setInput("");

    // Add the user's message and an empty assistant placeholder.
    setMessages(prev => [
      ...prev,
      {
        type: "user",
        message: userMessage
      },
      {
        type: "bot",
        message: "",
        streaming: true
      }
    ]);

    setIsLoading(true);

    try {
      const response = await generateResponse(
        userMessage,
        chatHistory,
        chunk => {
          if (abortController.current !== controller) return;

          // Append each received chunk to the existing message.
          setMessages(prev => {
            const updated = [...prev];
            const last = updated[updated.length - 1];

            if (last?.type === "bot" && last.streaming) {
              updated[updated.length - 1] = {
                ...last,
                message: last.message + chunk
              };
            }

            return updated;
          });
        },
        controller.signal
      );

      if (abortController.current !== controller) return;

      // Finalize the streamed response.
      setMessages(prev => {
        const updated = [...prev];
        const last = updated[updated.length - 1];

        if (last?.type === "bot" && last.streaming) {
          updated[updated.length - 1] = {
            ...last,
            message: response,
            streaming: false
          };
        }

        return updated;
      });

    } catch (error) {
      if (error.name === "AbortError") return;

      if (abortController.current !== controller) return;

      console.error("Chat error:", error);

      setMessages(prev => {
        const updated = [...prev];
        const last = updated[updated.length - 1];

        if (last?.type === "bot" && last.streaming) {
          updated[updated.length - 1] = {
            ...last,
            message: last.message
              ? `${last.message}\n\nResponse interrupted: ${error.message}`
              : `Sorry, ${error.message}`,
            streaming: false,
            error: true
          };
        }

        return updated;
      });

    } finally {
      if (abortController.current === controller) {
        abortController.current = null;
        sendingRef.current = false;
        setIsLoading(false);
      }
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleClear = () => {
    // Stop any ongoing generation.
    abortController.current?.abort();
    abortController.current = null;

    sendingRef.current = false;
    setIsLoading(false);

    const initialMessage = {
      type: "bot",
      message: "Chat cleared! How can I help you?"
    };

    setMessages([initialMessage]);
  };

  return (
    <>
      {!isOpen && (
        <button
          className="chat-bot-toggle"
          onClick={() => setIsOpen(true)}
          aria-label="Open chat"
        >
          <IoChatbubbleEllipsesOutline size={28} />
        </button>
      )}

      {isOpen && (
        <div className="chat-bot-container">

          {/* Header */}
          <div className="chat-bot-header">
            <div className="chat-bot-header-content">
              <IoChatbubbleEllipsesOutline size={24} />
              <h3>Nimbus Assistant</h3>
            </div>

            <div className="chat-bot-header-actions">
              <button
                onClick={handleClear}
                className="chat-bot-clear-btn"
                aria-label="Clear chat"
              >
                Clear
              </button>

              <button
                onClick={() => setIsOpen(false)}
                className="chat-bot-close-btn"
                aria-label="Close chat"
              >
                <IoClose size={24} />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="chat-bot-messages">

            {messages.map((msg, index) => (
              <div
                key={index}
                className={`chat-message ${msg.type}`}
              >
                <div className="message-content">
                  {msg.message}

                  {msg.streaming && (
                    <span className="streaming-cursor">▍</span>
                  )}
                </div>
              </div>
            ))}

            {/* Typing indicator before first streamed chunk */}
            {isLoading &&
              messages[messages.length - 1]?.message === "" && (
                <div className="chat-message bot">
                  <div className="message-content typing-indicator">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                </div>
              )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="chat-bot-input-container">
            <input
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder="Type your message..."
              className="chat-bot-input"
              disabled={isLoading}
            />

            <button
              onClick={handleSend}
              className="chat-bot-send-btn"
              disabled={isLoading || !input.trim()}
              aria-label="Send message"
            >
              <IoSend size={20} />
            </button>
          </div>

        </div>
      )}
    </>
  );
};

export default ChatBot;
