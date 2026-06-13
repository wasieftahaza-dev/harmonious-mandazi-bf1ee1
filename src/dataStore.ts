import fs from 'fs';
import path from 'path';

export interface User {
  id: string;
  phone: string;
  email?: string;
  name: string;
  avatar?: string;
  bloodGroup: string;
  birthDate: string;
  age: number;
  gender: string;
  weight: number;
  district: string;
  upazila: string;
  address: string;
  nid?: string;
  role: 'donor' | 'recipient' | 'hospital' | 'bloodbank' | 'volunteer' | 'admin';
  isAvailable: boolean;
  lastDonationDate?: string;
  rating: number;
  points: number;
  badges: string[];
  isVerified: boolean;
}

export interface EmergencyRequest {
  id: string;
  patientName: string;
  bloodGroup: string;
  hospitalName: string;
  district: string;
  upazila: string;
  requiredBags: number;
  neededDate: string;
  contactNumber: string;
  urgency: 'general' | 'critical' | 'emergency'; // সাধারণ, জরুরি, অত্যন্ত জরুরি
  description?: string;
  collectedBags: number;
  status: 'active' | 'completed' | 'cancelled';
  createdAt: string;
  matchedDonorsCount: number;
}

export interface VolunteerTeam {
  id: string;
  name: string;
  leader: string;
  district: string;
  membersCount: number;
  completedTasks: number;
  points: number;
  rank: number;
  badge: string;
}

export interface BloodStock {
  bankId: string;
  bankName: string;
  location: string;
  district: string;
  stocks: { [group: string]: number }; // Quantity of bags
  lastUpdated: string;
}

export interface ForumPost {
  id: string;
  title: string;
  authorName: string;
  authorRole: string;
  content: string;
  likes: number;
  commentsCount: number;
  category: 'awareness' | 'story' | 'guide';
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  channelId: string; // e.g. donorRequestId or direct_userId1_userId2
  senderId: string;
  senderName: string;
  senderRole: string;
  text: string;
  createdAt: string;
  type: 'text' | 'voice' | 'image' | 'location';
  mediaUrl?: string;
  latitude?: number;
  longitude?: number;
}

// Global In-Memory Database State
let users: User[] = [];
let requests: EmergencyRequest[] = [];
let volunteerTeams: VolunteerTeam[] = [];
let bloodStocks: BloodStock[] = [];
let forumPosts: ForumPost[] = [];
let chatMessages: ChatMessage[] = [];

const dbFilePath = path.join(process.cwd(), 'rokto_db.json');

