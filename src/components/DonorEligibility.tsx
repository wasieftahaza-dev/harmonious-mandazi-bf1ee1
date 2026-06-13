import React, { useState } from "react";
import { Activity, ShieldCheck, HeartPulse, Check, X, Info } from "lucide-react";
import { BLOOD_GROUPS } from "../constants";

interface DonorEligibilityProps {
  isEnglish: boolean;
}

export default function DonorEligibility({ isEnglish }: DonorEligibilityProps) {
  const [gender, setGender] = useState<"male" | "female">("male");
  const [lastDate, setLastDate] = useState<string>("");
  const [weight, setWeight] = useState<number>(65);
  const [selectedGroup, setSelectedGroup] = useState<string>("B+");

  // Compatibility mapping: who can GIVE to whom (donates to)
  const canGiveTo: { [group: string]: string[] } = {
    "O-": ["O+", "O-", "A+", "A-", "B+", "B-", "AB+", "AB-"],
    "O+": ["O+", "A+", "B+", "AB+"],
    "A-": ["A+", "A-", "AB+", "AB-"],
    "A+": ["A+", "AB+"],
    "B-": ["B+", "B-", "AB+", "AB-"],
    "B+": ["B+", "AB+"],
    "AB-": ["AB+", "AB-"],
    "AB+": ["AB+"]
  };

  // Who can RECEIVE from whom (receives from)
  const canReceiveFrom: { [group: string]: string[] } = {
    "O-": ["O-"],
    "O+": ["O+", "O-"],
    "A-": ["A-", "O-"],
    "A+": ["A+", "A-", "O+", "O-"],
    "B-": ["B-", "O-"],
    "B+": ["B+", "B-", "O+", "O-"],
    "AB-": ["AB-", "A-", "B-", "O-"],
    "AB+": ["O+", "O-", "A+", "A-", "B+", "B-", "AB+", "AB-"]
  };

  // Eligibility calculation
  const calculateEligibility = () => {
    if (!lastDate) {
      return { eligible: true, daysLeft: 0, date: "" };
    }

    const last = new Date(lastDate);
    const today = new Date();
    const diffTime = Math.abs(today.getTime() - last.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    const requiredInterval = gender === "male" ? 90 : 120;
    const isElig = diffDays >= requiredInterval;
    const daysLeft = requiredInterval - diffDays;

    const nextDate = new Date(last);
    nextDate.setDate(last.getDate() + requiredInterval);

    return {
      eligible: isElig,
      daysLeft: isElig ? 0 : daysLeft,
      date: nextDate.toLocaleDateString(isEnglish ? "en-US" : "bn-BD", {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })
    };
  };

  const eligibility = calculateEligibility();

  return (
    <div className="bg-white/95 backdrop-blur-md rounded-2xl p-6 shadow-xl border border-red-50" id="eligibility-container">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-red-100 rounded-lg text-red-600">
          <HeartPulse className="w-6 h-6 animate-pulse" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-gray-900">
            {isEnglish ? "Donor Eligibility & Compatibility Guide" : "রক্তদানের উপযোগিতা যাচাই ও সামঞ্জস্য গাইড"}
          </h2>
          <p className="text-gray-500 text-xs mt-0.5">
            {isEnglish ? "Verify fast if you can save a life today" : "আপনি আজ রক্ত দিতে পারবেন কি না তা নিমেষেই হিসাব করুন"}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Eligibility Calculator */}
        <div className="bg-gray-50/50 rounded-xl p-5 border border-gray-100" id="calculator-section">
          <h3 className="font-semibold text-gray-800 text-sm mb-4 border-b pb-2 flex items-center gap-2">
            <span className="w-1.5 h-4 bg-red-500 rounded-full inline-block"></span>
            {isEnglish ? "Smart Eligibility Calculator" : "স্মার্ট উপযোগিতা ক্যালকুলেটর"}
          </h3>

          <div className="space-y-4">
            {/* Gender */}
            <div>
              <label className="block text-gray-600 text-xs font-medium mb-1.5">
                {isEnglish ? "Gender" : "লৈঙ্গিক পরিচয়"}
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  id="gender-male"
                  onClick={() => setGender("male")}
                  className={`py-2 px-4 rounded-lg font-medium text-xs transition-all border ${
                    gender === "male"
                      ? "bg-red-500 border-red-500 text-white shadow-md shadow-red-200"
                      : "bg-white border-gray-200 text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  {isEnglish ? "Male" : "পুরুষ (৯০ দিন বিরতি)"}
                </button>
                <button
                  type="button"
                  id="gender-female"
                  onClick={() => setGender("female")}
                  className={`py-2 px-4 rounded-lg font-medium text-xs transition-all border ${
                    gender === "female"
                      ? "bg-red-500 border-red-500 text-white shadow-md shadow-red-200"
                      : "bg-white border-gray-200 text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  {isEnglish ? "Female" : "মহিলা (১২০ দিন বিরতি)"}
                </button>
              </div>
            </div>

            {/* Last Donation Date */}
            <div>
              <label className="block text-gray-600 text-xs font-medium mb-1" htmlFor="last-donation-date">
                {isEnglish ? "Last Donation Date" : "সর্বশেষ রক্তদানের তারিখ"}
              </label>
              <input
                type="date"
                id="last-donation-date"
                value={lastDate}
                onChange={(e) => setLastDate(e.target.value)}
                className="w-full bg-white border border-gray-200 rounded-lg p-2.5 text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-red-100"
              />
            </div>

            {/* Weight Slider */}
            <div>
              <div className="flex justify-between text-xs font-medium mb-1">
                <span className="text-gray-600">{isEnglish ? "Current Weight" : "বর্তমান ওজন"}</span>
                <span className="text-red-600 font-bold">{weight} {isEnglish ? "kg" : "কেজি"}</span>
              </div>
              <input
                type="range"
                min="40"
                max="120"
                value={weight}
                id="weight-slider"
                onChange={(e) => setWeight(Number(e.target.value))}
                className="w-full accent-red-500 cursor-pointer h-1.5 bg-gray-200 rounded-lg"
              />
              <div className="flex justify-between text-[10px] text-gray-400 mt-1">
                <span>40 {isEnglish ? "kg" : "কেজি"}</span>
                <span>120 {isEnglish ? "kg" : "কেজি"}</span>
              </div>
            </div>

            {/* Result Panel */}
            <div className={`rounded-xl p-4 border transition-all duration-300 mt-6 ${
              weight < 45 
                ? "bg-amber-50 border-amber-200 text-amber-900"
                : eligibility.eligible
                  ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                  : "bg-rose-50 border-rose-200 text-rose-900"
            }`} id="eligibility-result">
              {weight < 45 ? (
                <div className="flex gap-3">
                  <X className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold text-xs">{isEnglish ? "Weight Too Low" : "ওজন অপর্যাপ্ত"}</h4>
                    <p className="text-[11px] mt-1 opacity-90">
                      {isEnglish 
                        ? "Minimum weight required to donate is 45kg. Eat healthy food and reassess later." 
                        : "রক্তদানের জন্য ন্যূনতম ৪৫ কেজি ওজন হওয়া অনস্বীকার্য। পুষ্টিকর খাবার খেয়ে পুনরায় চেষ্টা করুন।"}
                    </p>
                  </div>
                </div>
              ) : eligibility.eligible ? (
                <div className="flex gap-3">
                  <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5 animate-bounce" />
                  <div>
                    <h4 className="font-bold text-xs">{isEnglish ? "Congratulations! Eligible" : "অভিনন্দন! আপনি রক্তদানে প্রস্তুত"}</h4>
                    <p className="text-[11px] mt-1 opacity-90">
                      {isEnglish 
                        ? "You meet the standard intervals and safety protocols. You can save lives today!" 
                        : "আপনার পূর্ববর্তী রক্তদানের পর প্রয়োজনীয় সময় সফলভাবে পার হয়েছে। আজই রক্ত দিয়ে হোন মহৎ!"}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex gap-3">
                  <Activity className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold text-xs">{isEnglish ? "Not Eligible Yet" : "এখনই রক্তদানে উপযুক্ত নন"}</h4>
                    <p className="text-[11px] mt-1 opacity-90">
                      {isEnglish 
                        ? `Please wait ${eligibility.daysLeft} more days. Next possible date to donate: ${eligibility.date}` 
                        : `দয়া করে আরও ${eligibility.daysLeft} দিন অপেক্ষা করুন। পরবর্তী সম্ভাব্য রক্তদানের তারিখ: ${eligibility.date}`}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Compatibility Guide Checker */}
        <div className="bg-gray-50/50 rounded-xl p-5 border border-gray-100" id="compatibility-section">
          <h3 className="font-semibold text-gray-800 text-sm mb-4 border-b pb-2 flex items-center gap-2">
            <span className="w-1.5 h-4 bg-red-500 rounded-full inline-block"></span>
            {isEnglish ? "Interactive Compatibility Lookup" : "গ্রুপ সামঞ্জস্য ও মেলানো গাইড"}
          </h3>

          <p className="text-gray-500 text-xs mb-4">
            {isEnglish 
              ? "Select a blood group to immediately inspect matching compatibilities:" 
              : "একটি রক্তের গ্রুপ নির্বাচন করে দেখুন কে কাকে রক্ত দিতে পারে:"}
          </p>

          <div className="grid grid-cols-4 gap-2 mb-4" id="group-selector-grid">
            {BLOOD_GROUPS.map((grp) => (
              <button
                key={grp}
                type="button"
                id={`com-group-${grp}`}
                onClick={() => setSelectedGroup(grp)}
                className={`py-2 rounded-lg font-bold text-xs transition-all border ${
                  selectedGroup === grp
                    ? "bg-red-600 border-red-600 text-white shadow-md"
                    : "bg-white border-gray-200 text-gray-700 hover:bg-gray-50"
                }`}
              >
                {grp}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            {/* Can Donate To */}
            <div className="bg-white rounded-lg p-3 border border-gray-150 shadow-sm">
              <div className="text-[10px] text-gray-400 uppercase tracking-widest">{isEnglish ? "Can Donate To (Gives to)" : "যাদের রক্ত দিতে পারবেন"}</div>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {canGiveTo[selectedGroup]?.map(g => (
                  <span key={g} className="px-2.5 py-1 bg-red-50 text-red-700 rounded-md font-bold text-xs border border-red-100">
                    {g}
                  </span>
                ))}
              </div>
            </div>

            {/* Can Receive From */}
            <div className="bg-white rounded-lg p-3 border border-gray-150 shadow-sm">
              <div className="text-[10px] text-gray-400 uppercase tracking-widest">{isEnglish ? "Can Receive From" : "যাদের থেকে রক্ত নিতে পারবেন"}</div>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {canReceiveFrom[selectedGroup]?.map(g => (
                  <span key={g} className="px-2.5 py-1 bg-emerald-50 text-emerald-700 rounded-md font-bold text-xs border border-emerald-100">
                    {g}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex gap-2 text-[11px] text-gray-500 items-start mt-3 bg-red-50/30 p-2.5 rounded-lg border border-red-100/55">
              <Info className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
              <p>
                {isEnglish 
                  ? "O- is the Universal Donor (can give to all), while AB+ is the Universal Recipient (can receive from all)." 
                  : "O- রক্তের গ্রুপ হলো সর্বজনীন রক্তদাতা (সবাইকে দিতে পারে) এবং AB+ রক্তের গ্রুপ হলো সর্বজনীন রক্তগ্রহীতা (সবার থেকে নিতে পারে)।"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
