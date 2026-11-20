import React, { useState, useRef, useEffect } from "react";
import { IoChatbubbleEllipsesOutline, IoClose, IoSend } from "react-icons/io5";
import { generateResponse } from "../../services/geminiService";
import "./ChatBot.css";

const ChatBot = () => {
  const [isOpen, setIsOpen] = useState(false);
  
  // Load messages from localStorage on mount
  const [messages, setMessages] = useState(() => {
    try {
      const saved = localStorage.getItem('nimbusChat');
      return saved ? JSON.parse(saved) : [
        {
          type: "bot",
          message: "Hi! I'm your Nimbus Blogs assistant. How can I help you today?",
        },
      ];
    } catch {
      return [
        {
          type: "bot",
          message: "Hi! I'm your Nimbus Blogs assistant. How can I help you today?",
        },
      ];
    }
  });
  
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  // Save messages to localStorage whenever they change
  useEffect(() => {
    try {
      localStorage.setItem('nimbusChat', JSON.stringify(messages));
    } catch (error) {
      console.error('Failed to save chat history:', error);
    }
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput("");
    
    // Add user message
    setMessages((prev) => [...prev, { type: "user", message: userMessage }]);
    setIsLoading(true);

    try {
      // Get chat history (last 6 messages for context)
      const recentHistory = messages.slice(-6);
      
      const response = await generateResponse(userMessage, recentHistory);
      
      // Add bot response
      setMessages((prev) => [...prev, { type: "bot", message: response }]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          type: "bot",
          message: "Sorry, I encountered an error. Please try again.",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleClear = () => {
    const initialMessage = {
      type: "bot",
      message: "Chat cleared! How can I help you?",
    };
    setMessages([initialMessage]);
    localStorage.setItem('nimbusChat', JSON.stringify([initialMessage]));
  };

  return (
    <>
      {/* Floating Chat Button */}
      {!isOpen && (
        <button
          className="chat-bot-toggle"
          onClick={() => setIsOpen(true)}
          aria-label="Open chat"
        >
          <IoChatbubbleEllipsesOutline size={28} />
        </button>
      )}

      {/* Chat Window */}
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
              <div key={index} className={`chat-message ${msg.type}`}>
                <div className="message-content">{msg.message}</div>
              </div>
            ))}
            {isLoading && (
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
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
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
