"use client";

import { useState, useRef, useEffect } from "react";
import { Send, Bot, User, Loader2, Paperclip } from "lucide-react";

interface Message {
  role: "user" | "assistant";
  content: string;
  sources?: string[];
}

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "Bonjour ! Je suis votre assistant IA. Posez-moi vos questions et je vous répondrai en m'appuyant sur les documents fournis.",
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = { role: "user", content: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const response = await fetch("http://localhost:8000/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: input }),
      });

      const data = await response.json();

      const assistantMessage: Message = {
        role: "assistant",
        content: data.answer,
        sources: data.sources,
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      console.error("Erreur:", error);
      setMessages((prev) => [
        ...prev,
        { 
          role: "assistant", 
          content: "Désolé, une erreur est survenue lors de la connexion au serveur. Veuillez réessayer." 
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-white/90 backdrop-blur-sm border-b border-gray-200 shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg">
                <Bot className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-800">RAG Assistant</h1>
                <p className="text-sm text-gray-600">Questionnez vos documents en toute simplicité</p>
              </div>
            </div>
            <div className="text-sm text-gray-500">
              {messages.length} message{messages.length > 1 ? 's' : ''}
            </div>
          </div>
        </div>
      </header>

      {/* Chat container */}
      <main className="flex-1 overflow-hidden max-w-4xl mx-auto w-full px-4 py-6">
        <div className="h-full flex flex-col">
          {/* Messages area */}
          <div className="flex-1 overflow-y-auto space-y-6 pb-4">
            {messages.map((msg, index) => (
              <div
                key={index}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"} animate-fade-in`}
              >
                <div
                  className={`flex max-w-[85%] ${msg.role === "user" ? "flex-row-reverse" : "flex-row"} items-start space-x-3`}
                >
                  {/* Avatar */}
                  <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                    msg.role === "user" 
                      ? "bg-gradient-to-r from-blue-500 to-blue-600" 
                      : "bg-gradient-to-r from-gray-700 to-gray-800"
                  }`}>
                    {msg.role === "user" ? (
                      <User className="h-4 w-4 text-white" />
                    ) : (
                      <Bot className="h-4 w-4 text-white" />
                    )}
                  </div>

                  {/* Message bubble */}
                  <div className={`rounded-2xl px-4 py-3 ${
                    msg.role === "user"
                      ? "bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-tr-none"
                      : "bg-white text-gray-800 border border-gray-200 rounded-tl-none shadow-sm"
                  }`}>
                    <div className="prose prose-sm max-w-none">
                      <p className="whitespace-pre-wrap">{msg.content}</p>
                    </div>
                    
                    {/* Sources */}
                    {msg.sources && msg.sources.length > 0 && (
                      <div className={`mt-3 pt-3 border-t ${
                        msg.role === "user" ? "border-blue-400/50" : "border-gray-200"
                      }`}>
                        <div className="flex items-center text-xs font-medium">
                          <Paperclip className="h-3 w-3 mr-1" />
                          <span className={msg.role === "user" ? "text-blue-100" : "text-gray-500"}>
                            Sources utilisées :
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {msg.sources.map((source, idx) => (
                            <span
                              key={idx}
                              className={`px-2 py-1 rounded-full text-xs ${
                                msg.role === "user"
                                  ? "bg-blue-400/30 text-blue-100"
                                  : "bg-gray-100 text-gray-600"
                              }`}
                            >
                              {source}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
            
            {/* Loading indicator */}
            {isLoading && (
              <div className="flex justify-start animate-fade-in">
                <div className="flex items-start space-x-3 max-w-[85%]">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center bg-gradient-to-r from-gray-700 to-gray-800">
                    <Bot className="h-4 w-4 text-white" />
                  </div>
                  <div className="bg-white border border-gray-200 rounded-2xl rounded-tl-none px-4 py-3 shadow-sm">
                    <div className="flex items-center space-x-2">
                      <Loader2 className="h-4 w-4 text-gray-400 animate-spin" />
                      <span className="text-sm text-gray-500">Réflexion en cours...</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input area */}
          <div className="sticky bottom-0 bg-gradient-to-t from-white via-white to-transparent pt-6 pb-4">
            <div className="relative">
              <div className="flex items-center bg-white border border-gray-300 rounded-2xl shadow-lg hover:shadow-xl transition-shadow duration-200 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-200">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSend()}
                  placeholder="Posez votre question ici..."
                  className="flex-1 px-5 py-4 bg-transparent outline-none text-gray-800 placeholder-gray-400"
                  disabled={isLoading}
                />
                <button
                  onClick={handleSend}
                  disabled={isLoading || !input.trim()}
                  className="m-2 p-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl hover:from-blue-600 hover:to-blue-700 disabled:from-gray-300 disabled:to-gray-400 disabled:cursor-not-allowed transition-all duration-200 shadow-md hover:shadow-lg active:scale-95"
                >
                  {isLoading ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    <Send className="h-5 w-5" />
                  )}
                </button>
              </div>
              <div className="mt-2 flex justify-between text-xs text-gray-500 px-1">
                <span>Appuyez sur Entrée pour envoyer</span>
                <span>{input.length}/2000 caractères</span>
              </div>
            </div>
            <p className="text-center text-xs text-gray-500 mt-4">
              L'assistant utilise la technologie RAG pour fournir des réponses précises basées sur vos documents.
            </p>
          </div>
        </div>
      </main>

      {/* Custom styles */}
      <style jsx global>{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fade-in {
          animation: fade-in 0.3s ease-out;
        }
        ::-webkit-scrollbar {
          width: 8px;
        }
        ::-webkit-scrollbar-track {
          background: #f1f1f1;
          border-radius: 4px;
        }
        ::-webkit-scrollbar-thumb {
          background: #888;
          border-radius: 4px;
        }
        ::-webkit-scrollbar-thumb:hover {
          background: #555;
        }
      `}</style>
    </div>
  );
}