// Preseeded Data
const preseededUsers: User[] = [
  {
    id: "donor-1",
    phone: "01712345678",
    email: "tanvir@rse.com",
    name: "তানভীর রহমান",
    avatar: "https://images.unsplash.com/photo-1589386767914-114afb4416b0?auto=format&fit=crop&w=150&h=150&q=80",
    bloodGroup: "O+",
    birthDate: "1994-05-12",
    age: 32,
    gender: "পুরুষ",
    weight: 72,
    district: "ঢাকা",
    upazila: "মিরপুর",
    address: "১২/এ, রোড ৪, মিরপুর ২",
    nid: "1994261234567",
    role: "donor",
    isAvailable: true,
    lastDonationDate: "2026-02-10",
    rating: 4.9,
    points: 450,
    badges: ["Life Saver", "Platinum Donor", "Hero Donor"],
    isVerified: true
  },
  {
    id: "donor-2",
    phone: "01812345678",
    email: "fatema@rse.com",
    name: "ফাতেমা আক্তার",
    avatar: "https://images.unsplash.com/photo-1619380061814-58f03707f082?auto=format&fit=crop&w=150&h=150&q=80",
    bloodGroup: "A+",
    birthDate: "1998-08-22",
    age: 27,
    gender: "মহিলা",
    weight: 56,
    district: "ঢাকা",
    upazila: "ধানমন্ডি",
    address: "রোড ৫, ধানমন্ডি আবাসিক এলাকা",
    nid: "1998261234888",
    role: "donor",
    isAvailable: true,
    lastDonationDate: "2025-11-15",
    rating: 4.8,
    points: 320,
    badges: ["Gold Donor", "Life Saver"],
    isVerified: true
  },
  {
    id: "donor-3",
    phone: "01512345678",
    email: "nahid@rse.com",
    name: "নাহিদ হাসান",
    avatar: "https://images.unsplash.com/photo-1607990283143-e81e7a2c93ab?auto=format&fit=crop&w=150&h=150&q=80",
    bloodGroup: "B+",
    birthDate: "1996-11-02",
    age: 29,
    gender: "পুরুষ",
    weight: 68,
    district: "চট্টগ্রাম",
    upazila: "পতেঙ্গা",
    address: "পতেঙ্গা সমুদ্র সৈকত সংলগ্ন এলাকা",
    nid: "1996261234000",
    role: "donor",
    isAvailable: true,
    lastDonationDate: "2026-03-30",
    rating: 4.7,
    points: 210,
    badges: ["Silver Donor", "Life Saver"],
    isVerified: true
  },
  {
    id: "donor-4",
    phone: "01912345678",
    email: "sabina@rse.com",
    name: "সাবিনা ইয়াসমিন",
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=150&h=150&q=80",
    bloodGroup: "AB-",
    birthDate: "1995-02-14",
    age: 31,
    gender: "মহিলা",
    weight: 54,
    district: "সিলেট",
    upazila: "কোতোয়ালী",
    address: "কুমারপাড়া, সিলেট",
    role: "donor",
    isAvailable: true,
    lastDonationDate: "2025-06-11",
    rating: 5.0,
    points: 600,
    badges: ["Life Saver", "Hero Donor", "National Hero"],
    isVerified: true
  },
  {
    id: "donor-5",
    phone: "01612345678",
    email: "rony@rse.com",
    name: "মেহেদী হাসান রনি",
    avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=150&h=150&q=80",
    bloodGroup: "O-",
    birthDate: "1997-04-10",
    age: 29,
    gender: "পুরুষ",
    weight: 71,
    district: "রাজশাহী",
    upazila: "বোয়ালিয়া",
    address: "কাদিরগঞ্জ, রাজশাহী",
    role: "donor",
    isAvailable: false,
    lastDonationDate: "2026-05-15",
    rating: 4.9,
    points: 280,
    badges: ["Gold Donor"],
    isVerified: false
  },
  {
    id: "volunteer-1",
    phone: "01700112233",
    email: "shefali@rse.com",
    name: "শেফালী খাতুন",
    avatar: "https://images.unsplash.com/photo-1622080850915-840d672c639b?auto=format&fit=crop&w=150&h=150&q=80",
    bloodGroup: "B+",
    role: "volunteer",
    district: "ঢাকা",
    upazila: "উত্তরা",
    address: "সেক্টর ৪, উত্তরা",
    isAvailable: true,
    rating: 5.0,
    points: 950,
    badges: ["Active Volunteer", "Team Captain", "Life Saver"],
    isVerified: true,
    birthDate: "1999-01-01",
    age: 27,
    gender: "মহিলা",
    weight: 60
  },
  {
    id: "donor-rangpur-1",
    phone: "01723456781",
    email: "asif@rse.com",
    name: "আসিফুর রহমান আসিফ",
    avatar: "https://images.unsplash.com/photo-1590086782957-93c06ef21604?auto=format&fit=crop&w=150&h=150&q=80",
    bloodGroup: "A+",
    birthDate: "2000-02-15",
    age: 26,
    gender: "পুরুষ",
    weight: 65,
    district: "রংপুর",
    upazila: "রংপুর সদর",
    address: "ধাপ, রংপুর",
    role: "donor",
    isAvailable: true,
    lastDonationDate: "2026-03-01",
    rating: 4.9,
    points: 180,
    badges: ["Active Member", "Life Saver"],
    isVerified: true
  },
  {
    id: "donor-kurigram-1",
    phone: "01723456782",
    email: "ariful@rse.com",
    name: "মো: আরিফুল ইসলাম",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&h=150&q=80",
    bloodGroup: "O+",
    birthDate: "1998-05-20",
    age: 28,
    gender: "পুরুষ",
    weight: 70,
    district: "কুড়িগ্রাম",
    upazila: "কুড়িগ্রাম সদর",
    address: "ঘোষপাড়া, কুড়িগ্রাম",
    role: "donor",
    isAvailable: true,
    lastDonationDate: "2026-04-10",
    rating: 4.8,
    points: 220,
    badges: ["Life Saver", "Local Hero"],
    isVerified: true
  },
  {
    id: "donor-nilphamari-1",
    phone: "01723456783",
    email: "mili@rse.com",
    name: "সাজিয়া আক্তার মিলি",
    avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&h=150&q=80",
    bloodGroup: "B+",
    birthDate: "2002-09-12",
    age: 24,
    gender: "মহিলা",
    weight: 52,
    district: "নীলফামারী",
    upazila: "নীলফামারী সদর",
    address: "চৌরাঙ্গি মোড়, নীলফামারী",
    role: "donor",
    isAvailable: true,
    lastDonationDate: "2026-01-15",
    rating: 4.7,
    points: 120,
    badges: ["First Donor"],
    isVerified: true
  }
];

