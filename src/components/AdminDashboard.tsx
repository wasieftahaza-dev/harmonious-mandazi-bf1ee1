import React, { useState } from "react";
import { Users, ShieldCheck, Megaphone, Trash2 } from "lucide-react";
import { User, EmergencyRequest, BloodStock } from "../types";

interface AdminDashboardProps {
  isEnglish: boolean;
  users: User[];
  requests: EmergencyRequest[];
  stocks: BloodStock[];
  stats: {
    totalDonors: number;
    activeDonors: number;
    totalRequests: number;
    successfulDonations: number;
    livesSaved: number;
  };
  onVerifyUser: (userId: string) => void;
  onDeleteRequest: (requestId: string) => void;
  onUpdateUserAvailable: (userId: string, avail: boolean) => void;
}

export default function AdminDashboard({ isEnglish, users, requests, stats, onVerifyUser, onDeleteRequest, onUpdateUserAvailable }: AdminDashboardProps) {
  const [newsBroadcast, setNewsBroadcast] = useState("");
  const [broadcastFeedback, setBroadcastFeedback] = useState("");
  const [activeTab, setActiveTab] = useState<"users" | "requests" | "broadcast">("users");

  const executeBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsBroadcast.trim()) return;
    
    setBroadcastFeedback(isEnglish ? `Broadcast Alert Sent successfully to all users!` : `গুরুত্বপূর্ণ জরুরি বার্তা সফলভাবে বাংলাদেশের সর্বস্তরে প্রেরণ করা হয়েছে!`);
    setNewsBroadcast("");
    setTimeout(() => setBroadcastFeedback(""), 4000);
  };

  return (
    <div className="glass-panel rounded-[24px] p-6 shadow-2xl border border-white/10" id="admin-management-core">
      
      {/* Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 border-b border-white/10 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Users className="w-6 h-6 text-red-400 animate-pulse" />
            <h2 className="text-xl font-black text-white tracking-tight">
              {isEnglish ? "RoktoSetu Central Executive Panel" : "রক্তসেতু অ্যাডমিন ও কেন্দ্রীয় নিয়ন্ত্রণ প্যানেল"}
            </h2>
          </div>
          <p className="text-slate-300 text-xs mt-1 leading-relaxed">
            {isEnglish ? "Approve verified profiles, moderate requests feed, and broadcast dynamic alert SMS" : "অ্যাকাউন্ট মডারেশন, নিরাপত্তা ক্লিয়ারেন্স, ভেরিফিকেশন ব্যাজ অনুমোদন এবং দেশব্যাপী ব্রডকাস্ট সিস্টেম"}
          </p>
        </div>

        {/* View Segment switch */}
        <div className="flex bg-slate-950 p-1.5 rounded-xl border border-white/10 self-start text-xs font-black gap-1.5" id="admin-tab-selection">
          <button
            type="button"
            id="admin-tab-users"
            onClick={() => setActiveTab("users")}
            className={`py-1.5 px-3.5 rounded-lg transition-all cursor-pointer ${activeTab === 'users' ? 'bg-gradient-to-r from-red-500 to-rose-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-250'}`}
          >
            {isEnglish ? "Verify Accounts" : "ইউজার ভেরিফিকেশন"}
          </button>
          <button
            type="button"
            id="admin-tab-requests"
            onClick={() => setActiveTab("requests")}
            className={`py-1.5 px-3.5 rounded-lg transition-all cursor-pointer ${activeTab === 'requests' ? 'bg-gradient-to-r from-red-500 to-rose-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-250'}`}
          >
            {isEnglish ? "Moderate Requests" : "আবেদন মডারেশন"}
          </button>
          <button
            type="button"
            id="admin-tab-broadcast"
            onClick={() => setActiveTab("broadcast")}
            className={`py-1.5 px-3.5 rounded-lg transition-all cursor-pointer ${activeTab === 'broadcast' ? 'bg-gradient-to-r from-red-500 to-rose-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-250'}`}
          >
            {isEnglish ? "Broadcast Alert" : "জরুরি ব্রডকাস্ট করুন"}
          </button>
        </div>
      </div>

      {broadcastFeedback && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-300 p-3.5 rounded-xl text-xs mb-5 text-center font-black flex items-center justify-center gap-2 animate-bounce">
          <Megaphone className="w-4 h-4 text-red-400 animate-spin" />
          <span>{broadcastFeedback}</span>
        </div>
      )}

      {/* Main Grid display according to current admin tab */}
      {activeTab === "users" && (
        <div className="space-y-4" id="admin-user-verification-panel">
          <h3 className="font-extrabold text-white text-xs uppercase tracking-wider pl-1 border-b border-white/10 pb-2 flex justify-between items-center">
            <span>{isEnglish ? "Registered Members Verification Queue" : "রক্তদাতা ও কর্মকর্তাদের পরিচয় যাচাইকরণ অপেক্ষালয়"}</span>
            <span className="text-[10px] text-red-400 font-mono tracking-wider">TOTAL ACTIVE: {stats.activeDonors}</span>
          </h3>

          <div className="overflow-x-auto border border-white/10 rounded-xl bg-slate-950/60" id="admin-users-table">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-900 border-b border-white/10 text-slate-300 font-black uppercase tracking-widest text-[9px]">
                  <th className="p-3.5">{isEnglish ? "Name" : "নাম ও পদবী"}</th>
                  <th className="p-3.5">{isEnglish ? "Blood Group" : "রক্তের গ্রুপ"}</th>
                  <th className="p-3.5">{isEnglish ? "Location" : "অবস্থান / জেলা"}</th>
                  <th className="p-3.5">{isEnglish ? "Mobile Number" : "মোবাইল নম্বর"}</th>
                  <th className="p-3.5">{isEnglish ? "Document" : "পরিচয়পত্র (NID)"}</th>
                  <th className="p-3.5 text-center">{isEnglish ? "Action" : "ব্যবস্থাপনা"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10 text-slate-300">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-white/5 transition-all">
                    <td className="p-3.5">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-lg bg-red-500/10 text-red-400 border border-red-500/20 font-black flex items-center justify-center text-[10px]">
                          {u.name.substring(0, 1)}
                        </div>
                        <div>
                          <p className="font-extrabold text-white text-xs flex items-center gap-1">
                            <span>{u.name}</span>
                            {u.isVerified && <ShieldCheck className="w-3.5 h-3.5 text-blue-400 fill-blue-400/10" />}
                          </p>
                          <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">{u.role}</span>
                        </div>
                      </div>
                    </td>
                    <td className="p-3.5">
                      <span className="bg-rose-500/10 text-rose-300 font-black px-2.5 py-1 rounded-lg text-[10px] border border-rose-500/25">
                        {u.bloodGroup}
                      </span>
                    </td>
                    <td className="p-3.5 font-bold text-slate-200">
                      {u.district} - {u.upazila}
                    </td>
                    <td className="p-3.5 font-mono font-black text-slate-200">{u.phone}</td>
                    <td className="p-3.5 font-mono text-slate-400">{u.nid || "N/A"}</td>
                    <td className="p-3.5">
                      <div className="flex justify-center gap-1.5">
                        {!u.isVerified && (
                          <button
                            type="button"
                            id={`btn-verify-user-${u.id}`}
                            onClick={() => onVerifyUser(u.id)}
                            className="bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25 py-1 px-2.5 rounded-lg font-black text-[10px] border border-emerald-500/20 transition-all cursor-pointer"
                          >
                            {isEnglish ? "Verify Account" : "ভেরিফাই করুন"}
                          </button>
                        )}
                        <button
                          type="button"
                          id={`btn-toggle-avail-${u.id}`}
                          onClick={() => onUpdateUserAvailable(u.id, !u.isAvailable)}
                          className={`py-1 px-2.5 rounded-lg font-black text-[10px] border transition-all cursor-pointer ${
                            u.isAvailable
                              ? "bg-amber-500/15 text-amber-300 border-amber-500/20 hover:bg-amber-500/25"
                              : "bg-slate-900 text-slate-400 border-white/5 hover:bg-slate-800"
                          }`}
                        >
                          {u.isAvailable ? (isEnglish ? "Set Unavailable" : "অনিউপলব্ধ করুন") : (isEnglish ? "Set Available" : "উপলব্ধ করুন")}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === "requests" && (
        <div className="space-y-4" id="admin-emergency-requests-moderation">
          <h3 className="font-extrabold text-white text-xs uppercase tracking-wider pl-1 border-b border-white/10 pb-2">
            {isEnglish ? "Active Emergency Requests Moderation Filter" : "চলতি রক্তের অনুরোধসমূহের স্প্যাম মডারেশন বা বাতিল"}
          </h3>

          <div className="overflow-x-auto border border-white/10 rounded-xl bg-slate-950/60" id="admin-requests-table">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-900 border-b border-white/10 text-slate-300 font-bold uppercase tracking-widest text-[9px]">
                  <th className="p-3.5">{isEnglish ? "Patient Name" : "রোগীর নাম ও জোন"}</th>
                  <th className="p-3.5">{isEnglish ? "Blood Group" : "রক্তের গ্রুপ"}</th>
                  <th className="p-3.5">{isEnglish ? "Hospital" : "হাসপাতাল"}</th>
                  <th className="p-3.5">{isEnglish ? "Urgency" : "জরুরিতা"}</th>
                  <th className="p-3.5">{isEnglish ? "Collected / Needed" : "সংগৃহীত / মোট"}</th>
                  <th className="p-3.5 text-center">{isEnglish ? "Action" : "মডারেশন"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10 text-slate-300">
                {requests.map((r) => (
                  <tr key={r.id} className="hover:bg-white/5 transition-all">
                    <td className="p-3.5">
                      <p className="font-extrabold text-white text-xs">{r.patientName}</p>
                      <p className="text-[9px] text-slate-400 font-bold">{r.district} - {r.upazila}</p>
                    </td>
                    <td className="p-3.5">
                      <span className="bg-rose-500/10 text-rose-300 font-black px-2.5 py-1 rounded-lg text-[10px] border border-rose-500/25">
                        {r.bloodGroup}
                      </span>
                    </td>
                    <td className="p-3.5 font-bold text-slate-200 truncate max-w-[150px]">{r.hospitalName}</td>
                    <td className="p-3.5">
                      <span className={`px-1.5 py-0.5 rounded text-[8px] font-black uppercase ${
                        r.urgency === 'emergency' 
                          ? 'bg-rose-500/25 text-rose-300 border border-rose-500/30' 
                          : r.urgency === 'critical' 
                            ? 'bg-amber-500/25 text-amber-300 border border-amber-500/30' 
                            : 'bg-blue-500/25 text-blue-300 border border-blue-500/30'
                      }`}>
                        {r.urgency === 'emergency' ? (isEnglish ? "Ultra" : "অত্যন্ত জরুরি") : r.urgency === 'critical' ? (isEnglish ? "Critical" : "জরুরি") : (isEnglish ? "General" : "সাধারণ")}
                      </span>
                    </td>
                    <td className="p-3.5 font-black font-mono text-slate-200">
                      {r.collectedBags} / {r.requiredBags} {isEnglish ? "Bags" : "ব্যাগ"}
                    </td>
                    <td className="p-3.5 text-center">
                      <button
                        type="button"
                        id={`btn-delete-req-${r.id}`}
                        onClick={() => onDeleteRequest(r.id)}
                        className="bg-red-500/15 hover:bg-red-500/25 text-red-300 p-2 rounded-lg border border-red-500/25 transition-all font-black text-[10px] flex items-center gap-1 mx-auto cursor-pointer"
                        title="Moderate / Delete Spam request"
                      >
                        <Trash2 className="w-3.5 h-3.5 inline" />
                        <span>{isEnglish ? "Remove Spam" : "স্প্যাম মুছুন"}</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === "broadcast" && (
        <div className="max-w-xl mx-auto rounded-2xl p-6 bg-slate-900/60 border border-white/10" id="admin-broadcast-panel">
          <div className="flex items-center gap-2 mb-4 border-b border-white/10 pb-2">
            <Megaphone className="w-5 h-5 text-red-400 animate-bounce" />
            <h3 className="font-extrabold text-white text-xs uppercase tracking-wider">
              {isEnglish ? "Central News Broadcast Portal" : "সরাসরি নোটিফিকেশন ব্রডকাস্ট সিস্টেম"}
            </h3>
          </div>

          <p className="text-[11.5px] text-slate-300 mb-4 leading-relaxed">
            {isEnglish 
              ? "Submit an emergency announcement or critical blood group crisis warning below. This registers a push notice broadcast instantly to all user profiles in surrounding locations:"
              : "আপনার পাঠানো যেকোনো নোটিফিকেশন এলার্ট সমস্ত রক্তদাতা নেটওয়ার্কের জিপিএস রাডারে সরাসরি স্ক্রল নোটিফিকেশন ব্রডকাস্ট আকারে ছড়িয়ে পড়বে:"}
          </p>

          <form onSubmit={executeBroadcast} className="space-y-4">
            <textarea
              rows={4}
              required
              id="input-broadcast-text"
              value={newsBroadcast}
              onChange={(e) => setNewsBroadcast(e.target.value)}
              placeholder={isEnglish ? "e.g. O+ blood shortage in National Heart Hospital! Available donors please respond." : "যেমন: ঢাকা মেডিকেল কলেজ ব্লাড ব্যাংকে জরুরি বেড সংকট ও AB- রক্তের সংকট! নিকটস্থ রক্তদাতা ভাইয়েরা যোগাযোগ করুন।"}
              className="w-full bg-slate-950/80 border border-white/10 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-red-500 leading-relaxed font-bold"
            ></textarea>
            
            <button
              type="submit"
              id="btn-broadcast-submit"
              className="w-full bg-gradient-to-r from-red-500 to-rose-600 hover:opacity-90 text-white font-black py-2.5 rounded-xl text-xs transition-all shadow-lg cursor-pointer"
            >
              {isEnglish ? "Broadcast Alert SMS" : "ব্রডকাস্ট সিগন্যাল পাঠান"}
            </button>
          </form>
        </div>
      )}

    </div>
  );
}