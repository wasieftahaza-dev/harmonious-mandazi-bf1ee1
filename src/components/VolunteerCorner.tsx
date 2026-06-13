import React, { useState } from "react";
import { Users, Trophy, UserPlus, AlertCircle, Sparkles, CheckCircle2 } from "lucide-react";
import { VolunteerTeam } from "../types";

interface VolunteerCornerProps {
  isEnglish: boolean;
  teams: VolunteerTeam[];
  onCompleteTask: (teamId: string, points: number) => void;
  onCreateTeam: (name: string, district: string, leader: string) => void;
}

export default function VolunteerCorner({ isEnglish, teams, onCompleteTask, onCreateTeam }: VolunteerCornerProps) {
  const [showCreate, setShowCreate] = useState(false);
  const [teamName, setTeamName] = useState("");
  const [district, setDistrict] = useState("ঢাকা");
  const [leader, setLeader] = useState("");
  const [selectedTeamId, setSelectedTeamId] = useState<string>("team-1");
  const [taskFeedback, setTaskFeedback] = useState("");

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!teamName || !leader) return;
    onCreateTeam(teamName, district, leader);
    setTeamName("");
    setLeader("");
    setShowCreate(false);
  };

  const executeTask = (points: number, taskName: string) => {
    onCompleteTask(selectedTeamId, points);
    const successMsg = isEnglish 
      ? `Successfully submitted task: "${taskName}"! +${points} XP points added to team!` 
      : `সফলভাবে টাস্ক "${taskName}" জমা দেওয়া হয়েছে! টিমে +${points} এক্সপি পয়েন্ট যোগ হয়েছে!`;
    setTaskFeedback(successMsg);
    setTimeout(() => {
      setTaskFeedback("");
    }, 4500);
  };

  return (
    <div className="glass-panel rounded-[24px] p-6 shadow-2xl border border-white/10" id="volunteer-corner-panel">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 border-b border-white/10 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Trophy className="w-6 h-6 text-amber-400 animate-pulse" />
            <h2 className="text-xl font-black text-white tracking-tight">
              {isEnglish ? "Volunteer Response Network" : "স্বেচ্ছাসেবক কর্নার ও লিডারবোর্ড"}
            </h2>
          </div>
          <p className="text-slate-300 text-xs mt-1 leading-relaxed">
            {isEnglish ? "Rally together with teams across districts during emergencies" : "বাংলাদেশের যেকোনো স্থানে রক্তের জন্য দ্রুত সাড়া দিতে টিম গঠন ও টাস্ক পরিচালনা করুন"}
          </p>
        </div>

        <button
          type="button"
          id="btn-trigger-create-team"
          onClick={() => setShowCreate(!showCreate)}
          className="bg-red-500/10 hover:bg-red-500/20 text-red-300 py-2.5 px-4 rounded-xl text-xs font-black transition-all border border-red-500/20 flex items-center gap-2"
        >
          {showCreate 
            ? (isEnglish ? "View Leaderboard" : "লিডারবোর্ড দেখুন") 
            : (isEnglish ? "+ Register Volunteer Team" : "+ নতুন ভলান্টিয়ার টিম খুলুন")}
        </button>
      </div>

      {taskFeedback && (
        <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 p-3.5 rounded-xl text-xs mb-5 flex items-center gap-2 animate-pulse" id="task-completion-banner">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{taskFeedback}</span>
        </div>
      )}

      {showCreate ? (
        /* Create Volunteer Team Form container */
        <form onSubmit={handleCreateSubmit} className="bg-slate-900/60 p-5 rounded-2xl space-y-4 border border-white/10 max-w-md mx-auto" id="create-team-form">
          <h3 className="font-extrabold text-white text-sm border-b border-white/10 pb-2">{isEnglish ? "Create New Volunteer Regiment" : "নতুন স্বেচ্ছাসেবক স্কোয়াড রেজিস্ট্রেশন"}</h3>
          
          <div>
            <label className="block text-slate-300 text-xs font-black mb-1 p-0.5" htmlFor="input-v-team-name">
              {isEnglish ? "Team Name" : "টিমের নাম"}
            </label>
            <input
              type="text"
              id="input-v-team-name"
              required
              value={teamName}
              onChange={(e) => setTeamName(e.target.value)}
              placeholder="e.g. রক্তের সন্ধানে উত্তরা ফাইটার্স"
              className="w-full bg-slate-950/60 border border-white/10 rounded-xl p-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-red-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-300 text-xs font-black mb-1 p-0.5" htmlFor="input-v-leader">
                {isEnglish ? "Captain / Leader Name" : "টিম লিডারের নাম"}
              </label>
              <input
                type="text"
                id="input-v-leader"
                required
                value={leader}
                onChange={(e) => setLeader(e.target.value)}
                placeholder="নাম লিখুন"
                className="w-full bg-slate-950/60 border border-white/10 rounded-xl p-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-red-500"
              />
            </div>

            <div>
              <label className="block text-slate-300 text-xs font-black mb-1 p-0.5" htmlFor="select-v-district">
                {isEnglish ? "District" : "জেলা জোন"}
              </label>
              <select
                id="select-v-district"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full bg-slate-950 border border-white/10 rounded-xl p-2.5 text-xs text-slate-200 focus:outline-none"
              >
                <option value="ঢাকা" className="bg-slate-900 text-white">ঢাকা</option>
                <option value="চট্টগ্রাম" className="bg-slate-900 text-white">চট্টগ্রাম</option>
                <option value="সিলেট" className="bg-slate-900 text-white">সিলেট</option>
                <option value="রাজশাহী" className="bg-slate-900 text-white">রাজশাহী</option>
                <option value="খুলনা" className="bg-slate-900 text-white">খুলনা</option>
                <option value="কুড়িগ্রাম" className="bg-slate-900 text-white">কুড়িগ্রাম</option>
                <option value="রংপুর" className="bg-slate-900 text-white">রংপুর</option>
                <option value="নীলফামারী" className="bg-slate-900 text-white">নীলফামারী</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            id="btn-submit-team"
            className="w-full bg-gradient-to-r from-red-500 to-rose-600 hover:opacity-90 text-white font-black py-2.5 rounded-xl text-xs transition-all shadow-lg"
          >
            {isEnglish ? "Launch Team Engine" : "টিম অনুমোদন করুন"}
          </button>
        </form>
      ) : (
        /* Team Leaderboards and Active Task Submissions */
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          
          {/* Volunteer Leaderboards */}
          <div className="lg:col-span-3 space-y-4" id="team-ranks-leaderboard">
            <h3 className="font-extrabold text-white text-xs uppercase tracking-wider flex items-center justify-between border-b border-white/15 pb-2">
              <span>{isEnglish ? "National Leaderboard" : "রক্তসেতু জাতীয় দলগত র‍্যাংকিং"}</span>
              <span className="text-[9px] bg-red-500/20 text-red-300 font-mono tracking-widest px-2.5 py-0.5 rounded-full border border-red-500/30">LIVE</span>
            </h3>

            <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1">
              {teams.map((t, idx) => {
                const medalColors = [
                  "bg-gradient-to-r from-amber-400 to-amber-600 border-amber-300 text-white", 
                  "bg-gradient-to-r from-slate-300 to-slate-500 border-slate-200 text-white", 
                  "bg-gradient-to-r from-amber-600 to-amber-800 border-amber-700 text-white"
                ];
                return (
                  <div
                    key={t.id}
                    id={`team-item-${t.id}`}
                    onClick={() => setSelectedTeamId(t.id)}
                    className={`p-3.5 rounded-xl border transition-all duration-300 cursor-pointer flex items-center justify-between ${
                      selectedTeamId === t.id
                        ? "bg-gradient-to-r from-red-500/10 to-transparent border-red-500/45 shadow-[0_0_15px_rgba(239,68,68,0.1)]"
                        : "bg-slate-900/40 border-white/5 hover:bg-slate-900/60"
                    }`}
                  >
                    <div className="flex items-center gap-3 overflow-hidden">
                      {/* Medal icon custom rank badge */}
                      <span className={`w-8 h-8 rounded-full flex items-center justify-center font-black text-xs shrink-0 border ${
                        idx < 3 ? medalColors[idx] : "bg-slate-800/80 text-slate-300 border-white/10"
                      }`}>
                        {idx + 1}
                      </span>
                      
                      <div className="overflow-hidden">
                        <div className="flex items-center gap-1.5">
                          <h4 className="font-extrabold text-white text-xs truncate">{t.name}</h4>
                          <span className="bg-red-500/25 text-red-300 text-[8px] font-black px-1.5 py-0.5 rounded uppercase tracking-wider border border-red-500/30 shrink-0">
                            {t.district}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-300 mt-0.5">
                          {isEnglish ? "Leader: " : "টিম লিড: "} <span className="font-extrabold text-red-400">{t.leader}</span> • {t.membersCount} {isEnglish ? "Soldiers" : "সদস্য"}
                        </p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <p className="font-black text-xs text-rose-400 font-mono">{t.points} XP</p>
                      <p className="text-[9px] text-slate-400 mt-0.5 font-bold">
                        {t.completedTasks} {isEnglish ? "Tasks Served" : "টাস্ক সম্পন্ন"}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Active Task Operations Center */}
          <div className="lg:col-span-2 bg-slate-900/50 rounded-2xl p-5 border border-white/10 flex flex-col justify-between" id="completed-tasks-form">
            <div>
              <h3 className="font-extrabold text-white text-xs uppercase tracking-wider mb-2 flex items-center gap-1.5 border-b border-white/10 pb-2">
                <Sparkles className="w-4 h-4 text-rose-450" />
                <span>{isEnglish ? "Submit Response Event" : "জরুরি টাস্ক ও রেসপন্স রিকভারি"}</span>
              </h3>
              
              <p className="text-[11px] text-slate-300 mb-4 leading-relaxed">
                {isEnglish 
                  ? "Select your volunteer team on the left, then click or submit any emergency activity accomplished by your team members to increase XP ratings:"
                  : "বামে আপনার সক্রিয় ভলান্টিয়ার টিমটি ট্যাপ করুন। এরপর আপনার টিমের সম্পন্ন করা সেবা জমা দিয়ে টিম পয়েন্ট বৃদ্ধি করুন:"}
              </p>

              <div className="space-y-2.5">
                {/* Task 1 */}
                <button
                  type="button"
                  id="task-blood-donation"
                  onClick={() => executeTask(150, isEnglish ? "Hospital Emergency Blood Collection" : "হাসপাতালে জরুরি রক্ত পরিবহন ও দান")}
                  className="w-full text-left p-3 bg-slate-950/60 hover:bg-slate-900/80 rounded-xl border border-white/5 hover:border-red-500/20 transition-all text-xs flex justify-between items-center cursor-pointer"
                >
                  <div className="overflow-hidden pr-2">
                    <h4 className="font-extrabold text-white text-xs truncate">{isEnglish ? "Emergency Medical Transit" : "জরুরি হাসপাতালে রক্তদান কোঅর্ডিনেশন"}</h4>
                    <p className="text-[10px] text-slate-400 mt-0.5 truncate">{isEnglish ? "Assisted dynamic urgent request matching" : "জরুরি কল পেয়ে সরাসরি হাসপাতালে যাতায়াত"}</p>
                  </div>
                  <span className="bg-red-500/20 text-red-300 text-[10px] font-black px-2.5 py-1 rounded-lg font-mono shrink-0 border border-red-500/30">+150 XP</span>
                </button>

                {/* Task 2 */}
                <button
                  type="button"
                  id="task-camp-organized"
                  onClick={() => executeTask(350, isEnglish ? "Local District Blood Camp Setup" : "এলাকায় রক্তদান সচেতনতা ক্যাম্প ও সংগ্রহ")}
                  className="w-full text-left p-3 bg-slate-950/60 hover:bg-slate-900/80 rounded-xl border border-white/5 hover:border-amber-500/20 transition-all text-xs flex justify-between items-center cursor-pointer"
                >
                  <div className="overflow-hidden pr-2">
                    <h4 className="font-extrabold text-white text-xs truncate">{isEnglish ? "Sponsor Public Donation Camp" : "জনসাধারণের জন্য রক্তদান ক্যাম্পের আয়োজন"}</h4>
                    <p className="text-[10px] text-slate-400 mt-0.5 truncate">{isEnglish ? "Organized safe district-wide registration" : "১০+ ব্যাগ রক্ত সংগ্রহ ও নিরাপদ সেশন সম্পন্ন"}</p>
                  </div>
                  <span className="bg-amber-500/20 text-amber-300 text-[10px] font-black px-2.5 py-1 rounded-lg font-mono shrink-0 border border-amber-500/30">+350 XP</span>
                </button>

                {/* Task 3 */}
                <button
                  type="button"
                  id="task-campaign-post"
                  onClick={() => executeTask(80, isEnglish ? "Digital Blood Awareness Campaigning" : "ডিজিটাল রক্ত দান ক্যাম্পেইন ও প্রচারণা")}
                  className="w-full text-left p-3 bg-slate-950/60 hover:bg-slate-900/80 rounded-xl border border-white/5 hover:border-blue-500/20 transition-all text-xs flex justify-between items-center cursor-pointer"
                >
                  <div className="overflow-hidden pr-2">
                    <h4 className="font-extrabold text-white text-xs truncate">{isEnglish ? "Digital Health Campaign" : "সচেতনতামূলক সেমিনার ও অনলাইন প্রচারণা"}</h4>
                    <p className="text-[10px] text-slate-400 mt-0.5 truncate">{isEnglish ? "Advocated blood group testing events" : "শতকরা ডোনার সংখ্যা বৃদ্ধির ক্যাম্পেইন চালনা"}</p>
                  </div>
                  <span className="bg-blue-500/20 text-blue-300 text-[10px] font-black px-2.5 py-1 rounded-lg font-mono shrink-0 border border-blue-500/30">+80 XP</span>
                </button>
              </div>
            </div>

            <div className="flex gap-2 items-start bg-red-500/10 p-2.5 rounded-lg border border-red-500/20 text-[10px] text-slate-300 mt-4 leading-relaxed">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <p>
                {isEnglish 
                  ? "Every submission undergoes verified geolocation checking by central moderators to prevent spam entries." 
                  : "টিমের দ্বারা অর্জিত সমস্ত পয়েন্ট ও সেবা কেন্দ্রীয় অ্যাডমিন প্যানেল দিয়ে জিপিএস মারফত ট্র্যাকিং ও ভেরিফিকেশন করা হবে।"}
              </p>
            </div>
          </div>

        </div>
      )}
    </div>
  );
}