const preseededRequests: EmergencyRequest[] = [
  {
    id: "req-1",
    patientName: "রফিকুল ইসলাম",
    bloodGroup: "O+",
    hospitalName: "ঢাকা মেডিকেল কলেজ হাসপাতাল",
    district: "ঢাকা",
    upazila: "শাহবাগ",
    requiredBags: 2,
    neededDate: "2026-06-15",
    contactNumber: "01711223344",
    urgency: "emergency",
    description: "হার্ট সার্জারি, জরুরি রক্তের প্রয়োজন। দ্রুত যোগাযোগ করুন দয়া করে।",
    collectedBags: 1,
    status: "active",
    createdAt: "2026-06-12T08:30:00Z",
    matchedDonorsCount: 4
  },
  {
    id: "req-2",
    patientName: "আফরোজা বানু",
    bloodGroup: "AB-",
    hospitalName: "সিলেট ওসমানী মেডিকেল কলেজ",
    district: "সিলেট",
    upazila: "কোতোয়ালী",
    requiredBags: 1,
    neededDate: "2026-06-14",
    contactNumber: "01944556677",
    urgency: "critical",
    description: "থ্যালাসেমিয়া আক্রান্ত রোগীর জরুরি রক্ত প্রয়োজন।",
    collectedBags: 0,
    status: "active",
    createdAt: "2026-06-13T01:15:00Z",
    matchedDonorsCount: 1
  },
  {
    id: "req-3",
    patientName: "করিম মিয়া",
    bloodGroup: "B+",
    hospitalName: "চট্টগ্রাম মেডিকেল কলেজ",
    district: "চট্টগ্রাম",
    upazila: "চকবাজার",
    requiredBags: 3,
    neededDate: "2026-06-18",
    contactNumber: "01855667788",
    urgency: "general",
    description: "রুটিন অপারেশনের জন্য রক্ত প্রয়োজন।",
    collectedBags: 2,
    status: "completed",
    createdAt: "2026-06-10T11:00:00Z",
    matchedDonorsCount: 8
  },
  {
    id: "req-kurigram",
    patientName: "আমেনা বেগম",
    bloodGroup: "A+",
    hospitalName: "কুড়িগ্রাম জেনারেল হাসপাতাল",
    district: "কুড়িগ্রাম",
    upazila: "কুড়িগ্রাম সদর",
    requiredBags: 2,
    neededDate: "2026-06-16",
    contactNumber: "01755661122",
    urgency: "emergency",
    description: "জরুরি সিজারিয়ানের জন্য রক্তের প্রয়োজন। দ্রুত সহযোগিতার অনুরোধ করছি।",
    collectedBags: 0,
    status: "active",
    createdAt: "2026-06-13T02:00:00Z",
    matchedDonorsCount: 2
  },
  {
    id: "req-nilphamari",
    patientName: "মোস্তফা কামাল",
    bloodGroup: "O-",
    hospitalName: "নীলফামারী আধুনিক সদর হাসপাতাল",
    district: "নীলফামারী",
    upazila: "নীলফামারী সদর",
    requiredBags: 1,
    neededDate: "2026-06-15",
    contactNumber: "01755661133",
    urgency: "critical",
    description: "দুর্ঘটনাজনিত রক্তক্ষরণে ও- রক্তদাতা জরুরি প্রয়োজন।",
    collectedBags: 0,
    status: "active",
    createdAt: "2026-06-13T04:15:00Z",
    matchedDonorsCount: 1
  }
];

