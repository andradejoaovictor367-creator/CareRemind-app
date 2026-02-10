
import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage } from '../types';
import { chatWithAgent } from '../services/geminiService';

interface ChatInterfaceProps {
  onRoutineParsed: (data: any) => void;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ onRoutineParsed }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'model',
      text: "Hello! I am your CareRemind Health Agent. I am here to help you coordinate medication reminders for your parent.\n\nPlease describe their medication routine. It helps if you include what time each medicine is taken and how long the routine should run. For example:\n\nMy mother Maria takes Metformin after lunch every day, and Losartan at 8am and 8pm.",
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Smooth scroll to bottom with visibility check
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  }, [messages, isLoading]);

  // Auto-expand textarea without scrollbar
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [inputValue]);

  const cleanMessage = (text: string) => {
    return text
      .replace(/```json[\s\S]*?```/g, '')
      .replace(/```[\s\S]*?```/g, '')
      .replace(/\{[\s\S]*\}/g, '')
      .trim();
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputValue.trim() || isLoading) return;

    const textToSend = inputValue;
    const userMsg: ChatMessage = { role: 'user', text: textToSend, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsLoading(true);

    try {
      const history = messages.map(m => ({
        role: m.role,
        parts: [{ text: m.text }]
      }));
      history.push({ role: 'user', parts: [{ text: textToSend }] });

      const aiResponse = await chatWithAgent(history);
      const aiMsg: ChatMessage = { 
        role: 'model', 
        text: aiResponse || "Could you provide a few more details about the medication schedule?", 
        timestamp: new Date() 
      };
      setMessages(prev => [...prev, aiMsg]);

      const jsonMatch = aiResponse?.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        try {
          const parsed = JSON.parse(jsonMatch[0]);
          if (parsed.medications) {
             onRoutineParsed(parsed);
          }
        } catch (err) {}
      }
    } catch (error) {
      setMessages(prev => [...prev, { 
        role: 'model', 
        text: "I experienced a brief connection issue. Please try sending that last message again.", 
        timestamp: new Date() 
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="flex flex-col h-[650px] bg-white overflow-hidden">
      {/* Scrollable Message List with Custom Styled Scrollbar */}
      <div 
        ref={scrollRef} 
        className="flex-1 overflow-y-auto p-8 space-y-6 bg-white scroll-smooth transition-all"
        style={{
          scrollbarWidth: 'thin',
          scrollbarColor: '#cbd5e1 transparent'
        }}
      >
        <style>
          {`
            div::-webkit-scrollbar {
              width: 6px;
            }
            div::-webkit-scrollbar-track {
              background: transparent;
            }
            div::-webkit-scrollbar-thumb {
              background-color: #cbd5e1;
              border-radius: 20px;
              border: 3px solid transparent;
            }
          `}
        </style>
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] rounded-2xl px-6 py-4 ${
              msg.role === 'user' 
                ? 'bg-slate-900 text-white rounded-tr-none' 
                : 'bg-[#f1f5f9] text-slate-700 rounded-tl-none'
            }`}>
              <p className="text-sm whitespace-pre-wrap leading-relaxed">
                {cleanMessage(msg.text)}
              </p>
              <span className={`text-[10px] mt-2 block font-bold ${msg.role === 'user' ? 'text-slate-400' : 'text-slate-400'}`}>
                {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-[#f1f5f9] rounded-2xl rounded-tl-none px-6 py-4">
              <div className="flex space-x-1">
                <div className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce"></div>
                <div className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce delay-100"></div>
                <div className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce delay-200"></div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Input area with improved contrast and visual weight */}
      <div className="p-6 bg-white border-t border-slate-100">
        <form onSubmit={handleSubmit} className="relative flex items-center">
          <textarea
            ref={textareaRef}
            rows={1}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type your medication routine here..."
            className="w-full pl-6 pr-14 py-4 bg-slate-100 border border-slate-400 focus:border-green-600 focus:bg-white focus:ring-4 focus:ring-green-600/5 rounded-2xl transition-all text-sm outline-none text-slate-900 placeholder:text-slate-500 resize-none overflow-hidden max-h-40 leading-relaxed shadow-sm"
          />
          <button
            type="submit"
            disabled={!inputValue.trim() || isLoading}
            className="absolute right-3 w-10 h-10 bg-green-600 text-white rounded-xl hover:bg-green-700 disabled:opacity-20 transition-all flex items-center justify-center shadow-md active:scale-90"
          >
            <i className="fas fa-arrow-up text-xs"></i>
          </button>
        </form>
        <div className="mt-4 flex items-center justify-center space-x-2 text-slate-400">
           <i className="fas fa-shield-alt text-[10px]"></i>
           <p className="text-[10px] font-bold uppercase tracking-widest">Secure Care Coordination</p>
        </div>
      </div>
    </div>
  );
};

export default ChatInterface;
