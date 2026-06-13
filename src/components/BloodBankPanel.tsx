import React, { useState } from "react";
import { ShieldCheck, Heart, Plus, Minus, Search, Database, Clock } from "lucide-react";
import { BloodStock } from "../types";

interface BloodBankPanelProps {
  isEnglish: boolean;
  stocks: BloodStock[];
  onUpdateStock: (bankId: string, updatedGroupStocks: { [group: string]: number }) => void;
}

export default function BloodBankPanel({ isEnglish, stocks, onUpdateStock }: BloodBankPanelProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedBankId, setSelectedBankId] = useState<string>("bank-1");
  const [successMsg, setSuccessMsg] = useState("");

  const activeBank = stocks.find(b => b.bankId === selectedBankId) || stocks[0];

  const handleStockChange = (group: string, change: number) => {
    if (!activeBank) return;
    const currentQty = activeBank.stocks[group] || 0;
    const newQty = Math.max(0, currentQty + change);
    
    const updatedStocks = { ...activeBank.stocks, [group]: newQty };
    onUpdateStock(activeBank.bankId, updatedStocks);

    setSuccessMsg(isEnglish ? `Updated group ${group} stock successfully!` : `${group} গ্রুপের রক্ত সংখ্যা সফলভাবে আপডেট করা হয়েছে!`);
    setTimeout(() => setSuccessMsg(""), 2000);
  };

  const filteredBanks = stocks.filter(b => 
    b.bankName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    b.location.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="glass-panel rounded-[24px] p-6 shadow-2xl border border-white/10" id="blood-bank-panel">
      
      {/* Dynamic Inventory Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 border-b border-white/10 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Database className="w-6 h-6 text-red-400 animate-pulse" />
            <h2 className="text-xl font-black text-white tracking-tight">
              {isEnglish ? "Live Blood Stock Registry" : "লাইভ ব্লাড স্টক ট্র্যাকিং ও ব্যাংক তালিকা"}
            </h2>
          </div>
          <p className="text-slate-300 text-xs mt-1.5 leading-relaxed">
            {isEnglish ? "Real-time blood reserves across major blood banks in Bangladesh" : "সন্ধানী, রেড ক্রিসেন্ট ও কোয়ান্টাম ফাউন্ডেশন রক্ত ভান্ডারের মজুদ সক্ষমতা পর্যবেক্ষণ এবং পরিচালন"}
          </p>
        </div>

        {/* Minimalist Search box */}
        <div className="relative max-w-xs w-full" id="search-blood-bank">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            id="input-bank-search"
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={isEnglish ? "Search blood banks..." : "ব্লাড ব্যাংক সার্চ করুন..."}
            className="w-full bg-slate-950/60 border border-white/10 rounded-xl py-2.5 pl-9 pr-4 text-xs font-bold text-white focus:outline-none focus:ring-1 focus:ring-red-500 placeholder-slate-500"
          />
        </div>
      </div>

      {successMsg && (
        <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 p-2.5 rounded-xl text-xs mb-4 text-center font-extrabold animate-pulse">
          {successMsg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left list of Blood banks */}
        <div className="lg:col-span-1 space-y-2 max-h-[385px] overflow-y-auto pr-1 scrollbar-thin" id="banks-select-list">
          {filteredBanks.map((b) => (
            <button
              key={b.bankId}
              type="button"
              id={`bank-btn-${b.bankId}`}
              onClick={() => setSelectedBankId(b.bankId)}
              className={`w-full text-left p-3.5 rounded-xl border transition-all duration-300 ${
                selectedBankId === b.bankId
                  ? "bg-gradient-to-r from-red-500/15 to-transparent border-red-500/40 shadow-[0_0_15px_rgba(239,68,68,0.08)]"
                  : "bg-slate-900/40 border-white/5 hover:bg-slate-900/70"
              }`}
            >
              <h4 className="font-extrabold text-white text-xs">{b.bankName}</h4>
              <p className="text-slate-300 text-[10px] mt-1 line-clamp-1">{b.location}</p>
              
              <div className="flex gap-2 items-center text-[10px] text-slate-400 mt-2.5 font-bold">
                <Clock className="w-3.5 h-3.5 " />
                <span>
                  {isEnglish ? "Sync: " : "হালনাগাদ: "}
                  {new Date(b.lastUpdated).toLocaleTimeString(isEnglish ? "en-US" : "bn-BD", { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </button>
          ))}
          {filteredBanks.length === 0 && (
            <p className="text-center text-xs text-slate-400 py-12 font-bold">
              {isEnglish ? "No blood bank match found for query" : "কোনো ব্লাড ব্যাংক খুঁজে পাওয়া যায়নি"}
            </p>
          )}
        </div>

        {/* Right Active Stock Inventory Board */}
        {activeBank ? (
          <div className="lg:col-span-2 bg-slate-900/50 rounded-2xl p-5 border border-white/10 flex flex-col justify-between" id="active-bank-details">
            <div>
              <div className="flex justify-between items-start gap-4 border-b border-white/10 pb-3.5 mb-5">
                <div>
                  <h3 className="font-extrabold text-white text-sm">{activeBank.bankName}</h3>
                  <p className="text-slate-350 text-xs mt-1">{activeBank.location}</p>
                </div>
                <div className="text-right shrink-0">
                  <span className="inline-flex items-center gap-1.5 bg-emerald-500/10 text-emerald-300 text-[10px] font-black px-2.5 py-1 rounded-full border border-emerald-500/20">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
                    <span>{isEnglish ? "Active Stock" : "অনলাইন ট্র্যাকিং"}</span>
                  </span>
                </div>
              </div>

              {/* Grid representation of blood stock bags with add/subtract simulation levers */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4" id="stocks-visual-grid">
                {Object.keys(activeBank.stocks).map((group) => {
                  const qty = activeBank.stocks[group];
                  const criticalQtyThreshold = 5;
                  
                  return (
                    <div
                      key={group}
                      className={`relative bg-slate-950/60 rounded-xl p-3 border shadow-md flex flex-col justify-between overflow-hidden group transition-all duration-300 ${
                        qty <= criticalQtyThreshold ? "border-rose-500/30 bg-rose-950/10" : "border-white/10 hover:border-white/20"
                      }`}
                    >
                      {/* Critical warning bubble */}
                      {qty <= criticalQtyThreshold && (
                        <span className="absolute -right-1 top-0 px-2 py-0.5 rounded-bl-lg bg-red-630/80 text-white font-black text-[8px] tracking-widest leading-normal animate-pulse">
                          {isEnglish ? "LOW" : "ঘাটতি"}
                        </span>
                      )}

                      <div className="text-center pb-2">
                        <span className="text-2xl font-black tracking-tight text-white block">{group}</span>
                        <div className="flex items-center justify-center gap-1.5 mt-2">
                          <Heart className={`w-3.5 h-3.5 fill-red-500 text-red-500 ${qty > 0 ? "animate-pulse" : "opacity-30"}`} />
                          <span className="text-xs font-black text-slate-200">{qty} {isEnglish ? "Bags" : "ব্যাগ"}</span>
                        </div>
                      </div>

                      {/* Simulation Lever adjusts stock counts */}
                      <div className="flex border-t border-white/10 pt-2.5 justify-around items-center">
                        <button
                          type="button"
                          id={`btn-stock-sub-${group}`}
                          onClick={() => handleStockChange(group, -1)}
                          className="p-1 rounded-lg bg-slate-900 border border-white/5 hover:bg-slate-800 text-slate-300 cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">{isEnglish ? "Edit" : "সম্পাদনা"}</span>
                        <button
                          type="button"
                          id={`btn-stock-add-${group}`}
                          onClick={() => handleStockChange(group, 1)}
                          className="p-1 rounded-lg bg-slate-900 border border-white/5 hover:bg-slate-800 text-slate-300 cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <p className="text-[10px] text-slate-300 mt-6 leading-relaxed bg-amber-500/10 border border-amber-500/20 p-2.5 rounded-lg flex gap-1.5 font-bold">
              <span>⚠️</span>
              <span>
                {isEnglish 
                  ? "Note: Admin staff are authorized to perform stock audits twice daily. Any manual updates are logged." 
                  : "বিশেষ দ্রষ্টব্য: ব্লাড ব্যাংক স্টক সংখ্যা শুধুমাত্র রেজিস্টার্ড ল্যাব সহকারী বা দায়িত্বপ্রাপ্ত রক্তসেতু কর্মকর্তাদের দ্বারা পরিবর্তনযোগ্য। প্রতি পরিবর্তনের অডিট লগ সংরক্ষিত থাকে।"}
              </span>
            </p>
          </div>
        ) : (
          <div className="lg:col-span-2 flex items-center justify-center p-8 bg-slate-900/50 border border-white/10 rounded-xl" id="no-active-bank">
            <p className="text-slate-300 text-xs text-center font-bold">{isEnglish ? "Please select a blood bank to load inventories" : "ডিটেইলস দেখতে তালিকা থেকে ব্লাড ব্যাংক সিলেক্ট করুন"}</p>
          </div>
        )}

      </div>
    </div>
  );
}