const preseededTeams: VolunteerTeam[] = [
  {
    id: "team-1",
    name: "রক্তসেতু ঢাকা রেসপন্স টিম",
    leader: "শেফালী খাতুন",
    district: "ঢাকা",
    membersCount: 45,
    completedTasks: 180,
    points: 3400,
    rank: 1,
    badge: "Champion Team"
  },
  {
    id: "team-2",
    name: "চট্টগ্রাম কোস্টাল লাইফ সেভার্স",
    leader: "ফারহান সাজিদ",
    district: "চট্টগ্রাম",
    membersCount: 32,
    completedTasks: 120,
    points: 2200,
    rank: 2,
    badge: "Elite Crusaders"
  },
  {
    id: "team-3",
    name: "সিলেট চা-বাগান ব্লাড ফাইটার্স",
    leader: "অমিত দেব",
    district: "সিলেট",
    membersCount: 20,
    completedTasks: 75,
    points: 1500,
    rank: 3,
    badge: "Rising Stars"
  }
];

const preseededBloodStocks: BloodStock[] = [
  {
    bankId: "bank-1",
    bankName: "রেড ক্রিসেন্ট ব্লাড ব্যাংক, ঢাকা",
    location: "৭/৫, ঔরঙ্গজেব রোড, মোহাম্মদপুর, ঢাকা",
    district: "ঢাকা",
    stocks: { "A+": 25, "A-": 4, "B+": 32, "B-": 6, "O+": 40, "O-": 8, "AB+": 15, "AB-": 2 },
    lastUpdated: "2026-06-13T05:00:00Z"
  },
  {
    bankId: "bank-2",
    bankName: "সন্ধানী ব্লাড ব্যাংক (DMCH)",
    location: "ঢাকা মেডিকেল কলেজ হাসপাতাল কম্পাউন্ড, ঢাকা",
    district: "ঢাকা",
    stocks: { "A+": 18, "A-": 2, "B+": 24, "B-": 3, "O+": 20, "O-": 5, "AB+": 10, "AB-": 1 },
    lastUpdated: "2026-06-13T06:15:00Z"
  },
  {
    bankId: "bank-3",
    bankName: "কোয়ান্টাম রক্তদান ফাউন্ডেশন, শান্তিনগর",
    location: "১১/১ শান্তিবাগ, শান্তিনগর, ঢাকা",
    district: "ঢাকা",
    stocks: { "A+": 45, "A-": 8, "B+": 50, "B-": 12, "O+": 60, "O-": 15, "AB+": 28, "AB-": 4 },
    lastUpdated: "2026-06-13T04:30:00Z"
  },
  {
    bankId: "bank-rangpur",
    bankName: "সন্ধানী ব্লাড ব্যাংক, রংপুর মেডিকেল",
    location: "রংপুর মেডিকেল কলেজ হাসপাতাল কম্পাউন্ড, রংপুর",
    district: "রংপুর",
    stocks: { "A+": 12, "A-": 1, "B+": 15, "B-": 2, "O+": 18, "O-": 3, "AB+": 6, "AB-": 1 },
    lastUpdated: "2026-06-13T07:10:00Z"
  },
  {
    bankId: "bank-kurigram",
    bankName: "রেড ক্রিসেন্ট রক্তের ইউনিট, কুড়িগ্রাম",
    location: "জেনারেল হাসপাতাল মোড়, কুড়িগ্রাম",
    district: "কুড়িগ্রাম",
    stocks: { "A+": 8, "A-": 0, "B+": 10, "B-": 1, "O+": 14, "O-": 2, "AB+": 4, "AB-": 0 },
    lastUpdated: "2026-06-13T05:45:00Z"
  },
  {
    bankId: "bank-nilphamari",
    bankName: "নীলফামারী ব্লাড রিসোর্স ফাউন্ডেশন",
    location: "সৈয়দপুর মোড়, নীলফামারী সদর, নীলফামারী",
    district: "নীলফামারী",
    stocks: { "A+": 10, "A-": 1, "B+": 12, "B-": 1, "O+": 15, "O-": 2, "AB+": 5, "AB-": 0 },
    lastUpdated: "2026-06-13T06:30:00Z"
  }
];

