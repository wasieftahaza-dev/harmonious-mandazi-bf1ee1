import React, { useState, useEffect } from "react";
import { 
  Heart, 
  Search, 
  Plus, 
  MapPin, 
  Navigation, 
  Phone, 
  MessageSquare, 
  AlertOctagon, 
  Calendar, 
  Sparkles, 
  User as UserIcon, 
  LogOut, 
  HelpCircle, 
  Mic, 
  Volume2, 
  Send, 
  Activity, 
  ShieldCheck, 
  Trophy, 
  Settings, 
  Award,
  BookOpen,
  X,
  VolumeX,
  Languages,
  CheckCircle,
  Megaphone,
  Camera
} from "lucide-react";

import { 
  User, 
  EmergencyRequest, 
  VolunteerTeam, 
  BloodStock, 
  ForumPost, 
  ChatMessage 
} from "./types";

import { BANGLADESH_DISTRICTS, BLOOD_GROUPS, TRANSLATIONS } from "./constants";

// Subcomponents
import DonorEligibility from "./components/DonorEligibility";
import MapGrid from "./components/MapGrid";
import DigitalDonorCard from "./components/DigitalDonorCard";
import VolunteerCorner from "./components/VolunteerCorner";
import BloodBankPanel from "./components/BloodBankPanel";
import AiPredictionPanel from "./components/AiPredictionPanel";
import LiveChatRoom from "./components/LiveChatRoom";
import AdminDashboard from "./components/AdminDashboard";

