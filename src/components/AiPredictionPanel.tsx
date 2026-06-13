import React, { useState, useEffect } from "react";
import { Sparkles, Brain, AlertCircle, TrendingUp, RefreshCw } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

interface AiPredictionPanelProps {
  isEnglish: boolean;
}

interface ForecastResponse {
  success: boolean;
  forecastText: string;
  crisisLevel: string;
  recommendedAction: string;
  chartData: Array<{
    name: string;
    চাহিদা: number;
    সরবরাহ: number;
    সংকট: number;
  }>;
}

export default function AiPredictionPanel({ isEnglish }: AiPredictionPanelProps) {
  const [district, setDistrict] = useState("ঢাকা");
  const [bloodGroup, setBloodGroup] = useState("O+");
  const [loading, setLoading] = useState(false);
  const [forecast, setForecast] = useState<ForecastResponse | null>(null);

  const fetchForecast = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/ai/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ district, bloodGroup })
      });
      const data = await response.json();
      setForecast(data);
    } catch (err) {
      console.error("Failed to load AI prediction details", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchForecast();
  }, [district, bloodGroup]);

  return (
    <div className="glass-panel rounded-[24px] p-6 shadow-2xl border border-white/15" id="ai-prediction-panel">
      
      {/* Header section with Brain AI glow */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 border-b border-white/10 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-2.5 bg-purple-500/10 rounded-xl text-purple-400 border border-purple-500/20 shadow-[0_0_15px_rgba(168,85,247,0.15)]">
              <Brain className="w-6 h-6 text-purple-400 animate-pulse" />
            </div>
            <h2 className="text-xl font-black text-white tracking-tight">
              {isEnglish ? "AI Emergency Prediction Engine" : "কৃত্রিম বুদ্ধিমত্তা (AI) রক্ত সংকট ও জরুরি পূর্বাভাস"}
            </h2>
          </div>
          <p className="text-slate-350 text-xs mt-1.5 leading-relaxed">
            {isEnglish 
              ? "Predicts blood shortage risk index using advanced Gemini weather and health models" 
              : "ঋতুভিত্তিক রোগ (যেমন ডেঙ্গু) ও আবহাওয়া ডাটা বিশ্লেষণ করে রক্ত সরবরাহ ও সংকটের অগ্রিম পূর্বাভাস"}
          </p>
        </div>

        {/* Input variables select selectors */}
        <div className="flex gap-2.5 text-xs text-white" id="prediction-filters">
          <select
            value={district}
            id="predict-district-select"
            onChange={(e) => setDistrict(e.target.value)}
            className="bg-slate-900 border border-white/10 rounded-xl px-3 py-2 font-bold text-slate-200 focus:ring-1 focus:ring-purple-500 outline-none cursor-pointer"
          >
            <option value="ঢাকা" className="bg-slate-950 text-white">ঢাকা (Dhaka)</option>
            <option value="চট্টগ্রাম" className="bg-slate-950 text-white">চট্টগ্রাম (Chittagong)</option>
            <option value="সিলেট" className="bg-slate-950 text-white">সিলেট (Sylhet)</option>
            <option value="রাজশাহী" className="bg-slate-950 text-white">রাজশাহী (Rajshahi)</option>
            <option value="বরিশাল" className="bg-slate-950 text-white">বরিশাল (Barisal)</option>
            <option value="কুড়িগ্রাম" className="bg-slate-950 text-white">কুড়িগ্রাম (Kurigram)</option>
            <option value="রংপুর" className="bg-slate-950 text-white">রংপুর (Rangpur)</option>
            <option value="নীলফামারী" className="bg-slate-950 text-white">নীলফামারী (Nilphamari)</option>
          </select>

          <select
            value={bloodGroup}
            id="predict-group-select"
            onChange={(e) => setBloodGroup(e.target.value)}
            className="bg-slate-900 border border-white/10 rounded-xl px-3 py-2 font-black text-rose-400 focus:ring-1 focus:ring-purple-500 outline-none cursor-pointer"
          >
            {["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"].map(g => (
              <option key={g} value={g} className="bg-slate-950 text-rose-400 font-bold">{g}</option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="py-16 text-center flex flex-col items-center justify-center gap-3" id="ai-loading-screen">
          <RefreshCw className="w-10 h-10 text-purple-400 animate-spin" />
          <p className="text-xs text-slate-300 animate-pulse mt-2">
            {isEnglish ? "Analyzing seasonal health reports in Bangladesh..." : "বাংলাদেশ স্বাস্থ্য অধিদপ্তরের তথ্য এবং আবহাওয়া ডাটা বিশ্লেষণ করছে..."}
          </p>
          <span className="text-[10px] text-purple-400 font-black tracking-widest font-mono uppercase bg-purple-500/10 px-2 py-0.5 rounded border border-purple-500/20">RoktoSetu Gemini-3.5-Engine Online</span>
        </div>
      ) : forecast ? (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8" id="ai-forecast-content">
          
          {/* Detailed Forecast analysis report Card */}
          <div className="lg:col-span-2 flex flex-col justify-between space-y-4" id="ai-report-sidebar">
            <div className="bg-purple-950/20 p-5 border border-purple-500/25 rounded-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/5 rounded-full blur-2xl"></div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-purple-500/20 text-purple-300 text-[9px] font-black uppercase tracking-wider border border-purple-400/20">
                <Sparkles className="w-3 h-3 text-purple-400" />
                <span>{isEnglish ? "Gemini Recommendation" : "জেমিনি এআই প্রেডিকশন"}</span>
              </span>
              
              <h3 className="font-extrabold text-sm text-purple-100 mt-3.5">
                {isEnglish ? "Shortage Risk Assessment" : "চলতি মেয়াদের আবহাওয়া ও চাহিদা প্রজেকশন"}
              </h3>
              
              <p className="text-slate-300 text-xs mt-2.5 leading-relaxed">
                {forecast.forecastText}
              </p>
            </div>

            {/* Risk Index representation gauge */}
            <div className="grid grid-cols-2 gap-3" id="ai-index-indicators">
              <div className="p-3 bg-rose-950/20 border border-rose-500/25 rounded-xl">
                <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">{isEnglish ? "Crisis Status" : "সংকট লেভেল"}</p>
                <h4 className="text-xs font-black text-rose-400 mt-1 flex items-center gap-1">
                  <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 animate-bounce" />
                  <span>{forecast.crisisLevel}</span>
                </h4>
              </div>

              <div className="p-3 bg-emerald-950/20 border border-emerald-500/25 rounded-xl">
                <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">{isEnglish ? "Source Mode" : "প্রসেস মোড"}</p>
                <h4 className="text-[11px] font-bold text-emerald-400 mt-1 flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{district} জোন এনালাইসিস</span>
                </h4>
              </div>
            </div>

            {/* Recommended action protocols */}
            <div className="p-4 bg-slate-900/80 border border-white/10 rounded-xl text-xs text-slate-300 shadow-inner">
              <p className="font-black text-rose-400 mb-1.5">{isEnglish ? "Recommended Public Action:" : "সুপারিশকৃত করণীয় পদক্ষেপ:"}</p>
              <p className="text-[11px] leading-relaxed opacity-90">{forecast.recommendedAction}</p>
            </div>
          </div>

          {/* Visualizing 6-Month charts using Recharts library */}
          <div className="lg:col-span-3 min-h-[300px] flex flex-col" id="ai-charts-container">
            <h3 className="font-extrabold text-white text-xs uppercase tracking-wider mb-3 pl-1 flex items-center justify-between">
              <span>{isEnglish ? "6-Month Demand vs Supply Projections" : "৬ মাসের চাহিদা, সরবরাহ ও সম্ভাব্য সংকটের তুলনামূলক চার্ট"}</span>
              <span className="text-[9px] text-purple-400 font-mono tracking-wider">রক্তসেতু ডাটা গ্রিড</span>
            </h3>

            <div className="flex-1 w-full bg-slate-950/80 rounded-2xl p-4 border border-white/10 min-h-[260px] shadow-2xl">
              <ResponsiveContainer width="100%" height={260}>
                <BarChart
                  data={forecast.chartData}
                  margin={{ top: 15, right: 10, left: -20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" opacity={0.15} stroke="#fff" />
                  <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#cbd5e1' }} />
                  <YAxis tick={{ fontSize: 10, fill: '#cbd5e1' }} />
                  <Tooltip wrapperStyle={{ fontSize: '11px', borderRadius: '12px' }} contentStyle={{ backgroundColor: '#1e293b', borderColor: '#475569', color: '#fff' }} />
                  <Legend wrapperStyle={{ fontSize: '10px', paddingTop: '10px' }} />
                  <Bar dataKey="চাহিদা" name="চাহিদা (Demand)" fill="#f43f5e" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="সরবরাহ" name="সরবরাহ (Supply)" fill="#10b981" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="সংকট" name="সংকট সূচক (Crisis)" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

        </div>
      ) : (
        <div className="text-center py-12 text-xs text-slate-400">
          {isEnglish ? "Provide input criteria to calculate predictive blood stocks" : "পূর্বাভাস লোড করতে পুনরায় চেষ্টা করুন।"}
        </div>
      )}
    </div>
  );
}