const preseededPosts: ForumPost[] = [
  {
    id: "post-1",
    title: "রক্তদানের বৈজ্ঞানিক উপকারিতা ও স্বাস্থ্যের উপর এর ইতিবাচক প্রভাব",
    authorName: "ডা. সুবিনয় সেনগুপ্ত",
    authorRole: "চিকিৎসক ও রক্তের গবেষক",
    content: "নিয়মিত রক্তদান করলে শরীরে নতুন রক্তকণিকা (RBC) তৈরির হার বৃদ্ধি পায়। এর ফলে রক্ত সঞ্চালন ভালো থাকে এবং হৃদরোগ ও স্ট্রোকের ঝুঁকি অনেকাংশে কমে যায়। এছাড়াও, দেহে অতিরিক্ত আয়রন ক্ষয় হতে বাধা দিয়ে রক্তদান শরীরকে ফিট রাখতে সাহায্য করে। তাই নিজে রক্তদান করুন এবং অপরের জীবন বাঁচান!",
    likes: 124,
    commentsCount: 14,
    category: "awareness",
    createdAt: "2026-06-11T09:00:00Z"
  },
  {
    id: "post-2",
    title: "আমার প্রথম রক্তদানের চমৎকার অভিজ্ঞতা - একটি শিশুর জীবন রক্ষা",
    authorName: "তাসনিম জাহান লিয়া",
    authorRole: "বিশ্ববিদ্যালয় শিক্ষার্থী",
    content: "ছোটবেলা থেকেই রক্ত সিরিঞ্জ দেখে ভয় পেতাম। তবে গত বছর যখন আমার খালার পরিচিত এক থ্যালাসেমিয়া রোগ আক্রান্ত শিশুর জন্য AB- রক্তের অত্যন্ত জরুরি ডাক আসে, আমি নিজেকে ধরে রাখতে পারিনি। প্রথমবারের মতো রক্তদান করার পর মনের আনন্দটা ছিল ভাষায় প্রকাশ করার মতো নয়। সেই থেকে আমি একজন গর্বিত ত্রৈমাসিক রক্তদাতা!",
    likes: 342,
    commentsCount: 45,
    category: "story",
    createdAt: "2026-06-08T14:20:00Z"
  },
  {
    id: "post-3",
    title: "নিরাপদ রক্তদানের পূর্বে ও পরে করণীয় নির্দেশিকা",
    authorName: "ব্লাড রেড ক্রিসেন্ট সোসাইটি",
    authorRole: "স্বাস্থ্য উপদেষ্টা",
    content: "১. রক্তদানের আগের রাতে পর্যাপ্ত ঘুমান।\n২. রক্তদানের পূর্বে প্রচুর তরল এবং পুষ্টিকর খাবার খান। খালি পেটে কখনোই রক্ত দেবেন না।\n৩. রক্তদান শেষ হওয়ার পর ৫-১০ মিনিট শুয়ে থাকুন।\n৪. সূচ ফোটানো হাত সোজা রাখুন এবং ড্রেসিং ৩ ঘণ্টা পর খুলুন।\n৫. ওই দিন কোনো ভারী কাজ বা খেলাধুলা করবেন না।",
    likes: 95,
    commentsCount: 8,
    category: "guide",
    createdAt: "2026-06-12T10:11:00Z"
  }
];

const preseededMessages: ChatMessage[] = [
  {
    id: "msg-1",
    channelId: "req-1",
    senderId: "donor-1",
    senderName: "তানভীর রহমান",
    senderRole: "रক্তদাতা",
    text: "আসসালামু আলাইকুম। আমি ঢাকা মেডিকেল হাসপাতালের কাছাকাছি আছি। আমি রক্ত দিতে ইচ্ছুক। রোগীর অবস্থা কেমন?",
    createdAt: "2026-06-12T09:00:00Z",
    type: "text"
  },
  {
    id: "msg-2",
    channelId: "req-1",
    senderId: "req-1-admin",
    senderName: "রফিকুল ইসলাম (স্বজন)",
    senderRole: "রক্তগ্রহীতা",
    text: "ওয়ালাইকুম আসসালাম ভাইয়া। রোগীর অবস্থা খুব একটা ভালো না, দ্রুত ওটি-তে নেওয়া হবে। আপনি আসলেই খুব উপকার হবে। আপনি কোথায় আছেন?",
    createdAt: "2026-06-12T09:02:00Z",
    type: "text"
  },
  {
    id: "msg-3",
    channelId: "req-1",
    senderId: "donor-1",
    senderName: "তানভীর রহমান",
    senderRole: "রক্তদাতা",
    text: "আমি শাহবাগ মোড়ে আছি। ৫ মিনিটের মধ্যে আসছি ভাই।",
    createdAt: "2026-06-12T09:05:00Z",
    type: "text"
  }
];

