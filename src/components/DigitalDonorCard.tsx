import React, { useState } from "react";
import { QrCode, ShieldAlert, Award, Star, Download, Share2, Clipboard, HeartCrack, Upload, Camera } from "lucide-react";
import { User } from "../types";

interface DigitalDonorCardProps {
  isEnglish: boolean;
  currentUser: User | null;
  onProfileUpdate?: (updatedUser: User) => void;
}

export default function DigitalDonorCard({ isEnglish, currentUser, onProfileUpdate }: DigitalDonorCardProps) {
  const [copied, setCopied] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [uploading, setUploading] = useState(false);

  // If no user is logged in, show a sample card
  const defaultDonor: User = {
    id: "donor-99",
    phone: "017XXXXXXXX",
    name: "মেহরাব হোসেন অপি",
    bloodGroup: "O+",
    birthDate: "1997-10-05",
    age: 28,
    gender: "পুরুষ",
    weight: 68,
    district: "ঢাকা",
    upazila: "মিরপুর",
    address: "মিরপুর, ঢাকা",
    role: "donor",
    isAvailable: true,
    points: 480,
    rating: 4.9,
    badges: ["Gold Donor", "Life Saver", "Campaign Hero"],
    isVerified: true,
    avatar: "https://images.unsplash.com/photo-1589386767914-114afb4416b0?auto=format&fit=crop&w=150&h=150&q=80"
  };

  const user = currentUser || defaultDonor;

  // Preset avatar values for quick customized selections
  const presetAvatars = [
    "https://images.unsplash.com/photo-1589386767914-114afb4416b0?auto=format&fit=crop&w=150&h=150&q=80",
    "https://images.unsplash.com/photo-1619380061814-58f03707f082?auto=format&fit=crop&w=150&h=150&q=80",
    "https://images.unsplash.com/photo-1607990283143-e81e7a2c93ab?auto=format&fit=crop&w=150&h=150&q=80",
    "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=150&h=150&q=80",
    "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=150&h=150&q=80",
    "https://images.unsplash.com/photo-1622080850915-840d672c639b?auto=format&fit=crop&w=150&h=150&q=80"
  ];

  // Derive Rank / Tier title based on points
  const getDonorTier = (points: number) => {
    if (points >= 800) return { title: isEnglish ? "National Hero" : "জাতীয় রক্ত সৈনিক", color: "from-red-650 to-rose-700 text-white", badge: "🏆" };
    if (points >= 500) return { title: isEnglish ? "Life Saver" : "জীবন রক্ষক", color: "from-rose-500 to-red-600 text-white", badge: "❤️" };
    if (points >= 300) return { title: isEnglish ? "Hero Donor" : "বীর রক্তদাতা", color: "from-amber-500 to-orange-600 text-white", badge: "🎖️" };
    if (points >= 150) return { title: isEnglish ? "Gold Donor" : "স্বর্ণপদক দাতা", color: "from-yellow-400 to-amber-500 text-amber-955", badge: "⭐" };
    return { title: isEnglish ? "Bronze Donor" : "কাঁসা পদক দাতা", color: "from-orange-400 to-amber-700 text-white", badge: "🥉" };
  };

  const tier = getDonorTier(user.points || 100);

  const copyCardId = () => {
    navigator.clipboard.writeText(`ROKTO-SETU-${user.id}`.toUpperCase());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = () => {
    setSharing(true);
    setTimeout(() => setSharing(false), 2000);
  };

  // Profile avatar selector/file uploader
  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      setUploadError(isEnglish ? "File size must be less than 2MB" : "ফাইলের সাইজ ২ মেগাবাইটের কম হতে হবে।");
      return;
    }

    setUploading(true);
    setUploadError("");

    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const base64Url = reader.result as string;
        const res = await fetch("/api/auth/profile", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: user.id,
            updates: { avatar: base64Url }
          })
        });
        const data = await res.json();
        if (data.success && onProfileUpdate) {
          onProfileUpdate(data.user);
        } else {
          setUploadError(data.message || "Failed to update profile photo.");
        }
      } catch (err) {
        console.error("Failed to upload portrait:", err);
        setUploadError("Error saving image.");
      } finally {
        setUploading(false);
      }
    };
    reader.onerror = () => {
      setUploadError("Error reading file.");
      setUploading(false);
    };
    reader.readAsDataURL(file);
  };

  const handlePresetSelect = async (url: string) => {
    setUploading(true);
    try {
      const res = await fetch("/api/auth/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: user.id,
          updates: { avatar: url }
        })
      });
      const data = await res.json();
      if (data.success && onProfileUpdate) {
        onProfileUpdate(data.user);
      }
    } catch (err) {
      console.error("Failed to update preset avatar:", err);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="glass-panel rounded-[24px] p-6 shadow-2xl border border-white/15 flex flex-col items-center" id="donor-card-container">
      <div className="text-center mb-6">
        <h2 className="text-xl font-black text-white flex items-center gap-2 justify-center tracking-tight">
          <Award className="w-6 h-6 text-rose-500 animate-pulse" />
          <span>{isEnglish ? "Digital Donor Card" : "ডিজিটাল ডোনার পরিচয়পত্র"}</span>
        </h2>
        <p className="text-slate-300 text-[11px] mt-1 max-w-xs mx-auto">
          {isEnglish ? "Your unique verified health ID card celebrating your contributions" : "আপনার মহৎ অবদানের স্মারক হিসেবে একমাত্র ভেরিফাইড আইডি কার্ড"}
        </p>
      </div>

      {/* Credit-Card size beautiful modern Glassmorphism donor card */}
      <div className="w-full max-w-[380px] bg-gradient-to-tr from-red-650 via-rose-650 to-amber-500 text-white rounded-3xl p-6 shadow-2xl relative overflow-hidden group border border-white/20 animate-fade-in" id="visual-id-card">
        {/* Abstract design elements cards */}
        <div className="absolute right-[-10%] bottom-[-10%] w-40 h-40 bg-white/10 rounded-full blur-2xl transition-all group-hover:scale-125"></div>
        <div className="absolute left-[-5%] top-[-5%] w-28 h-28 bg-white/10 rounded-full blur-xl"></div>

        {/* Header Block of Card */}
        <div className="flex justify-between items-start border-b border-white/20 pb-3 mb-4">
          <div>
            <span className="text-[15px] font-black tracking-widest block uppercase font-mono text-white drop-shadow">ROKTOSETU</span>
            <span className="text-[9px] text-red-100 uppercase tracking-wider font-semibold">{isEnglish ? "Blood Network of Bangladesh" : "বাংলাদেশের রক্তদাতা নেটওয়ার্ক"}</span>
          </div>
          <div className="flex items-center gap-1.5 bg-slate-900/40 px-2.5 py-1 rounded-full border border-white/10 backdrop-blur-md">
            <span className="text-[10px] font-black tracking-wide text-rose-300">{tier.badge} {tier.title}</span>
          </div>
        </div>

        {/* Body content of Card */}
        <div className="grid grid-cols-12 gap-3 items-center">
          {/* Avatar Area inside visual card */}
          <div className="col-span-4 flex justify-center">
            {user.avatar ? (
              <img 
                src={user.avatar} 
                alt={user.name} 
                className="w-16 h-16 rounded-2xl object-cover border-2 border-white/45 shadow-lg shadow-rose-950/40 shrink-0 bg-slate-800"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="w-16 h-16 rounded-2xl bg-slate-900/50 border border-white/25 flex flex-col items-center justify-center font-bold text-rose-200 text-2xl shrink-0 shadow-inner">
                {user.bloodGroup}
              </div>
            )}
          </div>

          {/* Left Core Meta info */}
          <div className="col-span-8 space-y-1.5">
            <div>
              <p className="text-[8px] text-red-100 uppercase tracking-wider font-extrabold font-mono opacity-90">{isEnglish ? "Donor Name" : "রক্তদাতার নাম"}</p>
              <h3 className="font-black text-sm tracking-wide truncate text-white drop-shadow-sm">{user.name}</h3>
            </div>

            <div className="grid grid-cols-2 gap-1.5Packed">
              <div>
                <p className="text-[8px] text-red-100 uppercase tracking-wider font-extrabold font-mono opacity-90">{isEnglish ? "Unique ID" : "আইডি নম্বর"}</p>
                <p className="font-bold text-[9px] uppercase font-mono text-amber-200 truncate">RS-{user.id.substring(0, 8)}</p>
              </div>
              <div>
                <p className="text-[8px] text-red-100 uppercase tracking-wider font-extrabold font-mono opacity-90">{isEnglish ? "Verified Status" : "স্ট্যাটাস"}</p>
                <span className="inline-flex items-center gap-0.5 text-[8px] font-black bg-emerald-500/35 text-emerald-200 px-1.5 py-0.5 rounded border border-emerald-400/20">
                  <Star className="w-2 h-2 fill-emerald-400 text-emerald-400" />
                  <span>{user.isVerified ? (isEnglish ? "VERIFIED" : "ভেরিফাইড") : (isEnglish ? "MEMBER" : "ডোনার")}</span>
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer info blocks of Card */}
        <div className="flex justify-between items-center mt-4 border-t border-white/20 pt-3">
          <div className="flex gap-4">
            <div>
              <p className="text-[8px] text-red-100 uppercase tracking-widest font-bold font-mono">{isEnglish ? "TOTAL POINTS" : "মোট পয়েন্ট"}</p>
              <p className="font-extrabold text-xs font-mono text-white">{user.points} pts</p>
            </div>
            <div>
              <p className="text-[8px] text-red-100 uppercase tracking-widest font-bold font-mono">{isEnglish ? "RATING" : "রেটিং"}</p>
              <p className="font-extrabold text-xs font-mono text-amber-300">★ {user.rating}</p>
            </div>
          </div>

          <div className="p-1 px-1.5 rounded-lg bg-white/95 text-gray-800 border" title="Security QR Key">
            <QrCode className="w-5 h-5 text-gray-900" />
          </div>
        </div>
      </div>

      {/* PICTURE UPLOAD CONTROL ROW FOR REGISTERED ACTIVE USER */}
      {currentUser && (
        <div className="w-full max-w-[380px] mt-4 p-3 rounded-2xl bg-white/5 border border-white/10" id="photo-upload-controls-container">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] text-slate-300 font-extrabold uppercase tracking-wide flex items-center gap-1">
              <Camera className="w-3.5 h-3.5 text-rose-450" />
              <span>{isEnglish ? "Upload Profile Photo" : "প্রোফাইল ছবি আপলোড"}</span>
            </span>
            {uploading && <span className="text-[9px] text-amber-400 animate-pulse font-mono">Uploading...</span>}
          </div>

          <div className="grid grid-cols-1 gap-2">
            <label className="w-full flex items-center justify-center gap-2 py-2 px-3 border border-dashed border-white/20 rounded-xl hover:border-rose-450 hover:bg-white/5 cursor-pointer transition-all">
              <Upload className="w-4 h-4 text-rose-450" />
              <span className="text-[11px] font-bold text-slate-200">
                {isEnglish ? "Choose Photo File" : "ছবি ফাইল নির্বাচন করুন"}
              </span>
              <input 
                type="file" 
                accept="image/*" 
                onChange={handlePhotoUpload} 
                className="hidden" 
                disabled={uploading}
              />
            </label>

            {uploadError && (
              <p className="text-[9px] text-red-400 text-center font-semibold mt-0.5">{uploadError}</p>
            )}

            {/* Quick avatar presets choices row */}
            <div className="flex items-center justify-between mt-1">
              <span className="text-[9px] text-slate-400 font-medium">{isEnglish ? "Or choose a model avatar:" : "অথবা একটি মডেল পছন্দ করুন:"}</span>
            </div>
            <div className="flex gap-1.5 justify-between">
              {presetAvatars.map((url, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => handlePresetSelect(url)}
                  disabled={uploading}
                  className={`w-7 h-7 rounded-lg overflow-hidden border transition-all ${user.avatar === url ? 'border-rose-500 scale-110 shadow-md shadow-rose-950' : 'border-white/10 hover:border-white/40'}`}
                >
                  <img src={url} alt="preset" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Badges system gamification section container */}
      <div className="w-full mt-6 border-t border-white/10 pt-5">
        <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-3 text-center">
          {isEnglish ? "Earned Achievements & Medals" : "অর্জিত মেডেল ও কৃতিত্ব সমূহ"}
        </h4>
        <div className="flex flex-wrap gap-2 justify-center" id="badges-container">
          {user.badges && user.badges.length > 0 ? (
            user.badges.map((b) => (
              <span
                key={b}
                className="px-3 py-1 bg-gradient-to-r from-slate-800 to-slate-900 text-rose-450 border border-rose-500/25 rounded-full text-[10px] font-bold shadow-md text-slate-200 flex items-center gap-1.5"
              >
                <span className="text-rose-400">🏅</span> {b}
              </span>
            ))
          ) : (
            <span className="text-xs text-gray-400">
              {isEnglish ? "Donate blood or participate in campaigns to earn medals!" : "পদক অর্জন করতে রক্ত সংগ্রহ কার্যক্রমে সক্রিয় অবদান রাখুন!"}
            </span>
          )}
        </div>
      </div>

      {/* Download and simulator triggers */}
      <div className="grid grid-cols-2 gap-3 w-full max-w-[380px] mt-6">
        <button
          type="button"
          id="btn-copy-card-id"
          onClick={copyCardId}
          className="py-2.5 rounded-xl border border-white/10 hover:bg-slate-800 text-slate-200 font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-md bg-slate-900/40"
        >
          <Clipboard className="w-4 h-4 text-slate-400" />
          <span>{copied ? (isEnglish ? "Copied ID!" : "আইডি কপিড!") : (isEnglish ? "Copy ID Number" : "আইডি কপি করুন")}</span>
        </button>

        <button
          type="button"
          id="btn-share-card"
          onClick={handleShare}
          className="py-2.5 rounded-xl bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700 text-white font-black text-xs flex items-center justify-center gap-1.5 transition-all shadow-lg shadow-rose-950/50 border border-rose-400/20"
        >
          <Share2 className="w-4 h-4 text-white" />
          <span>{sharing ? (isEnglish ? "Sharing..." : "অপেক্ষা করুন...") : (isEnglish ? "Share Certificate" : "কার্ড শেয়ার করুন")}</span>
        </button>
      </div>
    </div>
  );
}
