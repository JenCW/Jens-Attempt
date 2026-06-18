"use client";

import { useState, useRef, useEffect } from "react";
import { MessageCircle, X, Send, Bot, User } from "lucide-react";

interface Message {
  role: "user" | "assistant";
  content: string;
}

const commonQuestions = [
  { question: "What is a 5/1 ARM?", answer: "A 5/1 ARM (Adjustable Rate Mortgage) has a fixed rate for the first 5 years, then adjusts annually. The initial rate is typically lower than a 30-year fixed, making it attractive for buyers who plan to move or refinance within 5 years." },
  { question: "How much down payment do I need?", answer: "Down payment requirements vary by loan type: Conventional loans can be as low as 3% for first-time buyers, FHA requires 3.5% minimum, VA loans offer zero down for eligible veterans, and jumbo loans typically require 10-20% down." },
  { question: "What credit score do I need?", answer: "Credit score requirements depend on the loan type. Conventional loans typically require 620+, FHA loans accept scores as low as 580 (or 500 with 10% down), and VA loans are more flexible. We also offer bank statement loans for self-employed borrowers." },
  { question: "How long does the process take?", answer: "The average time from application to closing is 21-30 days, though some loans can close in as few as 18 days. We work efficiently while ensuring accuracy and transparency throughout the process." },
  { question: "What documents do I need?", answer: "Typically you'll need: 2 months of pay stubs, 2 years of W-2s or tax returns, 2 months of bank statements, and your ID. Self-employed? We have bank statement programs that require less documentation." },
];

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "Hi! I'm here to help answer your mortgage questions. Ask me anything about loans, rates, or the process!",
    },
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const findAnswer = (question: string): string => {
    const lowerQuestion = question.toLowerCase();
    for (const qa of commonQuestions) {
      if (lowerQuestion.includes(qa.question.toLowerCase().replace("?", "").split(" ").slice(0, 3).join(" "))) {
        return qa.answer;
      }
    }
    
    // Keyword matching
    if (lowerQuestion.includes("arm") || lowerQuestion.includes("adjustable")) {
      return commonQuestions[0].answer;
    }
    if (lowerQuestion.includes("down payment") || lowerQuestion.includes("downpayment")) {
      return commonQuestions[1].answer;
    }
    if (lowerQuestion.includes("credit score") || lowerQuestion.includes("credit")) {
      return commonQuestions[2].answer;
    }
    if (lowerQuestion.includes("how long") || lowerQuestion.includes("process") || lowerQuestion.includes("timeline")) {
      return commonQuestions[3].answer;
    }
    if (lowerQuestion.includes("document") || lowerQuestion.includes("need") || lowerQuestion.includes("required")) {
      return commonQuestions[4].answer;
    }
    
    return "I can help with questions about mortgage types (FHA, VA, conventional, jumbo), down payments, credit scores, the loan process, and documents needed. For personalized rate quotes or specific scenarios, I'd recommend speaking with one of our loan experts. Would you like to schedule a call?";
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage: Message = { role: "user", content: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsTyping(true);

    // Simulate typing delay
    setTimeout(() => {
      const answer = findAnswer(input);
      const assistantMessage: Message = { role: "assistant", content: answer };
      setMessages((prev) => [...prev, assistantMessage]);
      setIsTyping(false);
    }, 1000);
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 w-16 h-16 bg-primary rounded-full shadow-2xl flex items-center justify-center text-white hover:bg-primary/90 transition-all hover:scale-110 z-50"
        aria-label="Open chat"
      >
        <MessageCircle className="w-7 h-7" />
        <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full animate-pulse" />
      </button>
    );
  }

  return (
    <div className="fixed bottom-6 right-6 w-96 h-[600px] bg-zinc-900 border border-primary/30 rounded-2xl shadow-2xl flex flex-col z-50">
      {/* Header */}
      <div className="bg-primary p-4 rounded-t-2xl flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
            <Bot className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="text-white font-bold">Enzo Mortgage Assistant</h3>
            <p className="text-white/80 text-xs">Ask me anything!</p>
          </div>
        </div>
        <button
          onClick={() => setIsOpen(false)}
          className="text-white hover:text-zinc-200 transition-colors"
          aria-label="Close chat"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message, i) => (
          <div
            key={i}
            className={`flex gap-3 ${message.role === "user" ? "justify-end" : "justify-start"}`}
          >
            {message.role === "assistant" && (
              <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center flex-shrink-0">
                <Bot className="w-5 h-5 text-primary" />
              </div>
            )}
            <div
              className={`max-w-[80%] rounded-lg p-3 ${
                message.role === "user"
                  ? "bg-primary text-white"
                  : "bg-zinc-800 text-zinc-200"
              }`}
            >
              <p className="text-sm leading-relaxed">{message.content}</p>
            </div>
            {message.role === "user" && (
              <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center flex-shrink-0">
                <User className="w-5 h-5 text-primary" />
              </div>
            )}
          </div>
        ))}
        {isTyping && (
          <div className="flex gap-3">
            <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center">
              <Bot className="w-5 h-5 text-primary" />
            </div>
            <div className="bg-zinc-800 rounded-lg p-3">
              <div className="flex gap-1">
                <div className="w-2 h-2 bg-zinc-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                <div className="w-2 h-2 bg-zinc-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                <div className="w-2 h-2 bg-zinc-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Questions */}
      <div className="px-4 py-2 border-t border-zinc-800">
        <p className="text-zinc-400 text-xs mb-2">Quick questions:</p>
        <div className="flex flex-wrap gap-2">
          {commonQuestions.slice(0, 3).map((qa, i) => (
            <button
              key={i}
              onClick={() => {
                setInput(qa.question);
                setTimeout(() => handleSend(new Event("submit") as any), 100);
              }}
              className="text-xs bg-zinc-800 text-zinc-300 px-3 py-1 rounded-full hover:bg-primary hover:text-white transition-colors"
            >
              {qa.question}
            </button>
          ))}
        </div>
      </div>

      {/* Input */}
      <form onSubmit={handleSend} className="p-4 border-t border-zinc-800">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a question..."
            className="flex-1 bg-zinc-800 border border-zinc-700 text-white px-4 py-2 rounded-lg focus:border-primary focus:outline-none text-sm"
          />
          <button
            type="submit"
            disabled={!input.trim()}
            className="bg-primary text-white p-2 rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
        <p className="text-zinc-500 text-xs mt-2 text-center">
          For personalized help, <a href="tel:+19495220606" className="text-primary hover:underline">call (949) 522-0606</a>
        </p>
      </form>
    </div>
  );
}
