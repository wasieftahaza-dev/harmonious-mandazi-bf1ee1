import React, { useState, useEffect, useRef } from "react";
import { Send, MapPin, Mic, Image, CheckCheck } from "lucide-react";
import { ChatMessage } from "../types";

interface LiveChatRoomProps {
  isEnglish: boolean;
  channelId: string; // e.g., req-1
  senderId: string;
  senderName: string;
  senderRole: string;
  messages: ChatMessage[];
  onSendMessage: (channelId: string, text: string, type?: 'text' | 'voice' | 'image' | 'location', mediaUrl?: string, latitude?: number, longitude?: number) => void;
}

export default function LiveChatRoom({ isEnglish, channelId, senderId, senderName, senderRole, messages, onSendMessage }: LiveChatRoomProps) {
  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    // Auto scroll down to bottom of conversations
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    onSendMessage(channelId, inputText, 'text');
    setInputText("");

    // Simulate smart donor typing replies shortly after
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      onSendMessage(
        channelId, 
        isEnglish 
          ? "I am on my way to the hospital, request you to keep the matching logs ready!" 
          : "আমি ইতিমধ্যে হাসপাতালের উদ্দেশ্যে রওনা হয়েছি! দয়া করে ডক্টর ও রিকুইজিশন ফর্ম রেডি রাখুন ভাইয়া।",
        'text',
        undefined,
        undefined,
        undefined
      );
    }, 4500);
  };

  // Option 1: Mimics sharing voice notes
  const triggerVoiceShare = () => {
    const textDesc = isEnglish ? "Voice Note (0:12s) 🎙️ Playback" : "ভয়েস মেসেজ (০:১২ সেকেন্ড) 🎙️ শুনুন";
    onSendMessage(channelId, textDesc, 'voice', "https://codesandbox.io/mock-voice.mp3");
  };

  // Option 2: Mimics sharing coordinates location
  const triggerLocationShare = () => {
    const label = isEnglish ? "Shared Proximity Location" : "আমার বর্তমান লাইভ লোকেশন শেয়ার করলাম";
    onSendMessage(channelId, label, 'location', undefined, 23.8103, 90.4125);
  };

  // Option 3: Mimics sharing picture
  const triggerImageShare = () => {
    const label = isEnglish ? "Sent an operation ticket receipt" : "প্রেসক্রিপশন ও ব্লাড রিকুইজিশন স্লিপ";
    onSendMessage(
      channelId, 
      label, 
      'image', 
      "https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=400&q=80"
    );
  };

  return (
    <div className="glass-panel rounded-[24px] shadow-2xl border border-white/10 flex flex-col h-[400px] overflow-hidden" id="live-chat-room">
      
      {/* Upper Chat bar status indicator block */}
      <div className="bg-slate-950/40 p-3.5 border-b border-white/10 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-red-500/10 text-red-400 border border-red-500/20 flex items-center justify-center font-black text-xs">
            {senderName.substring(0, 2).toUpperCase()}
          </div>
          <div>
            <h3 className="font-extrabold text-white text-xs">{senderName}</h3>
            <span className="text-[9px] bg-red-500/20 text-red-300 px-2 py-0.5 rounded-full font-black uppercase tracking-wider border border-red-500/25">{senderRole}</span>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-300 font-bold">
          <span className="h-2 w-2 rounded-full bg-emerald-500 inline-block animate-ping"></span>
          <span>{isEnglish ? "Chat Live" : "লাইভ চ্যাটরুম"}</span>
        </div>
      </div>

      {/* Messages stream roll */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-950/40 transition-all duration-300 scrollbar-thin"
        id="messages-wrapper"
      >
        {messages.map((m) => {
          const isOwnMsg = m.senderId === senderId;
          return (
            <div
              key={m.id}
              id={`chat-bubble-${m.id}`}
              className={`flex flex-col max-w-[80%] ${isOwnMsg ? "ml-auto items-end" : "mr-auto items-start"}`}
            >
              {/* Sender Tag */}
              <span className="text-[9px] text-slate-400 font-bold mb-0.5 px-0.5">
                {m.senderName} ({m.senderRole})
              </span>

              {/* Message Bubble box Content */}
              <div className={`p-3 rounded-2xl text-xs shadow-md border ${
                isOwnMsg 
                  ? "bg-red-500/25 border-red-500/40 text-red-100 rounded-tr-none" 
                  : "bg-slate-900 border-white/10 text-slate-200 rounded-tl-none"
              }`}>
                {m.type === 'text' && <p className="leading-relaxed whitespace-pre-wrap">{m.text}</p>}
                
                {m.type === 'voice' && (
                  <div className="flex items-center gap-2.5">
                    <Mic className="w-4 h-4 text-rose-400 shrink-0 animate-bounce" />
                    <div className="space-y-1">
                      <span className="font-extrabold block text-[11px]">{m.text}</span>
                      <div className="w-32 bg-slate-800/80 h-1.5 rounded-full overflow-hidden">
                        <div className="bg-red-500 w-2/3 h-full animate-pulse"></div>
                      </div>
                    </div>
                  </div>
                )}

                {m.type === 'location' && (
                  <div className="space-y-1.5">
                    <p className="font-extrabold">{m.text}</p>
                    <div className="bg-slate-950/80 p-2 rounded-xl text-slate-300 flex items-center gap-1.5 text-[10px] font-mono border border-white/5">
                      <MapPin className="w-3.5 h-3.5 text-red-400 fill-red-400/20" />
                      <span>GPS: 23.8103° N, 90.4125° E</span>
                    </div>
                  </div>
                )}

                {m.type === 'image' && (
                  <div className="space-y-2">
                    <p className="mb-1">{m.text}</p>
                    <img 
                      src={m.mediaUrl} 
                      alt="Uploaded payload" 
                      className="rounded-lg max-h-[140px] w-full object-cover border border-white/10"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                )}
              </div>

              {/* Read receipt time indicators */}
              <div className="flex items-center gap-1 mt-0.5 text-[9px] text-slate-400 font-bold px-0.5">
                <span>{new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                {isOwnMsg && <CheckCheck className="w-3 h-3 text-emerald-400" />}
              </div>
            </div>
          );
        })}

        {isTyping && (
          <div className="flex flex-col items-start max-w-[80%] opacity-85">
            <span className="text-[9px] text-slate-400 font-bold mb-0.5">{isEnglish ? "Opponent Donor..." : "রক্তদাতা মেলাচ্ছে..."}</span>
            <div className="bg-slate-900 border border-white/10 rounded-full px-4 py-2 flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0ms]"></span>
              <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:150ms]"></span>
              <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:300ms]"></span>
            </div>
          </div>
        )}
      </div>

      {/* Option Toolbar row: Voice note share, maps coordinate location, pictures receipt uploads */}
      <div className="bg-slate-950/60 px-3 py-2 border-t border-white/10 flex items-center gap-3">
        <button
          type="button"
          id="btn-voice-share"
          onClick={triggerVoiceShare}
          className="p-1 hover:bg-slate-905 rounded-lg text-slate-400 hover:text-red-400 transition-all cursor-pointer"
          title="Share simulated Voice Note"
        >
          <Mic className="w-4 h-4" />
        </button>
        <button
          type="button"
          id="btn-image-share"
          onClick={triggerImageShare}
          className="p-1 hover:bg-slate-950 rounded-lg text-slate-400 hover:text-blue-400 transition-all cursor-pointer"
          title="Share Prescription Image"
        >
          <Image className="w-4 h-4" />
        </button>
        <button
          type="button"
          id="btn-coords-share"
          onClick={triggerLocationShare}
          className="p-1 hover:bg-slate-950 rounded-lg text-slate-400 hover:text-emerald-400 transition-all cursor-pointer"
          title="Share GPS Local Location"
        >
          <MapPin className="w-4 h-4" />
        </button>
        <span className="text-[9px] ml-auto text-slate-400 font-black font-mono">CHANNEL: {channelId}</span>
      </div>

      {/* Primary chat submitting slot */}
      <form onSubmit={handleSubmit} className="p-2 border-t border-white/10 flex gap-2 bg-slate-950/20">
        <input
          type="text"
          value={inputText}
          id="input-chat-write"
          onChange={(e) => setInputText(e.target.value)}
          placeholder={isEnglish ? "Type your message..." : "বার্তা লিখুন..."}
          className="flex-1 bg-slate-950/60 border border-white/10 py-2.5 px-3.5 rounded-xl text-xs font-bold text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-red-500"
        />
        <button
          type="submit"
          id="btn-send-message"
          className="bg-gradient-to-r from-red-500 to-rose-600 hover:opacity-95 text-white p-2.5 rounded-xl transition-all shadow-md shrink-0 cursor-pointer"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}