// Helper to Load / Save to Local JSON
export function initDB() {
  try {
    if (fs.existsSync(dbFilePath)) {
      const rawData = fs.readFileSync(dbFilePath, 'utf-8');
      const parsed = JSON.parse(rawData);
      users = parsed.users || [];
      requests = parsed.requests || [];
      volunteerTeams = parsed.volunteerTeams || [];
      bloodStocks = parsed.bloodStocks || [];
      forumPosts = parsed.forumPosts || [];
      chatMessages = parsed.chatMessages || [];
    } else {
      // Seed first time
      users = [...preseededUsers];
      requests = [...preseededRequests];
      volunteerTeams = [...preseededTeams];
      bloodStocks = [...preseededBloodStocks];
      forumPosts = [...preseededPosts];
      chatMessages = [...preseededMessages];
      saveDB();
    }
  } catch (err) {
    console.error("Failed to load DB. Initializing memory...", err);
    users = [...preseededUsers];
    requests = [...preseededRequests];
    volunteerTeams = [...preseededTeams];
    bloodStocks = [...preseededBloodStocks];
    forumPosts = [...preseededPosts];
    chatMessages = [...preseededMessages];
  }
}

export function saveDB() {
  try {
    const dataToSave = {
      users,
      requests,
      volunteerTeams,
      bloodStocks,
      forumPosts,
      chatMessages
    };
    fs.writeFileSync(dbFilePath, JSON.stringify(dataToSave, null, 2), 'utf-8');
  } catch (err) {
    console.error("Failed to save DB:", err);
  }
}

// User Getter/Setters
export const getUsers = () => { initDB(); return users; };
export const addUser = (user: User) => {
  initDB();
  users.push(user);
  saveDB();
  return user;
};
export const updateUser = (id: string, updates: Partial<User>) => {
  initDB();
  const index = users.findIndex(u => u.id === id);
  if (index !== -1) {
    users[index] = { ...users[index], ...updates };
    saveDB();
    return users[index];
  }
  return null;
};

// Requests Getter/Setters
export const getRequests = () => { initDB(); return requests; };
export const addRequest = (req: EmergencyRequest) => {
  initDB();
  requests.unshift(req);
  saveDB();
  return req;
};
export const updateRequest = (id: string, updates: Partial<EmergencyRequest>) => {
  initDB();
  const index = requests.findIndex(r => r.id === id);
  if (index !== -1) {
    requests[index] = { ...requests[index], ...updates };
    saveDB();
    return requests[index];
  }
  return null;
};

// Teams
export const getTeams = () => { initDB(); return volunteerTeams; };
export const updateTeamTask = (id: string, pointsToAdd: number) => {
  initDB();
  const index = volunteerTeams.findIndex(t => t.id === id);
  if (index !== -1) {
    volunteerTeams[index].completedTasks += 1;
    volunteerTeams[index].points += pointsToAdd;
    volunteerTeams.sort((a,b) => b.points - a.points);
    // Recalculate ranks
    volunteerTeams.forEach((t, idx) => {
      t.rank = idx + 1;
    });
    saveDB();
    return volunteerTeams[index];
  }
  return null;
};

// Blood Stock
export const getBloodStocks = () => { initDB(); return bloodStocks; };
export const updateStock = (updatedBank: BloodStock) => {
  initDB();
  const index = bloodStocks.findIndex(b => b.bankId === updatedBank.bankId);
  if (index !== -1) {
    bloodStocks[index] = updatedBank;
  } else {
    bloodStocks.push(updatedBank);
  }
  saveDB();
  return updatedBank;
};

// Forum
export const getPosts = () => { initDB(); return forumPosts; };
export const addPost = (post: ForumPost) => {
  initDB();
  forumPosts.unshift(post);
  saveDB();
  return post;
};
export const likePost = (id: string) => {
  initDB();
  const post = forumPosts.find(p => p.id === id);
  if (post) {
    post.likes += 1;
    saveDB();
  }
  return post;
};

// Chat Channels
export const getChatMessages = (channelId: string) => {
  initDB();
  return chatMessages.filter(m => m.channelId === channelId);
};
export const addChatMessage = (msg: ChatMessage) => {
  initDB();
  chatMessages.push(msg);
  saveDB();
  return msg;
};

// Initialize DB immediately on load
initDB();
