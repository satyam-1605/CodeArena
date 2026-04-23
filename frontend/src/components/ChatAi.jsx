import { useState, useRef, useEffect } from "react";
import { useForm } from "react-hook-form";
import axiosClient from "../utils/axiosClient";
import { Send, Bot, User, Loader2 } from "lucide-react";

const DEFAULT_MESSAGE = { role: "model", parts: [{ text: "Hi! Ask me anything about this problem. I can help with hints, approaches, complexity analysis, and more." }] };

function ChatAi({ problem, messages, setMessages }) {
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, reset, formState: { errors } } = useForm();
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const onSubmit = async (data) => {
    if (loading) return;
    const userMessage = { role: "user", parts: [{ text: data.message }] };
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    reset();
    setLoading(true);

    try {
      const response = await axiosClient.post("/ai/chat", {
        messages: updatedMessages,
        title: problem.title,
        description: problem.description,
        testCases: problem.visibleTestCases,
        startCode: problem.startCode
      });
      setMessages(prev => [...prev, {
        role: "model",
        parts: [{ text: response.data.message || "No response from AI" }]
      }]);
    } catch {
      setMessages(prev => [...prev, {
        role: "model",
        parts: [{ text: "Failed to get response. Please try again." }]
      }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[70vh] min-h-[400px] font-inter">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((msg, i) => (
          <div key={i} className={`flex gap-2.5 ${msg.role === "user" ? "flex-row-reverse" : ""}`}>
            <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
              style={{ background: msg.role === "user" ? 'rgba(99,102,241,0.15)' : 'rgba(34,197,94,0.15)' }}>
              {msg.role === "user" ? <User size={14} className="text-[#6366f1]" /> : <Bot size={14} className="text-[#22c55e]" />}
            </div>
            <div className={`max-w-[80%] rounded-xl px-4 py-2.5 text-sm leading-relaxed ${
              msg.role === "user"
                ? "text-[#f0f0f5]"
                : "text-[#c8c8d0]"
            }`} style={{
              background: msg.role === "user" ? 'rgba(99,102,241,0.12)' : 'rgba(255,255,255,0.03)',
              border: `1px solid ${msg.role === "user" ? 'rgba(99,102,241,0.2)' : 'rgba(255,255,255,0.06)'}`
            }}>
              <pre className="whitespace-pre-wrap font-inter">{msg.parts?.[0]?.text}</pre>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex gap-2.5">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: 'rgba(34,197,94,0.15)' }}>
              <Bot size={14} className="text-[#22c55e]" />
            </div>
            <div className="px-4 py-2.5 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
              <Loader2 size={16} className="animate-spin text-[#8888a0]" />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit(onSubmit)} className="p-3" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
        <div className="flex items-center gap-2">
          <input
            placeholder="Ask about this problem..."
            className="flex-1 px-4 py-2.5 rounded-xl text-sm text-[#f0f0f5] placeholder:text-[#555566] outline-none transition-all focus:ring-2 focus:ring-[#6366f1]/40"
            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
            {...register("message", { required: true, minLength: 2 })}
          />
          <button type="submit" disabled={errors.message || loading}
            className="p-2.5 rounded-xl text-white transition-all hover:scale-105 disabled:opacity-40 disabled:hover:scale-100"
            style={{ background: 'linear-gradient(135deg, #3b82f6, #6366f1)' }}>
            <Send size={16} />
          </button>
        </div>
      </form>
    </div>
  );
}

export default ChatAi;
export { DEFAULT_MESSAGE };