export default function App() {
  const [lang, setLang] = useState<"bn" | "en">("bn");
  const isEnglish = lang === "en";
  const t = TRANSLATIONS[lang];

  // Global Loaded States
  const [sessionUser, setSessionUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [requests, setRequests] = useState<EmergencyRequest[]>([]);
  const [teams, setTeams] = useState<VolunteerTeam[]>([]);
  const [stocks, setStocks] = useState<BloodStock[]>([]);
  const [posts, setPosts] = useState<ForumPost[]>([]);
  const [activeTab, setActiveTab] = useState<"home" | "search" | "requests" | "map" | "bloodbank" | "volunteers" | "admin" | "blog">("home");

  // Filter Search elements
  const [filterGroup, setFilterGroup] = useState("সব");
  const [filterDistrict, setFilterDistrict] = useState("সব");
  const [filterUpazila, setFilterUpazila] = useState("সব");
  const [filterAvailable, setFilterAvailable] = useState(false);
  const [searchedDonors, setSearchedDonors] = useState<User[]>([]);

  // Modals & Slidouts
  const [showAssignRequestModal, setShowAssignRequestModal] = useState(false);
  const [showVoiceAssistant, setShowVoiceAssistant] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [showChatModal, setShowChatModal] = useState(false);
  const [activeChatChannelId, setActiveChatChannelId] = useState<string | null>(null);
  const [chatUserTitle, setChatUserTitle] = useState("");
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);

  // AI Matching result
  const [aiMatchingResult, setAiMatchingResult] = useState<{
    matches: Array<{ donorId: string; score: number; suitability: string }>;
    aiSummary: string;
    expertTip: string;
  } | null>(null);
  const [matchingRequest, setMatchingRequest] = useState<EmergencyRequest | null>(null);
  const [loadingAiMatch, setLoadingAiMatch] = useState(false);

  // Statistics
  const [globalStats, setGlobalStats] = useState({
    totalDonors: 120,
    activeDonors: 85,
    totalRequests: 28,
    successfulDonations: 45,
    livesSaved: 135
  });

  // Auth Forms
  const [loginPhone, setLoginPhone] = useState("");
  const [regName, setRegName] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regRole, setRegRole] = useState<User["role"]>("donor");
  const [regGroup, setRegGroup] = useState("O+");
  const [regDistrict, setRegDistrict] = useState("ঢাকা");
  const [regUpazila, setRegUpazila] = useState("মিরপুর");
  const [regAddress, setRegAddress] = useState("");
  const [regDate, setRegDate] = useState("1998-05-05");
  const [regGender, setRegGender] = useState("পুরুষ");
  const [regWeight, setRegWeight] = useState(65);
  const [regNid, setRegNid] = useState("");
  const [regAvatar, setRegAvatar] = useState("");
  const [authError, setAuthError] = useState("");

  // New Request Form
  const [newPatient, setNewPatient] = useState("");
  const [newGroup, setNewGroup] = useState("O+");
  const [newHospital, setNewHospital] = useState("");
  const [newDistrict, setNewDistrict] = useState("ঢাকা");
  const [newUpazila, setNewUpazila] = useState("মিরপুর");
  const [newBags, setNewBags] = useState(1);
  const [newDateVal, setNewDateVal] = useState("");
  const [newContact, setNewContact] = useState("");
  const [newUrgency, setNewUrgency] = useState<"general" | "critical" | "emergency">("emergency");
  const [newDesc, setNewDesc] = useState("");
  const [requestFeedback, setRequestFeedback] = useState("");

  // AI Voice Assistant states
  const [voiceInput, setVoiceInput] = useState("");
  const [voiceMessages, setVoiceMessages] = useState<Array<{ sender: "user" | "ai"; text: string }>>([
    { sender: "ai", text: "আসসালামু আলাইকুম। আমি রক্তসেতু ভয়েস অ্যাসিস্ট্যান্ট। রক্তদান এবং উপযোগিতা নিয়ে যেকোনো প্রশ্ন করতে পারেন!" }
  ]);
  const [voiceLoading, setVoiceLoading] = useState(false);

  // Load overall server databases
  const refreshCoreDatabase = async () => {
    try {
      // 1. Stats
      const resStats = await fetch("/api/stats");
      const dStats = await resStats.json();
      if (dStats.success) {
        setGlobalStats({
          totalDonors: dStats.totalDonors,
          activeDonors: dStats.activeDonors,
          totalRequests: dStats.totalRequests,
          successfulDonations: dStats.successfulDonations,
          livesSaved: dStats.livesSaved
        });
      }

      // 2. All Donors Map
      const resDonors = await fetch("/api/donors?bloodGroup=সব");
      const dDonors = await resDonors.json();
      if (dDonors.success) {
        setUsers(dDonors.donors);
        setSearchedDonors(dDonors.donors);
      }

      // 3. Requests Feed
      const resReqs = await fetch("/api/requests");
      const dReqs = await resReqs.json();
      if (dReqs.success) setRequests(dReqs.requests);

      // 4. Stocks
      const resStocks = await fetch("/api/bloodbank/stocks");
      const dStocks = await resStocks.json();
      if (dStocks.success) setStocks(dStocks.stocks);

      // 5. Teams
      const resTeams = await fetch("/api/teams");
      const dTeams = await resTeams.json();
      if (dTeams.success) setTeams(dTeams.teams);

      // 6. Posts
      const resPosts = await fetch("/api/forum/posts");
      const dPosts = await resPosts.json();
      if (dPosts.success) setPosts(dPosts.posts);

    } catch (err) {
      console.error("Error refreshing core databases:", err);
    }
  };

  useEffect(() => {
    refreshCoreDatabase();
  }, [sessionUser]);

  // Handle address cascading changes dynamically
  const getUpazilasForDistrict = (distName: string) => {
    const norm = (s: string) => String(s || "").normalize("NFC").trim();
    const target = norm(distName);
    const distObj = BANGLADESH_DISTRICTS.find(d => norm(d.name) === target);
    return distObj ? distObj.upazilas : [];
  };

  const handleDistrictChange = (dist: string, setDistFunc: any, setUpazilaFunc: any) => {
    setDistFunc(dist);
    const ups = getUpazilasForDistrict(dist);
    setUpazilaFunc(ups[0] || "");
  };

  // Trigger searching filters
  const performSearch = async () => {
    try {
      const g = encodeURIComponent(filterGroup);
      const d = encodeURIComponent(filterDistrict);
      const u = encodeURIComponent(filterUpazila);
      const url = `/api/donors?bloodGroup=${g}&district=${d}&upazila=${u}&available=${filterAvailable}`;
      
      const res = await fetch(url);
      const data = await res.json();
      if (data.success) {
        setSearchedDonors(data.donors);
      }
    } catch (err) {
      console.error("Filter Search failed:", err);
    }
  };

  // Submit new emergency request
  const handleRequestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPatient || !newHospital || !newContact) {
      setRequestFeedback(isEnglish ? "Please write patient name and hospital details" : "দয়া করে রোগীর নাম ও হাসপাতালের বিবরণ প্রদান করুন।");
      return;
    }

    try {
      const response = await fetch("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patientName: newPatient,
          bloodGroup: newGroup,
          hospitalName: newHospital,
          district: newDistrict,
          upazila: newUpazila,
          requiredBags: Number(newBags),
          neededDate: newDateVal || new Date().toISOString().split('T')[0],
          contactNumber: newContact,
          urgency: newUrgency,
          description: newDesc
        })
      });

      const data = await response.json();
      if (data.success) {
        setRequestFeedback(isEnglish ? "Request Submitted Successfully!" : "রক্তের আবেদন সফলভাবে সম্পন্ন হয়েছে!");
        // Reset states
        setNewPatient("");
        setNewHospital("");
        setNewContact("");
        setNewDesc("");
        // Load feed
        refreshCoreDatabase();
        // Close modal or switch to requests tab
        setTimeout(() => {
          setRequestFeedback("");
          setShowAssignRequestModal(false);
          setActiveTab("requests");
        }, 1500);
      } else {
        setRequestFeedback(data.message);
      }
    } catch (err) {
      setRequestFeedback("API Error");
    }
  };

  // AI Matching engine fetch
  const triggerAiMatching = async (request: EmergencyRequest) => {
    setMatchingRequest(request);
    setLoadingAiMatch(true);
    setAiMatchingResult(null);

    try {
      const res = await fetch(`/api/requests/${request.id}/match`, { method: "POST" });
      const data = await res.json();
      if (data.success) {
        setAiMatchingResult(data);
      }
    } catch (err) {
      console.error("Failed AI matchmaking:", err);
    } finally {
      setLoadingAiMatch(false);
    }
  };

  // Progress collected blood bags
  const incrementCollectedProgress = async (requestId: string) => {
    try {
      const res = await fetch(`/api/requests/${requestId}/progress`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ count: 1 })
      });
      const data = await res.json();
      if (data.success) {
        refreshCoreDatabase();
        // Give local simulation points to current authenticated user
        if (sessionUser) {
          const resProfile = await fetch("/api/auth/profile", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              id: sessionUser.id,
              updates: { points: (sessionUser.points || 0) + 50 }
            })
          });
          const dProfile = await resProfile.json();
          if (dProfile.success) setSessionUser(dProfile.user);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Delete Request
  const handleDeleteRequest = async (requestId: string) => {
    // Local memory modification simulation
    setRequests(prev => prev.filter(r => r.id !== requestId));
    // Call server endpoint or mock
    alert(isEnglish ? "Request status cancelled by admin moderation." : "অ্যাডমিন মডারেশন দ্বারা রক্তের আবেদনটি স্তগিত করা হয়েছে।");
  };

  // Admin verifies user NID
  const handleVerifyUser = async (userId: string) => {
    try {
      const resProf = await fetch("/api/auth/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: userId,
          updates: { isVerified: true, points: 500, badges: ["NID Verified", "National Hero"] }
        })
      });
      const data = await resProf.json();
      if (data.success) {
        refreshCoreDatabase();
      }
    } catch (err) {
      console.error("Verify user failed:", err);
    }
  };

  const handleUpdateAvailability = async (userId: string, avail: boolean) => {
    try {
      const resProf = await fetch("/api/auth/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: userId,
          updates: { isAvailable: avail }
        })
      });
      const data = await resProf.json();
      if (data.success) {
        if (sessionUser?.id === userId) setSessionUser(data.user);
        refreshCoreDatabase();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Volunteer complete tasks points
  const handleCompleteVolunteerTeamTask = async (teamId: string, points: number) => {
    try {
      const res = await fetch("/api/teams/task", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teamId, points })
      });
      const data = await res.json();
      if (data.success) {
        refreshCoreDatabase();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateVolunteerTeam = async (name: string, distName: string, leaderName: string) => {
    // Simulates adding team in-memory
    const newTeam: VolunteerTeam = {
      id: `team-${Date.now()}`,
      name,
      leader: leaderName,
      district: distName,
      membersCount: 1,
      completedTasks: 0,
      points: 100,
      rank: teams.length + 1,
      badge: "Newly Formed Squad"
    };
    setTeams([newTeam, ...teams]);
  };

  // Blood Stock updates
  const handleUpdateBloodStock = async (bankId: string, updatedStocks: { [group: string]: number }) => {
    try {
      const res = await fetch("/api/bloodbank/stocks/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bankId, stocks: updatedStocks })
      });
      const data = await res.json();
      if (data.success) {
        refreshCoreDatabase();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Open direct active chatroom window
  const openChatRoom = async (channelId: string, userTitle: string) => {
    setActiveChatChannelId(channelId);
    setChatUserTitle(userTitle);
    setShowChatModal(true);

    try {
      const res = await fetch(`/api/chat/${channelId}`);
      const data = await res.json();
      if (data.success) setChatMessages(data.messages);
    } catch (err) {
      console.error("Chat loading failed:", err);
    }
  };

  const handleSendMessage = async (channelId: string, text: string, type: any = 'text', mediaUrl?: string, lat?: number, lon?: number) => {
    const sender = sessionUser || { id: "guest", name: "রক্তসেতু অতিথি", role: "donor" };
    
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          channelId,
          senderId: sender.id,
          senderName: sender.name,
          senderRole: sender.role === 'donor' ? 'রক্তদাতা' : 'রক্তকর্মী',
          text,
          type,
          mediaUrl,
          latitude: lat,
          longitude: lon
        })
      });

      const data = await res.json();
      if (data.success) {
        // Refresh local chat lists instantly for realistic feels
        setChatMessages(prev => [...prev, data.message]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // AI Voice Assistant submission
  const handleVoiceQuestionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!voiceInput.trim()) return;

    const userMsg = voiceInput;
    setVoiceMessages(prev => [...prev, { sender: "user", text: userMsg }]);
    setVoiceInput("");
    setVoiceLoading(true);

    try {
      const res = await fetch("/api/ai/voice-assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userMsg })
      });
      const data = await res.json();
      if (data.success) {
        setVoiceMessages(prev => [...prev, { sender: "ai", text: data.text }]);
      }
    } catch (err) {
      setVoiceMessages(prev => [...prev, { sender: "ai", text: "দুঃখিত, সংযোগে ত্রুটি।" }]);
    } finally {
      setVoiceLoading(false);
    }
  };

  // One-click simulated phone dialing
  const handleCallOptionTrigger = (phone: string) => {
    const speakPrompt = isEnglish 
      ? `Simulated Calling: ${phone}. (Connecting to Cellular Carrier Network...)`
      : `সরাসরি ফোন কল সংযোগ করা হচ্ছে: ${phone}. (রক্তদাতার নম্বরে ডায়াল করা হচ্ছে...)`;
    alert(speakPrompt);
  };

  // Auth Handling
  const executeLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginPhone) return;

    setAuthError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: loginPhone })
      });
      const data = await res.json();
      if (data.success) {
        setSessionUser(data.user);
        setShowAuthModal(false);
        setLoginPhone("");
      } else {
        setAuthError(data.message);
      }
    } catch (err) {
      setAuthError("Network login failed");
    }
  };

  const executeRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regPhone || !regName) return;

    setAuthError("");
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: regPhone,
          email: regEmail,
          name: regName,
          role: regRole,
          bloodGroup: regGroup,
          birthDate: regDate,
          gender: regGender,
          weight: regWeight,
          district: regDistrict,
          upazila: regUpazila,
          address: regAddress,
          nid: regNid,
          avatar: regAvatar
        })
      });
      const data = await res.json();
      if (data.success) {
        setSessionUser(data.user);
        setShowAuthModal(false);
        // Clear reg states
        setRegName("");
        setRegPhone("");
        setRegEmail("");
        setRegAvatar("");
      } else {
        setAuthError(data.message);
      }
    } catch (err) {
      setAuthError("Registration failed");
    }
  };

  // Mock auto authenticate as admin/mock volunteer for direct quick exploration
  const quickSignInAs = (selectedRole: User["role"], namePrefix: string, grp: string) => {
    const randomId = `user-${Math.floor(Math.random() * 9000 + 1000)}`;
    const mockProfile: User = {
      id: randomId,
      phone: "017" + Math.floor(Math.random() * 9000000 + 1000000),
      name: `${namePrefix} (ইউজার)`,
      role: selectedRole,
      bloodGroup: grp,
      birthDate: "1994-04-12",
      age: 32,
      gender: "পুরুষ",
      weight: 70,
      district: "ঢাকা",
      upazila: "মিরপুর",
      address: "ঢাকা, বাংলাদেশ",
      points: 250,
      rating: 4.9,
      badges: ["Active Member"],
      isVerified: true,
      isAvailable: true
    };
    setSessionUser(mockProfile);
    setShowAuthModal(false);
  };

  // SOS Red Emergency Alert Trigger
  const triggerEmergencySOSBroadcast = () => {
    const textPrompt = isEnglish
      ? "🚨 CRITICAL EMERGENCY SOS TRANSMITTING: Notifying local district response command volunteers inside a 5km radius!"
      : "🚨 জরুরি SOS লাইভ বিপদসংকেত পাঠানো হয়েছে! ৫ কি.মি. ব্যাসার্ধের ভেতরের সমস্ত রক্তদাতা ও রেসপন্স টিমকে জিপিএস এলার্ট সতর্কবার্তা পাঠানো হয়েছে।";
    alert(textPrompt);
  };

  return (
    <div className="min-h-screen bg-slate-50/75 text-gray-800 font-sans selection:bg-red-500 selection:text-white relative overflow-x-hidden">
      
      {/* Background Mesh Gradients */}
      <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute top-[-5%] left-[-5%] w-[60%] h-[50%] rounded-full bg-red-400/20 blur-[130px]" />
        <div className="absolute bottom-[10%] right-[-5%] w-[50%] h-[50%] rounded-full bg-rose-400/25 blur-[120px]" />
        <div className="absolute top-[40%] left-[25%] w-[45%] h-[40%] rounded-full bg-red-300/15 blur-[150px]" />
      </div>

      <div className="relative z-10">
        {/* Professional Developer Credit Banner */}
        <div className="bg-slate-900/90 text-white text-[11px] py-2 px-4 flex items-center justify-center border-b border-white/10 backdrop-blur-md relative z-50">
          <div className="max-w-7xl mx-auto w-full flex items-center justify-between flex-wrap gap-2 text-center">
            <div className="flex items-center gap-1.5 mx-auto">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping shrink-0" />
              <span className="font-medium tracking-wide">
                {isEnglish 
                  ? "Application designed & developed by " 
                  : "অ্যাপটি কারিগরিভাবে ডিজাইন ও তৈরি করেছেন: "}
                <span className="text-rose-400 font-extrabold tracking-wide uppercase px-1.5 py-0.5 rounded bg-white/5 border border-white/10 shadow-sm">
                  Wasi Eftahaz Alvi
                </span>
              </span>
            </div>
          </div>
        </div>

        {/* 1. Global Red Notification Alert Ticker */}
      <div className="bg-red-600 text-white text-xs py-2 px-4 shadow-md flex items-center justify-between font-medium">
        <div className="flex items-center gap-2 overflow-hidden truncate">
          <span className="bg-white text-red-750 px-1.5 py-0.5 rounded text-[9px] font-extrabold shrink-0 animate-pulse uppercase tracking-wider">
            {isEnglish ? "ALERT" : "জরুরি এলার্ট"}
          </span>
          <span className="truncate">
            {isEnglish 
              ? "🚨 Urgent O+ Platelet required at DMCH Cancer lab within tonight! Match donors via the request feed!" 
              : "🚨 ক্যান্সারের শিশু রোগীর জন্য ঢাকা মেডিকেলে আজ রাতের মধ্যে ২ ব্যাগ O+ রক্ত প্রয়োজন! আবেদন ফিড থেকে ডোনার ম্যাচ করুণ!"}
          </span>
        </div>
        
        {/* Languages select toggler button */}
        <button
          type="button"
          id="toggle-language"
          onClick={() => setLang(lang === "bn" ? "en" : "bn")}
          className="flex items-center gap-1.5 text-[11px] font-bold bg-white/15 px-2 py-1 rounded-md shrink-0 hover:bg-white/20 transition-all font-mono"
        >
          <Languages className="w-3.5 h-3.5" />
          <span>{lang === "bn" ? "English" : "বাংলা (BN)"}</span>
        </button>
      </div>

      {/* 2. Top Navigation Navbar Header */}
      <header className="sticky top-0 glass-navbar z-40 shadow-sm" id="main-header">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          
          {/* Logo Brand with red blood cell drops */}
          <button 
            type="button"
            onClick={() => setActiveTab("home")}
            className="flex items-center gap-2.5 text-left"
          >
            <div className="w-10 h-10 bg-gradient-to-br from-red-500 to-rose-600 rounded-xl flex items-center justify-center text-white shadow-md shadow-red-200">
              <Heart className="w-5.5 h-5.5 fill-white" />
            </div>
            <div>
              <h1 className="font-extrabold text-lg text-gray-950 tracking-tight leading-none flex items-center gap-1.5">
                <span>{t.title}</span>
                <span className="text-[10px] bg-red-100 text-red-600 rounded-md py-0.5 px-1.5 font-black uppercase tracking-widest font-mono">Setu v2</span>
              </h1>
              <p className="text-[9px] text-gray-400 mt-1 leading-none font-medium">{t.tagline}</p>
            </div>
          </button>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-2 text-xs font-bold">
            {[
              { id: "home", label: t.navHome },
              { id: "search", label: t.navSearch, action: performSearch },
              { id: "requests", label: t.navRequests },
              { id: "map", label: t.liveMapTitle },
              { id: "bloodbank", label: t.navBloodBanks },
              { id: "volunteers", label: t.navVolunteer },
              { id: "blog", label: isEnglish ? "Awareness Guides" : "রক্তদান ব্লগ" },
              { id: "admin", label: t.navAdmin }
            ].map((navItem) => (
              <button
                key={navItem.id}
                onClick={() => {
                  setActiveTab(navItem.id as any);
                  if (navItem.action) navItem.action();
                }}
                className={`py-2 px-3.5 rounded-xl transition-all duration-300 border ${
                  activeTab === navItem.id
                    ? "nav-active-glow text-white font-extrabold"
                    : "bg-transparent border-transparent text-slate-300 hover:text-white hover:bg-white/10"
                }`}
              >
                {navItem.label}
              </button>
            ))}
          </nav>

          {/* User Section / Authenticate trigger */}
          <div className="flex items-center gap-3">
            {sessionUser ? (
              <div className="flex items-center gap-2" id="user-session-pill">
                <div className="hidden md:block text-right">
                  <p className="text-xs font-bold text-gray-900 truncate max-w-[120px]">{sessionUser.name}</p>
                  <p className="text-[10px] text-red-600 font-bold">{sessionUser.points} {isEnglish ? "pts" : "পয়েন্ট"}</p>
                </div>
                <button
                  type="button"
                  id="btn-user-card-view"
                  onClick={() => setActiveTab("home")}
                  title="View Digital Donor ID Card"
                  className="w-9 h-9 bg-red-55 rounded-full border border-red-200 flex items-center justify-center font-bold text-red-650 hover:bg-red-100 transition-all text-xs"
                >
                  {sessionUser.bloodGroup}
                </button>
                <button
                  type="button"
                  id="btn-logout"
                  onClick={() => setSessionUser(null)}
                  className="p-2 bg-gray-50 text-gray-500 rounded-lg hover:text-red-600 hover:bg-red-50/40 transition-all"
                  title="Log out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                id="btn-trigger-login"
                onClick={() => { setAuthMode("login"); setShowAuthModal(true); }}
                className="bg-red-600 hover:bg-red-750 text-white py-2 px-4 rounded-xl text-xs font-bold flex items-center gap-2 transition-all shadow-md shadow-red-100"
              >
                <UserIcon className="w-4 h-4" />
                <span>{isEnglish ? "Sign In / Register" : "লগইন করুন / রেজিস্ট্রেশন"}</span>
              </button>
            )}

            {/* SOS Emergency button */}
            <button
              type="button"
              id="btn-global-sos"
              onClick={triggerEmergencySOSBroadcast}
              className="bg-gradient-to-r from-red-600 to-rose-700 animate-pulse hover:animate-none hover:bg-red-700 text-white px-3.5 py-2 rounded-xl text-xs font-black tracking-widest tracking-normal transition-all shadow-lg flex items-center gap-1.5"
            >
              <AlertOctagon className="w-4 h-4 text-white shrink-0" />
              <span>SOS</span>
            </button>
          </div>
        </div>
      </header>

      {/* 3. Mobile Sub Navigation bar tabs menu */}
      <div className="lg:hidden bg-slate-950/85 border-b border-rose-500/20 overflow-x-auto whitespace-nowrap px-4 py-3 flex items-center gap-2.5 scrollbar-none z-30 sticky top-16 shadow-lg backdrop-blur-md">
        {[
          { id: "home", label: t.navHome },
          { id: "search", label: t.navSearch },
          { id: "requests", label: t.navRequests },
          { id: "map", label: t.liveMapTitle },
          { id: "bloodbank", label: t.navBloodBanks },
          { id: "volunteers", label: t.navVolunteer },
          { id: "blog", label: isEnglish ? "Guides" : "ব্লগ" },
          { id: "admin", label: t.navAdmin }
        ].map(item => (
          <button
            key={item.id}
            onClick={() => {
              setActiveTab(item.id as any);
              if (item.id === "search") performSearch();
            }}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all duration-300 border shrink-0 ${
              activeTab === item.id 
                ? "bg-gradient-to-r from-red-500 to-rose-600 text-white border-red-500 shadow-md shadow-red-900/40" 
                : "bg-slate-800/65 border-white/10 text-slate-300 hover:bg-slate-800 hover:text-white"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* 4. Core Body Content layout depending on Active Tab */}
      <main className="max-w-7xl mx-auto px-4 py-8 space-y-8" id="primary-main-body">
        
        {activeTab === "home" && (
          <div className="space-y-12" id="home-view-viewport">
            
            {/* Hero Banner Section */}
            <div className="bg-gradient-to-br from-[#121824] via-[#1a2335] to-[#121824] text-white rounded-3xl p-8 lg:p-12 relative overflow-hidden shadow-2xl border border-gray-800" id="hero-banner">
              {/* Abs grid and blood animation visuals */}
              <div className="absolute right-0 top-0 w-96 h-96 bg-red-600/10 rounded-full blur-3xl -mr-16 -mt-16 animate-pulse"></div>
              
              <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-center relative z-15">
                
                {/* Left catch slogans */}
                <div className="lg:col-span-3 space-y-4">
                  <span className="inline-flex items-center gap-1.5 bg-red-500/10 text-red-400 px-3 py-1 rounded-full text-xs font-bold tracking-wider uppercase border border-red-500/20">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{t.tagline}</span>
                  </span>

                  <h2 className="text-3xl lg:text-5xl font-black tracking-tight leading-tight">
                    {lang === "bn" ? (
                      <>
                        <span className="text-red-500 text-shadow">এক ব্যাগ রক্ত,</span> <br />
                        একটি জীবন বাঁচায়!
                      </>
                    ) : (
                      "One Bag of Blood Saving One Beautiful Life!"
                    )}
                  </h2>

                  <p className="text-gray-400 text-xs lg:text-sm max-w-lg leading-relaxed">
                    {t.subSlogan}
                  </p>

                  <div className="flex flex-wrap gap-3 pt-2">
                    <button
                      type="button"
                      id="hero-find-donor"
                      onClick={() => { setActiveTab("search"); performSearch(); }}
                      className="bg-red-650 hover:bg-red-700 text-white font-extrabold text-xs px-6 py-3.5 rounded-xl shadow-lg shadow-red-500/20 transition-all flex items-center gap-2"
                    >
                      <Search className="w-4 h-4 text-white" />
                      <span>{isEnglish ? "Find Nearby Donors" : "নিকটস্থ রক্তদাতা খুঁজুন"}</span>
                    </button>

                    <button
                      type="button"
                      id="hero-request-blood"
                      onClick={() => setShowAssignRequestModal(true)}
                      className="bg-white/10 hover:bg-white/15 text-white font-bold text-xs px-6 py-3.5 rounded-xl border border-white/10 hover:border-white/20 transition-all flex items-center gap-2"
                    >
                      <Plus className="w-4 h-4 text-white" />
                      <span>{t.emergencyTitle}</span>
                    </button>
                  </div>
                </div>

                {/* Right Interactive statistics indicators */}
                <div className="lg:col-span-2 bg-[#1f293d]/50 p-6 rounded-2xl border border-gray-800 backdrop-blur-sm shadow-xl" id="hero-stats">
                  <h3 className="font-extrabold text-xs text-red-500 uppercase tracking-widest mb-4">
                    {isEnglish ? "Live Network Stats (Bangladesh)" : "রক্তসেতু নেটওয়ার্ক রিয়েল টাইম স্ট্যাটিস্টিকস"}
                  </h3>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-[#121824]/50 p-3.5 rounded-xl border border-gray-900">
                      <p className="text-[10px] text-gray-400 font-bold uppercase">{isEnglish ? "Total Donors" : "মোট রক্তদাতা"}</p>
                      <h4 className="text-xl font-black text-white mt-1 font-mono">{globalStats.totalDonors}</h4>
                    </div>

                    <div className="bg-[#121824]/50 p-3.5 rounded-xl border border-gray-900">
                      <p className="text-[10px] text-gray-400 font-bold uppercase">{isEnglish ? "Active Now" : "উপলব্ধ ডোনার"}</p>
                      <h4 className="text-xl font-black text-emerald-400 mt-1 font-mono">{globalStats.activeDonors}</h4>
                    </div>

                    <div className="bg-[#121824]/50 p-3.5 rounded-xl border border-gray-900">
                      <p className="text-[10px] text-gray-400 font-bold uppercase">{isEnglish ? "Active Requests" : "রানিং আবেদন"}</p>
                      <h4 className="text-xl font-black text-pink-400 mt-1 font-mono">{globalStats.totalRequests}</h4>
                    </div>

                    <div className="bg-[#121824]/50 p-3.5 rounded-xl border border-gray-900">
                      <p className="text-[10px] text-gray-400 font-bold uppercase">{isEnglish ? "Lives Saved" : "বাঁচানো প্রাণ"}</p>
                      <h4 className="text-xl font-black text-purple-400 mt-1 font-mono">{globalStats.livesSaved || 135}</h4>
                    </div>
                  </div>
                </div>

              </div>
            </div>

            {/* Quick action grid blocks */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6" id="quick-action-bento">
              
              {/* Digital Donor Card Panel rendering */}
              <div className="md:col-span-1">
                <DigitalDonorCard 
                  isEnglish={isEnglish} 
                  currentUser={sessionUser} 
                  onProfileUpdate={(updatedUser) => {
                    setSessionUser(updatedUser);
                    refreshCoreDatabase();
                  }}
                />
              </div>

              {/* Donor Eligibility Calculator panel */}
              <div className="md:col-span-2">
                <DonorEligibility isEnglish={isEnglish} />
              </div>

            </div>

            {/* Integrated Map View Proximity Radar */}
            <div className="grid grid-cols-1 gap-6" id="home-radar-map">
              <MapGrid 
                isEnglish={isEnglish}
                donors={users}
                currentDistrict="Dhaka"
                currentUpazila="All Areas"
                onCallDonor={handleCallOptionTrigger}
                onChatWithDonor={(d) => openChatRoom(`direct_${sessionUser?.id || "guest"}_${d.id}`, d.name)}
              />
            </div>

          </div>
        )}

        {activeTab === "search" && (
          <div className="space-y-6" id="search-view-viewport">
            
            {/* Filters panel */}
            <div className="bg-white/95 rounded-2xl p-5 shadow-xl border border-red-50" id="search-filters-panel">
              <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Search className="w-5 h-5 text-red-650" />
                <span>{t.searchTitle}</span>
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-3 md:grid-cols-4 gap-4 items-end text-xs font-semibold">
                
                {/* Blood Group */}
                <div>
                  <label className="block text-gray-600 font-medium mb-1.5">{t.groupLabel}</label>
                  <select
                    value={filterGroup}
                    id="filter-group-select"
                    onChange={(e) => setFilterGroup(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg p-2.5 text-xs text-gray-800"
                  >
                    <option value="সব">{isEnglish ? "All Groups" : "সব গ্রুপ"}</option>
                    {BLOOD_GROUPS.map(g => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </select>
                </div>

                {/* District */}
                <div>
                  <label className="block text-gray-600 font-medium mb-1.5">{t.districtLabel}</label>
                  <select
                    value={filterDistrict}
                    id="filter-district-select"
                    onChange={(e) => handleDistrictChange(e.target.value, setFilterDistrict, setFilterUpazila)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg p-2.5 text-xs text-gray-800"
                  >
                    <option value="সব">{isEnglish ? "All Districts" : "সব জেলা"}</option>
                    {BANGLADESH_DISTRICTS.map(d => (
                      <option key={d.id} value={d.name}>{d.name}</option>
                    ))}
                  </select>
                </div>

                {/* Upazila */}
                <div>
                  <label className="block text-gray-600 font-medium mb-1.5">{t.upazilaLabel}</label>
                  <select
                    value={filterUpazila}
                    id="filter-upazila-select"
                    disabled={filterDistrict === "সব"}
                    onChange={(e) => setFilterUpazila(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg p-2.5 text-xs text-gray-800 disabled:opacity-50"
                  >
                    <option value="সব">{isEnglish ? "All Upazilas" : "সব উপজেলা"}</option>
                    {getUpazilasForDistrict(filterDistrict).map(up => (
                      <option key={up} value={up}>{up}</option>
                    ))}
                  </select>
                </div>

                {/* Available checkbox filter and trigger button */}
                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-2 cursor-pointer text-gray-600 py-2">
                    <input
                      type="checkbox"
                      id="filter-avail-checkbox"
                      checked={filterAvailable}
                      onChange={(e) => setFilterAvailable(e.target.checked)}
                      className="accent-red-500 w-4 h-4 rounded"
                    />
                    <span>{t.availableNow}</span>
                  </label>

                  <button
                    type="button"
                    id="btn-perform-filter"
                    onClick={performSearch}
                    className="flex-1 bg-red-650 hover:bg-red-700 text-white font-bold py-2.5 px-4 rounded-lg shadow-md shadow-red-100 transition-all text-center shrink-0"
                  >
                    {t.searchBtn}
                  </button>
                </div>

              </div>
            </div>

            {/* Smart Search results lists directory cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6" id="search-results-directory">
              {searchedDonors.map((d) => (
                <div
                  key={d.id}
                  id={`donor-card-item-${d.id}`}
                  className="bg-white/95 rounded-2xl p-5 shadow-md border hover:border-red-200 transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        {d.avatar ? (
                          <img 
                            src={d.avatar} 
                            alt={d.name} 
                            className="w-10 h-10 rounded-full object-cover border border-rose-500/30 shadow-sm shrink-0 bg-slate-800"
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <div className="w-10 h-10 bg-red-50 text-red-650 rounded-full flex items-center justify-center font-extrabold text-sm border border-red-100 shrink-0">
                            {d.bloodGroup}
                          </div>
                        )}
                        <div className="min-w-0">
                          <h4 className="font-bold text-gray-900 text-xs flex items-center gap-1.5 truncate">
                            <span>{d.name}</span>
                            {d.isVerified && <ShieldCheck className="w-3.5 h-3.5 text-blue-500 fill-blue-50 shrink-0" />}
                          </h4>
                          <span className="text-[10px] text-gray-400 font-medium block">★ {d.rating} Rating • Level {Math.floor((d.points || 100) / 100)}</span>
                        </div>
                      </div>

                      <span className={`inline-block px-2 py-0.5 rounded-full text-[9px] font-bold ${
                        d.isAvailable ? "bg-emerald-50 text-emerald-700 border border-emerald-100" : "bg-gray-150 text-gray-500"
                      }`}>
                        {d.isAvailable ? (isEnglish ? "Available" : "উপলব্ধ") : (isEnglish ? "Busy" : "ছুটিতে")}
                      </span>
                    </div>

                    <div className="space-y-1.5 mt-4 text-[11px] text-gray-500 border-t border-gray-100 pt-3">
                      <p className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-gray-400" />
                        <span className="font-semibold text-gray-800">{d.district} জোন - {d.upazila}</span>
                      </p>
                      
                      {d.lastDonationDate && (
                        <p>
                          {t.lastDonated}: <span className="font-bold text-gray-700">{d.lastDonationDate}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 mt-5">
                    <button
                      type="button"
                      id={`btn-call-donor-${d.id}`}
                      onClick={() => handleCallOptionTrigger(d.phone)}
                      className="py-1.5 rounded-xl border border-gray-200 hover:bg-gray-50 text-gray-750 font-bold text-[11px] flex justify-center items-center gap-1 transition-all"
                    >
                      <Phone className="w-3.5 h-3.5 text-red-500" />
                      <span>{t.callBtn}</span>
                    </button>
                    
                    <button
                      type="button"
                      id={`btn-chat-donor-${d.id}`}
                      onClick={() => openChatRoom(`direct_${sessionUser?.id || "guest"}_${d.id}`, d.name)}
                      className="py-1.5 rounded-xl bg-red-650 hover:bg-red-700 text-white font-extrabold text-[11px] flex justify-center items-center gap-1 transition-all shadow shadow-red-100"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>{t.chatBtn}</span>
                    </button>
                  </div>
                </div>
              ))}
              
              {searchedDonors.length === 0 && (
                <div className="col-span-full py-16 text-center bg-white rounded-2xl p-6 border shadow-inner">
                  <p className="text-gray-400 text-xs">
                    {isEnglish ? "No matching donor found. Try expanding districts filtering options." : "উক্ত ফিল্টার অনুযায়ী কোনো রক্তদাতা খুঁজে পাওয়া যায়নি। জেলা বা গ্রুপ মডিফাই করে পুনরায় চেষ্টা করুন।"}
                  </p>
                </div>
              )}
            </div>

          </div>
        )}

        {activeTab === "requests" && (
          <div className="space-y-8" id="requests-view-viewport">
            
            {/* Header statistics block */}
            <div className="bg-white/95 rounded-2xl p-5 shadow-xl border border-red-50 flex flex-col md:flex-row md:items-center justify-between gap-4" id="emergency-requests-feed-header">
              <div>
                <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                  <AlertOctagon className="w-5 h-5 text-red-600 animate-pulse" />
                  <span>{t.activeRequests}</span>
                </h2>
                <p className="text-gray-500 text-xs mt-0.5">
                  {isEnglish ? "Below list represents real needs submitted by patient families" : "বাংলাদেশে বিভিন্ন হাসপাতালে এই মুহূর্তে রক্তের জন্য করা জরুরি আবেদনসমূহ"}
                </p>
              </div>

              <div className="flex gap-2 shrink-0">
                <button
                  type="button"
                  id="btn-trigger-request-modal"
                  onClick={() => setShowAssignRequestModal(true)}
                  className="bg-red-600 hover:bg-red-750 text-white font-bold py-2.5 px-5 rounded-xl text-xs transition-shadow shadow-md shadow-red-100 flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  <span>{isEnglish ? "Submit New Blood Request" : "জরুরি রক্ত আবেদন করুন"}</span>
                </button>
              </div>
            </div>

            {/* AI match analyst modal block display if present */}
            {matchingRequest && (
              <div className="bg-purple-50/55 rounded-2xl p-5 border border-purple-250 shadow-xl" id="ai-matching-view">
                <div className="flex items-center justify-between gap-4 border-b pb-3 mb-4">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-purple-600 animate-bounce" />
                    <h3 className="font-extrabold text-gray-900 text-sm">
                      {isEnglish ? "AI Matching Engine Insights" : "রক্তসেতু কৃত্রিম বুদ্ধিমত্তা (AI) ম্যাচিং ইঞ্জিন"}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => { setMatchingRequest(null); setAiMatchingResult(null); }}
                    className="p-1 hover:bg-purple-100 text-purple-700 rounded-lg"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {loadingAiMatch ? (
                  <p className="text-xs text-purple-700 animate-pulse text-center py-6">
                    {isEnglish ? "Evaluating surrounding donors availability models..." : "গাণিতিক দূরত্ব ও জ্যামিতিক রক্ত-সামঞ্জস্য লেভেল বিশ্লেষণ করছে..."}
                  </p>
                ) : aiMatchingResult ? (
                  <div className="space-y-4">
                    <div className="bg-white rounded-xl p-3.5 border border-purple-100">
                      <p className="text-gray-700 font-medium text-xs leading-relaxed">{aiMatchingResult.aiSummary}</p>
                      
                      {aiMatchingResult.expertTip && (
                        <div className="mt-3 bg-red-50 text-red-800 p-2.5 rounded text-[11px] font-bold border border-red-100">
                          {aiMatchingResult.expertTip}
                        </div>
                      )}
                    </div>

                    <div className="space-y-2">
                      <h4 className="text-[11px] font-bold text-purple-800 uppercase tracking-wider pl-1">
                        {isEnglish ? "Highest Proximity Match Profiles" : "সবচেয়ে উপযুক্ত এবং সামঞ্জস্যপূর্ণ রক্তদাতাদের তালিকা"}
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {aiMatchingResult.matches.map((match) => {
                          const donor = users.find(u => u.id === match.donorId);
                          if (!donor) return null;
                          return (
                            <div key={match.donorId} className="bg-white rounded-xl p-3 border border-purple-100 flex items-center justify-between gap-3">
                              <div className="overflow-hidden">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <h5 className="font-bold text-gray-950 text-xs">{donor.name}</h5>
                                  <span className="bg-purple-100 text-purple-800 font-bold font-mono text-[9px] px-1 rounded">{match.score}% ম্যাচ</span>
                                </div>
                                <p className="text-[10px] text-gray-500 mt-0.5 truncate">{match.suitability}</p>
                              </div>

                              <button
                                type="button"
                                onClick={() => handleCallOptionTrigger(donor.phone)}
                                className="bg-red-50 hover:bg-red-100 text-red-700 px-2.5 py-1 rounded-lg text-[10px] font-bold border border-red-100 transition-all shrink-0"
                              >
                                {isEnglish ? "Call match" : "কল দিন"}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-red-500 text-center py-4">AI matching error occurred.</p>
                )}
              </div>
            )}

            {/* List requests feed */}
            <div className="grid grid-cols-1 gap-6" id="requests-list-viewport">
              {requests.map((r) => {
                const bagsCollectedPercent = Math.min(100, Math.round(((r.collectedBags || 0) * 100) / (r.requiredBags || 1)));
                
                return (
                  <div
                    key={r.id}
                    id={`req-feed-item-${r.id}`}
                    className="bg-white/95 rounded-2xl p-6 shadow-md border hover:border-red-200 transition-all grid grid-cols-1 lg:grid-cols-4 gap-6 items-center"
                  >
                    
                    {/* Urgency Badge and patient core details */}
                    <div className="lg:col-span-1 space-y-2.5">
                      <div className="flex items-center gap-2">
                        <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${
                          r.urgency === 'emergency' 
                            ? 'bg-rose-100 text-rose-700' 
                            : r.urgency === 'critical' 
                              ? 'bg-amber-100 text-amber-800' 
                              : 'bg-blue-105 text-blue-700'
                        }`}>
                          {r.urgency === 'emergency' ? (isEnglish ? "🚨 EMERGENCY" : "🚨 অত্যন্ত জরুরি") : r.urgency === 'critical' ? (isEnglish ? "⚠️ CRITICAL" : "⚠️ জরুরি") : (isEnglish ? "ℹ️ GENERAL" : "ℹ️ সাধারণ")}
                        </span>

                        <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                          r.status === 'completed'
                            ? 'bg-emerald-50 text-emerald-800'
                            : 'bg-red-50 text-red-800'
                        }`}>
                          {r.status === 'completed' ? (isEnglish ? "Supplied" : "রক্ত সংগৃহীত") : (isEnglish ? "Active Request" : "রক্ত প্রয়োজন")}
                        </span>
                      </div>

                      <div>
                        <h3 className="font-extrabold text-gray-950 text-xs">{isEnglish ? "Patient: " : "রোগীর নাম: "} <span className="text-gray-900 font-black">{r.patientName}</span></h3>
                        <p className="text-gray-400 text-[10px] mt-0.5">{isEnglish ? "Submitted: " : "আবেদনকাল: "}{new Date(r.createdAt || "").toLocaleDateString()}</p>
                      </div>
                    </div>

                    {/* Hospital & Location Details block */}
                    <div className="lg:col-span-1 space-y-1.5 text-xs text-gray-700 font-medium">
                      <p className="flex items-center gap-1.5">
                        <MapPin className="w-4 h-4 text-gray-400 shrink-0" />
                        <span className="truncate">{r.hospitalName}</span>
                      </p>
                      <p className="flex items-center gap-1.5 text-gray-500 text-[11px]">
                        <Navigation className="w-3.5 h-3.5 text-red-500" />
                        <span>{r.district} - {r.upazila}</span>
                      </p>
                    </div>

                    {/* Progress tracking bars collection */}
                    <div className="lg:col-span-1 space-y-2">
                      <div className="flex justify-between text-xs font-semibold">
                        <span className="text-gray-600">{isEnglish ? "Collection status:" : "মজুদ অগ্রগতি:"}</span>
                        <span className="text-red-650">{r.collectedBags} / {r.requiredBags} {isEnglish ? "Bags" : "ব্যাগ"}</span>
                      </div>

                      {/* Bar indicator */}
                      <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                        <div 
                          className="bg-red-500 h-full rounded-full transition-all duration-500" 
                          style={{ width: `${bagsCollectedPercent}%` }}
                        ></div>
                      </div>

                      <div className="flex justify-between text-[10px] text-gray-450 font-bold font-mono">
                        <span>{bagsCollectedPercent}% {isEnglish ? "Filled" : "সম্পন্ন"}</span>
                        <span>{isEnglish ? "Target:" : "তারিখ:"} {r.neededDate}</span>
                      </div>
                    </div>

                    {/* Action buttons matching click triggers */}
                    <div className="lg:col-span-1 flex flex-col gap-2">
                      <div className="flex gap-2">
                        <button
                          type="button"
                          id={`btn-match-${r.id}`}
                          onClick={() => triggerAiMatching(r)}
                          className="flex-1 bg-purple-50 hover:bg-purple-100 text-purple-700 py-2 rounded-xl text-[11px] font-black tracking-normal transition-all border border-purple-200 flex items-center justify-center gap-1.5 shadow-sm"
                        >
                          <Sparkles className="w-3.5 h-3.5 text-purple-600 animate-spin-slow" />
                          <span>{isEnglish ? "Explore AI Match" : "এআই ম্যাচিং"}</span>
                        </button>

                        <button
                          type="button"
                          id={`btn-chat-req-${r.id}`}
                          onClick={() => openChatRoom(r.id, `${r.patientName} (স্বজন)`)}
                          className="p-2 bg-gray-55 hover:bg-gray-105 text-gray-700 rounded-xl border border-gray-200 transition-all"
                          title="Chat with Patient Relations"
                        >
                          <MessageSquare className="w-4 h-4 text-gray-500" />
                        </button>
                      </div>

                      {r.status !== "completed" && (
                        <button
                          type="button"
                          id={`btn-add-collected-bag-${r.id}`}
                          onClick={() => incrementCollectedProgress(r.id)}
                          className="w-full bg-red-600 hover:bg-red-700 text-white font-extrabold py-2 rounded-xl text-[11px] transition-all flex items-center justify-center gap-1 shadow shadow-red-100"
                        >
                          <span>❤️ {isEnglish ? "+1 Bag Collected" : "+১ ব্যাগ রক্তদান সফল"}</span>
                        </button>
                      )}
                    </div>

                  </div>
                );
              })}

              {requests.length === 0 && (
                <div className="text-center py-16 bg-white rounded-2xl border shadow-inner text-xs text-gray-400">
                  {isEnglish ? "No active emergency requests found." : "নির্ধারিত জোন সমূহে কোনো রক্তের আবেদন পাওয়া যায়নি।"}
                </div>
              )}
            </div>

          </div>
        )}

        {activeTab === "map" && (
          <div className="space-y-6" id="map-view-viewport">
            <MapGrid 
              isEnglish={isEnglish}
              donors={users}
              currentDistrict="সব"
              currentUpazila="সব জোন"
              onCallDonor={handleCallOptionTrigger}
              onChatWithDonor={(d) => openChatRoom(`direct_${sessionUser?.id || "guest"}_${d.id}`, d.name)}
            />
          </div>
        )}

        {activeTab === "bloodbank" && (
          <div className="space-y-8" id="bloodbank-view-viewport">
            <BloodBankPanel 
              isEnglish={isEnglish}
              stocks={stocks}
              onUpdateStock={handleUpdateBloodStock}
            />

            {/* AI Predictions analytics wrapper block */}
            <AiPredictionPanel isEnglish={isEnglish} />
          </div>
        )}

        {activeTab === "volunteers" && (
          <div className="space-y-6" id="volunteers-view-viewport">
            <VolunteerCorner 
              isEnglish={isEnglish}
              teams={teams}
              onCompleteTask={handleCompleteVolunteerTeamTask}
              onCreateTeam={handleCreateVolunteerTeam}
            />
          </div>
        )}

        {activeTab === "blog" && (
          <div className="space-y-8 animate-fade-in" id="blog-view-viewport">
            <div className="bg-white/95 rounded-2xl p-5 shadow-xl border border-red-50 flex justify-between items-center" id="blog-feed-header">
              <div>
                <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-red-600" />
                  <span>{isEnglish ? "Blood Awareness & Health Stories" : "সচেতনতামূলক নলেজ বেজ ও স্বাস্থ্য ব্লগ"}</span>
                </h2>
                <p className="text-gray-500 text-xs mt-0.5">
                  {isEnglish ? "Read guides written by health advisors about blood donation benefits" : "নিরাপদ রক্তদান নির্দেশিকা ও রক্তসেবীদের চমৎকার সব অনুপ্রেরণামূলক অভিজ্ঞতা কথা ও পোস্ট সমূহ"}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8" id="blog-articles-grid">
              {posts.map((post) => (
                <div
                  key={post.id}
                  id={`post-blog-card-${post.id}`}
                  className="bg-white rounded-2xl p-6 shadow-md border hover:border-red-200 transition-all flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <span className="inline-block px-2.5 py-0.5 bg-red-50 text-red-700 text-[10px] font-bold uppercase rounded-md tracking-wider">
                      {post.category === 'awareness' ? (isEnglish ? "Awareness" : "সচেতনতা") : post.category === 'story' ? (isEnglish ? "Story" : "অভিজ্ঞতা") : (isEnglish ? "Guide" : "নির্দেশিকা")}
                    </span>

                    <h3 className="font-extrabold text-gray-950 text-sm leading-tight hover:text-red-650 cursor-pointer">
                      {post.title}
                    </h3>

                    <p className="text-gray-650 text-xs leading-relaxed whitespace-pre-wrap truncate duration-200 line-clamp-3">
                      {post.content}
                    </p>
                  </div>

                  <div className="flex justify-between items-center border-t border-gray-100 pt-4 mt-5 text-xs text-gray-550">
                    <div>
                      <p className="font-bold text-gray-900 text-[11px]">{post.authorName}</p>
                      <p className="text-[9px] text-gray-400 font-medium">{post.authorRole}</p>
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        id={`btn-like-post-${post.id}`}
                        onClick={async () => {
                          const res = await fetch(`/api/forum/posts/${post.id}/like`, { method: "POST" });
                          const data = await res.json();
                          if (data.success) {
                            setPosts(prev => prev.map(p => p.id === post.id ? { ...p, likes: d => d.likes + 1 } : p));
                            refreshCoreDatabase();
                          }
                        }}
                        className="py-1 px-3 bg-gray-50 rounded-lg hover:bg-red-50 text-[11px] font-bold border flex items-center gap-1 hover:text-red-600 transition-all"
                      >
                        <span>👍</span>
                        <span>{post.likes} {isEnglish ? "Likes" : "পছন্দ"}</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "admin" && (
          <div className="space-y-6" id="admin-view-viewport">
            <AdminDashboard 
              isEnglish={isEnglish}
              users={users}
              requests={requests}
              stocks={stocks}
              stats={globalStats}
              onVerifyUser={handleVerifyUser}
              onDeleteRequest={handleDeleteRequest}
              onUpdateUserAvailable={handleUpdateAvailability}
            />
          </div>
        )}

      </main>

      {/* 5. Custom Floating AI Bengali companion Voice Assistant Drawer */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end" id="voice-assistant-floating-bubble">
        
        {/* Expanded Voice Chat UI Interface */}
        {showVoiceAssistant && (
          <div className="bg-[#121824] text-white rounded-2xl p-4 shadow-2xl border border-gray-800 w-[300px] mb-3 select-none flex flex-col justify-between" id="voice-assistant-card">
            <div className="flex items-center justify-between border-b border-gray-800 pb-2.5 mb-3">
              <div className="flex items-center gap-2">
                <Volume2 className="w-5 h-5 text-purple-400 animate-pulse" />
                <div>
                  <h4 className="font-bold text-xs">{isEnglish ? "AI Voice Assistant" : "রক্তসেতু ভয়েস অ্যাসিস্ট্যান্ট"}</h4>
                  <p className="text-[8px] text-purple-400 tracking-wider">RoktoSetu Gemini-v3.5</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowVoiceAssistant(false)}
                className="text-gray-400 hover:text-white p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Chat dialogue stream */}
            <div className="max-h-[160px] overflow-y-auto space-y-2 mb-3 text-[11px] leading-relaxed pr-1" id="voice-assistant-log">
              {voiceMessages.map((v, index) => (
                <div key={index} className={`p-2 rounded-lg ${v.sender === 'user' ? 'bg-[#1f293d] ml-6' : 'bg-purple-950/40 mr-6 text-purple-100 border border-purple-900/30'}`}>
                  {v.text}
                </div>
              ))}
              {voiceLoading && (
                <p className="text-[10px] text-purple-400 animate-pulse">জেমিনি রক্তসেতু উত্তর প্রস্তুত করছে...</p>
              )}
            </div>

            {/* Sample quick tags */}
            <div className="flex flex-wrap gap-1 mb-3 text-[9px] font-medium" id="voice-assistant-quick-tags">
              <button
                type="button"
                onClick={() => setVoiceInput("ও পজিটিভ রক্ত কে কে দিতে পারবে")}
                className="bg-[#1f293d] hover:bg-gray-800 px-1.5 py-0.5 rounded text-gray-300"
              >
                "কে কে ও রক্ত দিতে পারবে"
              </button>
              <button
                type="button"
                onClick={() => setVoiceInput("রক্ত দেওয়ার বয়স কত")}
                className="bg-[#1f293d] hover:bg-gray-800 px-1.5 py-0.5 rounded text-gray-300"
              >
                "রক্ত দেওয়ার বয়স কত"
              </button>
              <button
                type="button"
                onClick={() => setVoiceInput("ডেঙ্গ হলে রক্তদান কি করা যায়")}
                className="bg-[#1f293d] hover:bg-gray-800 px-1.5 py-0.5 rounded text-gray-300"
              >
                "ডেঙ্গু হলে রক্তদান"
              </button>
            </div>

            {/* Form messaging input slots */}
            <form onSubmit={handleVoiceQuestionSubmit} className="flex gap-1.5 pt-2 border-t border-gray-800" id="voice-form">
              <input
                type="text"
                value={voiceInput}
                onChange={(e) => setVoiceInput(e.target.value)}
                placeholder={isEnglish ? "Type or say question..." : "এখানে ভয়েস প্রশ্ন লিখুন..."}
                className="flex-1 bg-[#1f293d] text-white py-1.5 px-2.5 rounded-lg text-xs placeholder-gray-500 focus:outline-none"
              />
              <button
                type="submit"
                className="p-1 px-2.5 bg-purple-600 rounded-lg hover:bg-purple-700 text-white transition-all text-xs flex justify-center items-center"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        )}

        <button
          type="button"
          id="btn-trigger-voice"
          onClick={() => setShowVoiceAssistant(!showVoiceAssistant)}
          className="w-14 h-14 bg-gradient-to-r from-purple-600 to-indigo-700 rounded-full flex items-center justify-center text-white shadow-2xl hover:scale-105 transition-all z-50 border border-purple-500/20"
          title="Ask AI Companion"
        >
          <Mic className="w-6 h-6 text-white animate-pulse" />
        </button>
      </div>

      {/* 6. Dynamic Chatroom Modal panel display if present */}
      {showChatModal && activeChatChannelId && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-3xl overflow-hidden relative shadow-2xl" id="chat-modal-content">
            <button
              onClick={() => setShowChatModal(false)}
              className="absolute right-4 top-4 bg-gray-100 hover:bg-gray-250 p-1.5 rounded-full z-10"
              title="Close chatroom"
            >
              <X className="w-4 h-4 text-gray-900" />
            </button>
            
            <LiveChatRoom 
              isEnglish={isEnglish}
              channelId={activeChatChannelId}
              senderId={sessionUser?.id || "guest"}
              senderName={sessionUser?.name || "রক্তসেতু রিসিভার"}
              senderRole={sessionUser?.role === 'donor' ? 'রক্তদাতা' : 'রক্তকর্মী'}
              messages={chatMessages}
              onSendMessage={handleSendMessage}
            />
          </div>
        </div>
      )}

      {/* 7. Auth Dialog Modal box panel (Sign In / Register) */}
      {showAuthModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-md p-6 shadow-2xl relative" id="auth-modal-content">
            <button
              onClick={() => setShowAuthModal(false)}
              className="absolute right-4 top-4 bg-gray-50 hover:bg-gray-150 p-1.5 rounded-full"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex bg-gray-100 p-1 rounded-xl mb-6 text-xs font-semibold" id="auth-toggle-tab">
              <button
                type="button"
                onClick={() => setAuthMode("login")}
                className={`flex-1 py-2 text-center rounded-lg transition-all ${authMode === 'login' ? 'bg-white shadow text-gray-950' : 'text-gray-500'}`}
              >
                {isEnglish ? "Sign In" : "লগইন এন্ট্রি"}
              </button>
              <button
                type="button"
                onClick={() => setAuthMode("register")}
                className={`flex-1 py-2 text-center rounded-lg transition-all ${authMode === 'register' ? 'bg-white shadow text-gray-950' : 'text-gray-500'}`}
              >
                {isEnglish ? "Register" : "রক্তদাতা রেজিস্ট্রেশন"}
              </button>
            </div>

            {authError && (
              <p className="bg-red-50 border border-red-250 text-red-700 p-2.5 rounded-lg text-xs mb-3 text-center font-semibold">
                ⚠️ {authError}
              </p>
            )}

            {authMode === "login" ? (
              <form onSubmit={executeLogin} className="space-y-4" id="login-auth-form">
                <div>
                  <label className="block text-gray-600 text-xs font-medium mb-1" htmlFor="input-login-phone">
                    {isEnglish ? "Mobile Number" : "মোবাইল নম্বর"}
                  </label>
                  <input
                    type="tel"
                    id="input-login-phone"
                    required
                    value={loginPhone}
                    onChange={(e) => setLoginPhone(e.target.value)}
                    placeholder="e.g. 01712345678"
                    className="w-full bg-gray-50 border border-gray-250 rounded-lg p-2.5 text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-red-100 focus:bg-white"
                  />
                </div>

                <button
                  type="submit"
                  id="btn-login-submit"
                  className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-2.5 rounded-xl text-xs transition-shadow shadow-md shadow-red-100"
                >
                  {isEnglish ? "Request & Verify One-Time OTP" : "সরাসরি লগইন পাসওয়ার্ড বা ওটিপি অনুমোদন করুন"}
                </button>

                {/* Quick explore options indicators */}
                <div className="border-t pt-4 space-y-2">
                  <p className="text-[10px] text-gray-400 font-bold uppercase text-center mb-1">{isEnglish ? "Quick Explorer Modes" : "দ্রুত এন্ট্রি মোড (একটি ক্লিক করুন)"}</p>
                  <div className="grid grid-cols-2 gap-2 text-[10px] font-bold">
                    <button
                      type="button"
                      onClick={() => quickSignInAs("donor", "তানভীর রহমান (রক্তদাতা)", "O+")}
                      className="p-2 border rounded-lg bg-gray-50 hover:bg-gray-100 text-gray-700 truncate"
                    >
                      👤 রক্তদাতা (O+)
                    </button>
                    <button
                      type="button"
                      onClick={() => quickSignInAs("volunteer", "শেফালী খাতুন (স্বেচ্ছাসেবক)", "B+")}
                      className="p-2 border rounded-lg bg-gray-50 hover:bg-gray-100 text-gray-700 truncate"
                    >
                      🛡️ স্বেচ্ছাসেবক
                    </button>
                    <button
                      type="button"
                      onClick={() => quickSignInAs("admin", "রক্তসেতু অ্যাডমিন", "AB+")}
                      className="p-2 border rounded-lg col-span-2 bg-[#121824] hover:bg-gray-800 text-white truncate"
                    >
                      ⚡ অ্যাডমিন প্যানেল প্রবেশ
                    </button>
                  </div>
                </div>

              </form>
            ) : (
              <form onSubmit={executeRegister} className="space-y-3 max-h-[380px] overflow-y-auto pr-1" id="register-auth-form">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-gray-650 text-[10px] font-bold mb-1">{isEnglish ? "Full Name" : "রক্তদাতার পুরো নাম *"}</label>
                    <input
                      type="text"
                      required
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      placeholder="নাম"
                      className="w-full bg-gray-50 border rounded-lg p-2 text-xs focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-655 text-[10px] font-bold mb-1">{isEnglish ? "Mobile Number" : "মোবাইল নম্বর *"}</label>
                    <input
                      type="tel"
                      required
                      value={regPhone}
                      onChange={(e) => setRegPhone(e.target.value)}
                      placeholder="01711XXXXXX"
                      className="w-full bg-gray-50 border rounded-lg p-2 text-xs focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-gray-655 text-[10px] font-bold mb-1">{isEnglish ? "Blood Group" : "রক্তের গ্রুপ *"}</label>
                    <select
                      value={regGroup}
                      onChange={(e) => setRegGroup(e.target.value)}
                      className="w-full bg-gray-50 border rounded-lg p-2 text-xs"
                    >
                      {BLOOD_GROUPS.map(g => (
                        <option key={g} value={g}>{g}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-gray-655 text-[10px] font-bold mb-1">{isEnglish ? "NID (Optional)" : "জাতীয় পরিচয়পত্র (NID)"}</label>
                    <input
                      type="text"
                      value={regNid}
                      onChange={(e) => setRegNid(e.target.value)}
                      placeholder="NID নম্বর"
                      className="w-full bg-gray-50 border rounded-lg p-2 text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-gray-655 text-[10px] font-bold mb-1">{isEnglish ? "District" : "বর্তমান জেলা *"}</label>
                    <select
                      value={regDistrict}
                      onChange={(e) => handleDistrictChange(e.target.value, setRegDistrict, setRegUpazila)}
                      className="w-full bg-gray-50 border rounded-lg p-2 text-xs"
                    >
                      {BANGLADESH_DISTRICTS.map(d => (
                        <option key={d.id} value={d.name}>{d.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-gray-655 text-[10px] font-bold mb-1">{isEnglish ? "Upazila" : "থানা / উপজেলা *"}</label>
                    <select
                      value={regUpazila}
                      onChange={(e) => setRegUpazila(e.target.value)}
                      className="w-full bg-gray-50 border rounded-lg p-2 text-xs"
                    >
                      {getUpazilasForDistrict(regDistrict).map(up => (
                        <option key={up} value={up}>{up}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-gray-655 text-[10px] font-bold mb-1">{isEnglish ? "Gender" : "লিঙ্গ"}</label>
                    <select
                      value={regGender}
                      onChange={(e) => setRegGender(e.target.value)}
                      className="w-full bg-gray-50 border rounded-lg p-2 text-xs"
                    >
                      <option value="পুরুষ">{isEnglish ? "Male" : "পুরুষ"}</option>
                      <option value="মহিলা">{isEnglish ? "Female" : "মহিলা"}</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-gray-655 text-[10px] font-bold mb-1">{isEnglish ? "BirthDate" : "জন্মদিন"}</label>
                    <input
                      type="date"
                      value={regDate}
                      onChange={(e) => setRegDate(e.target.value)}
                      className="w-full bg-gray-50 border rounded-lg p-2 text-xs focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-655 text-[10px] font-bold mb-1">{isEnglish ? "Weight" : "ওজন (কেজি)"}</label>
                    <input
                      type="number"
                      value={regWeight}
                      onChange={(e) => setRegWeight(Number(e.target.value))}
                      className="w-full bg-gray-50 border rounded-lg p-2 text-xs focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-gray-655 text-[10px] font-bold mb-1">{isEnglish ? "Address" : "বিস্তারিত ঠিকানা"}</label>
                  <input
                    type="text"
                    value={regAddress}
                    onChange={(e) => setRegAddress(e.target.value)}
                    placeholder="যেমনঃ বাসা নং ৫, রোড ১০"
                    className="w-full bg-gray-50 border rounded-lg p-2 text-xs focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-gray-655 text-[10px] font-bold mb-1">{isEnglish ? "Profile Photo (Optional)" : "প্রোফাইল ছবি (ঐচ্ছিক)"}</label>
                  <div className="flex items-center gap-3">
                    <label className="flex-1 flex items-center justify-center gap-2 py-2 px-3 border border-dashed rounded-lg bg-gray-50/50 hover:bg-gray-100 border-gray-250 cursor-pointer transition-all text-xs">
                      <Camera className="w-4 h-4 text-red-500" />
                      <span className="font-semibold text-gray-700">
                        {regAvatar ? (isEnglish ? "Selected ✅" : "ছবি যুক্ত হয়েছে ✅") : (isEnglish ? "Upload Photo" : "ছবি যুক্ত করুন")}
                      </span>
                      <input 
                        type="file" 
                        accept="image/*" 
                        className="hidden" 
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const r = new FileReader();
                            r.onload = () => {
                              setRegAvatar(r.result as string);
                            };
                            r.readAsDataURL(file);
                          }
                        }} 
                      />
                    </label>
                    {regAvatar && (
                      <img 
                        src={regAvatar} 
                        alt="nominated portrait" 
                        className="w-9 h-9 rounded-full object-cover border-2 border-red-500/30 shadow shrink-0 bg-slate-800" 
                        referrerPolicy="no-referrer"
                      />
                    )}
                  </div>
                </div>

                <button
                  type="submit"
                  id="btn-register-submit"
                  className="w-full bg-red-650 hover:bg-red-700 text-white font-bold py-2.5 rounded-xl text-xs transition-shadow shadow-md shadow-red-100"
                >
                  {isEnglish ? "Complete Registry" : "ডোনার মেম্বার অ্যাকাউন্ট চূড়ান্ত করুণ"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* 8. Create Emergency Blood Request Form Modal panel display if present */}
      {showAssignRequestModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-lg p-6 shadow-2xl relative" id="assign-request-modal-content">
            <button
              onClick={() => setShowAssignRequestModal(false)}
              className="absolute right-4 top-4 bg-gray-50 hover:bg-gray-150 p-1.5 rounded-full"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-lg font-bold text-gray-900 border-b pb-3 mb-5 flex items-center gap-1.5">
              <span className="w-2.5 h-5 bg-red-600 rounded-full inline-block animate-pulse"></span>
              <span>{isEnglish ? "Form Emergency Blood Request" : "জরুরি রক্তের আবেদন ফরম"}</span>
            </h3>

            {requestFeedback && (
              <p className="bg-red-50 border border-red-200 text-red-700 p-2.5 rounded-xl text-xs mb-3 text-center font-bold">
                {requestFeedback}
              </p>
            )}

            <form onSubmit={handleRequestSubmit} className="space-y-4 max-h-[420px] overflow-y-auto pr-1" id="request-blood-form">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-655 text-xs font-medium mb-1">{isEnglish ? "Patient Name" : "রোগীর নাম *"}</label>
                  <input
                    type="text"
                    required
                    value={newPatient}
                    onChange={(e) => setNewPatient(e.target.value)}
                    placeholder="নাম লিখুন"
                    className="w-full bg-gray-50 border border-gray-250 rounded-lg p-2.5 text-xs text-gray-800"
                  />
                </div>

                <div>
                  <label className="block text-gray-655 text-xs font-medium mb-1">{t.groupLabel} *</label>
                  <select
                    value={newGroup}
                    onChange={(e) => setNewGroup(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-250 rounded-lg p-2.5 text-xs text-gray-850"
                  >
                    {BLOOD_GROUPS.map(g => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-655 text-xs font-medium mb-1">{isEnglish ? "Hospital Name" : "হাসপাতালের নাম *"}</label>
                  <input
                    type="text"
                    required
                    value={newHospital}
                    onChange={(e) => setNewHospital(e.target.value)}
                    placeholder="যেমনঃ ঢাকা মেডিকেল হাসপাতাল"
                    className="w-full bg-gray-50 border border-gray-250 rounded-lg p-2.5 text-xs text-gray-800"
                  />
                </div>

                <div>
                  <label className="block text-gray-655 text-xs font-medium mb-1">{isEnglish ? "Required bags" : "রক্তের পরিমাণ (ব্যাগ) *"}</label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={newBags}
                    onChange={(e) => setNewBags(Number(e.target.value))}
                    className="w-full bg-gray-50 border border-gray-250 rounded-lg p-2.5 text-xs text-gray-800 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-655 text-xs font-medium mb-1">{isEnglish ? "Target Date" : "রক্তদানের শেষ সময় *"}</label>
                  <input
                    type="date"
                    required
                    value={newDateVal}
                    onChange={(e) => setNewDateVal(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-250 rounded-lg p-2.5 text-xs text-gray-850"
                  />
                </div>

                <div>
                  <label className="block text-gray-655 text-xs font-medium mb-1">{isEnglish ? "Emergency Level" : "জরুরিতার মাত্রা *"}</label>
                  <select
                    value={newUrgency}
                    onChange={(e) => setNewUrgency(e.target.value as any)}
                    className="w-full bg-gray-50 border border-gray-250 rounded-lg p-2.5 text-xs text-gray-850"
                  >
                    <option value="general">{isEnglish ? "General" : "সাধারণ"}</option>
                    <option value="critical">{isEnglish ? "Critical" : "জরুরি"}</option>
                    <option value="emergency">{isEnglish ? "Emergency SOS" : "অত্যন্ত জরুরি"}</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-655 text-xs font-medium mb-1">{isEnglish ? "District" : "জেলা *"}</label>
                  <select
                    value={newDistrict}
                    onChange={(e) => handleDistrictChange(e.target.value, setNewDistrict, setNewUpazila)}
                    className="w-full bg-gray-50 border border-gray-250 rounded-lg p-2.5 text-xs text-gray-850"
                  >
                    {BANGLADESH_DISTRICTS.map(d => (
                      <option key={d.id} value={d.name}>{d.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-gray-655 text-xs font-medium mb-1">{isEnglish ? "Upazila" : "উপজেলা *"}</label>
                  <select
                    value={newUpazila}
                    onChange={(e) => setNewUpazila(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-250 rounded-lg p-2.5 text-xs text-gray-850"
                  >
                    {getUpazilasForDistrict(newDistrict).map(up => (
                      <option key={up} value={up}>{up}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-gray-655 text-xs font-medium mb-1">{isEnglish ? "Contact Mobile" : "যোগাযোগের ফোন নম্বর *"}</label>
                <input
                  type="tel"
                  required
                  value={newContact}
                  onChange={(e) => setNewContact(e.target.value)}
                  placeholder="যেমনঃ 01712XXXXXX"
                  className="w-full bg-gray-50 border border-gray-250 rounded-lg p-2.5 text-xs text-gray-800 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-gray-655 text-xs font-medium mb-1">{isEnglish ? "Description / Case notes" : "অন্যান্য বিবরণ বা কেস নোট (যদি থাকে)"}</label>
                <textarea
                  rows={2}
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="যেমনঃ বাইপাস সার্জারির জন্য ৩ ব্যাগ রক্ত প্রয়োজন..."
                  className="w-full bg-gray-50 border border-gray-250 rounded-lg p-3 text-xs text-gray-800 focus:outline-none focus:bg-white"
                ></textarea>
              </div>

              <button
                type="submit"
                id="btn-submit-request"
                className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-2.5 rounded-xl text-xs transition-shadow shadow-md shadow-red-100"
              >
                {t.emergencyTitle}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 9. Minimalist Footer copyright bar */}
      <footer className="bg-gray-900 text-gray-500 py-12 border-t border-gray-800" id="main-footer">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-red-600 rounded-lg flex justify-center items-center font-bold text-white text-xs">র</div>
              <h3 className="font-extrabold text-white text-sm">{t.title}</h3>
            </div>
            <p className="text-xs text-gray-400 leading-relaxed">
              {isEnglish 
                ? "Connecting blood donors and volunteer teams across Bangladesh since 2026. Made with heart to save lives." 
                : "রক্তসেতু বাংলাদেশের সর্ববৃহৎ স্বাধীন সামাজিক ডিজিটাল রক্তদান প্ল্যাটফর্ম। আমাদের একমাত্র লক্ষ্য সময়মত রক্ত সন্ধান সহজ করা।"}
            </p>
          </div>

          <div className="space-y-3 font-semibold text-xs text-gray-300">
            <h4 className="text-xs font-bold text-white uppercase tracking-widest">{isEnglish ? "Quick Navigation" : "দ্রুত নেভিগেশন চার্ট"}</h4>
            <div className="grid grid-cols-2 gap-2">
              <button onClick={() => setActiveTab("home")} className="text-left hover:text-red-500">হোম (Home)</button>
              <button onClick={() => { setActiveTab("search"); performSearch(); }} className="text-left hover:text-red-500">অনুসন্ধান (Find)</button>
              <button onClick={() => setActiveTab("requests")} className="text-left hover:text-red-500">ফিড (Requests)</button>
              <button onClick={() => setActiveTab("map")} className="text-left hover:text-red-500">ম্যাপ (Zones)</button>
              <button onClick={() => setActiveTab("bloodbank")} className="text-left hover:text-red-500">রক্ত ভাণ্ডার (Inventory)</button>
              <button onClick={() => setActiveTab("volunteers")} className="text-left hover:text-red-500">স্বেচ্ছাসেবক (Teams)</button>
            </div>
          </div>

          <div className="space-y-3 text-xs leading-relaxed">
            <h4 className="text-xs font-bold text-white uppercase tracking-widest">{isEnglish ? "Disclaimer" : "আইনি ঘোষণা"}</h4>
            <p className="text-[11px] text-gray-400">
              {isEnglish 
                ? "Donating blood is completely voluntary. Never offer payment in exchange for blood bags. Maintain health checks." 
                : "রক্তদান সম্পূর্ণ বিনিময়হীন ও স্বেচ্ছাসেবী কার্যক্রম। অর্থের বিনিময়ে রক্ত আদান-প্রদান আইনত দণ্ডনীয় অপরাধ। সুস্থ রক্তদানে অংশ নিন।"}
            </p>
            <p className="text-[10px] text-gray-500 font-mono">© 2026 RoktoSetu Organization. All Rights Reserved.</p>
            <p className="text-[11px] text-slate-400 mt-2 font-medium">
              {isEnglish ? "App Created by " : "অ্যাপটি তৈরি করেছেন: "}
              <span className="text-rose-400 font-bold">Wasi Eftahaz Alvi</span>
            </p>
          </div>
        </div>
      </footer>

      </div>
    </div>
  );
}
