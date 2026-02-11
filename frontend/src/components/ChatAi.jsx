
import { useState, useRef, useEffect } from "react";
import { useForm } from "react-hook-form";
import axiosClient from "../utils/axiosClient";
import { Send } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

function ChatAi({ problem }) {
  const [messages, setMessages] = useState([
    { role: "model", parts: [{ text: "Hi! Ask me anything about this problem." }] }
  ]);

  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, reset, formState: { errors } } = useForm();
  const messagesEndRef = useRef(null);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const onSubmit = async (data) => {
    if (loading) return;

    const userMessage = {
      role: "user",
      parts: [{ text: data.message }]
    };

    // ✅ Build updated messages FIRST (CRITICAL FIX)
    const updatedMessages = [...messages, userMessage];

    // Update UI immediately
    setMessages(updatedMessages);
    reset();
    setLoading(true);

    try {
      const response = await axiosClient.post("/ai/chat", {
        messages: updatedMessages, // ✅ SEND UPDATED STATE
        title: problem.title,
        description: problem.description,
        testCases: problem.visibleTestCases,
        startCode: problem.startCode
      });

      setMessages(prev => [
        ...prev,
        {
          role: "model",
          parts: [{ text: response.data.message || "No response from AI" }]
        }
      ]);
    } catch (error) {
      console.error("AI Chat Error:", error);
      setMessages(prev => [
        ...prev,
        {
          role: "model",
          parts: [{ text: "❌ Error from AI Chatbot" }]
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen max-h-[80vh] min-h-125">
      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg, index) => (
          <div
            key={index}
            className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div className={`max-w-[80%] rounded-lg p-3 ${
              msg.role === "user" 
                ? "bg-primary text-primary-foreground" 
                : "bg-muted"
            }`}>
              {msg.parts?.[0]?.text}
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="sticky bottom-0 p-4 bg-card border-t"
      >
        <div className="flex items-center gap-2">
          <Input
            placeholder="Ask me anything..."
            className="flex-1"
            {...register("message", { required: true, minLength: 2 })}
          />
          <Button
            type="submit"
            disabled={errors.message || loading}
          >
            <Send size={18} />
          </Button>
        </div>
      </form>
    </div>
  );
}

export default ChatAi;
