import { DistrictData } from "./types";

export const BANGLADESH_DISTRICTS: DistrictData[] = [
  {
    id: "dhaka",
    name: "ঢাকা",
    upazilas: ["মিরপুর", "ধানমন্ডি", "উত্তরা", "শাহবাগ", "গুলশান", "মোহাম্মদপুর", "সাভার", "তেজগাঁও", "লালবাগ", "পল্টন"]
  },
  {
    id: "chittagong",
    name: "চট্টগ্রাম",
    upazilas: ["পতেঙ্গা", "চকবাজার", "পাঁচলাইশ", "ডবলমুরিং", "হাটহাজারী", "সীতাকুণ্ড", "আনোয়ারা", "বান্দরবান", "রাঙ্গামাটি"]
  },
  {
    id: "sylhet",
    name: "সিলেট",
    upazilas: ["কোতোয়ালী", "গোলাপগঞ্জ", "বিয়ানীবাজার", "জৈন্তাপুর", "কুলাউড়া", "শ্রীমঙ্গল", "হবিগঞ্জ", "সুনামগঞ্জ"]
  },
  {
    id: "rajshahi",
    name: "রাজশাহী",
    upazilas: ["বোয়ালিয়া", "মতিহার", "রাজপাড়া", "শাহ মখদুম", "পুঠিয়া", "বাঘা", "গোদাগাড়ী"]
  },
  {
    id: "khulna",
    name: "খুলনা",
    upazilas: ["খুলনা সদর", "দৌলতপুর", "খালিশপুর", "খান জাহান আলী", "ডুমুরিয়া", "রূপসা"]
  },
  {
    id: "barisal",
    name: "বরিশাল",
    upazilas: ["বরিশাল সদর", "বাকেরগঞ্জ", "উজিরপুর", "গৌরনদী", "বাবুগঞ্জ", "মুলাদী"]
  },
  {
    id: "rangpur",
    name: "রংপুর",
    upazilas: ["রংপুর সদর", "মিঠাপুকুর", "পীরগঞ্জ", "কাউনিয়া", "গঙ্গাচড়া", "বদরগঞ্জ"]
  },
  {
    id: "kurigram",
    name: "কুড়িগ্রাম",
    upazilas: ["কুড়িগ্রাম সদর", "উলিপুর", "চিলমারী", "নাগেশ্বরী", "ভুরুঙ্গামারী", "রাজারহাট", "ফুলবাড়ী", "রৌমারী", "চর রাজিবপুর"]
  },
  {
    id: "nilphamari",
    name: "নীলফামারী",
    upazilas: ["নীলফামারী সদর", "সৈয়দপুর", "ডোমার", "ডিমলা", "জলঢাকা", "কিশোরগঞ্জ"]
  },
  {
    id: "mymensingh",
    name: "ময়মনসিংহ",
    upazilas: ["ময়মনসিংহ সদর", "মুক্তাগাছা", "ত্রিশাল", "ভালুকা", "গফরগাঁও", "ফুলপুর"]
  }
];

export const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];

export const TRANSLATIONS = {
  bn: {
    title: "রক্তসেতু",
    tagline: "বাংলাদেশের সর্ববৃহৎ রক্তদাতা নেটওয়ার্ক",
    slogan: "এক ব্যাগ রক্ত, একটি জীবন",
    subSlogan: "আপনার রক্ত দেওয়ার ক্ষুদ্র প্রচেষ্টা ফিরিয়ে দিতে পারে আরেকটি প্রাণ। নিকটবর্তী ডোনার খুঁজুন নিমেষেই।",
    searchTitle: "রক্তদাতা অনুসন্ধান",
    emergencyTitle: "জরুরি রক্তের আবেদন",
    liveMapTitle: "লাইভ ম্যাপ সিস্টেম",
    donorCardTitle: "ডিজিটাল ডোনার কার্ড",
    eligibilityTitle: "রক্তদানের উপযোগিতা",
    volunteerTitle: "স্বেচ্ছাসেবক কর্নার",
    bloodBankTitle: "ব্লাড ব্যাংক স্টক",
    adminTitle: "অ্যাডমিন প্যানেল",
    analyticsTitle: "অ্যানালিটিক্স ড্যাশবোর্ড",
    chatTitle: "রিয়েল টাইম চ্যাট",
    navHome: "হোম",
    navSearch: "ডোনার খুঁজুন",
    navRequests: "আবেদন ফিড",
    navVolunteer: "স্বেচ্ছাসেবক",
    navBloodBanks: "ব্লাড ব্যাংক",
    navAdmin: "অ্যাডমিন",
    navAiPrediction: "এআই প্রেডিকশন",
    navDigitalCard: "ডোনার কার্ড",
    groupLabel: "রক্তের গ্রুপ",
    districtLabel: "জেলা",
    upazilaLabel: "উপজেলা",
    searchBtn: "অনুসন্ধান করুণ",
    verifiedDonor: "ভেরিফাইড রক্তদাতা",
    availableNow: "এই মুহূর্তে উপলব্ধ",
    lastDonated: "সর্বশেষ রক্তদান",
    contactBtn: "যোগাযোগ",
    chatBtn: "বার্তা পাঠান",
    callBtn: "কল করুন",
    activeRequests: "চলতি জরুরি রক্তের আবেদনসমূহ",
    patientName: "রোগীর নাম",
    hospitalName: "হাসপাতালের নাম",
    requiredBags: "প্রয়োজনীয় রক্ত (ব্যাগ)",
    urgencyLevel: "জরুরিতা",
    needDate: "রক্তের তারিখ",
    urgency_general: "সাধারণ",
    urgency_critical: "জরুরি",
    urgency_emergency: "অত্যন্ত জরুরি",
    points: "পয়েন্ট",
    level: "লেভেল",
    topDonors: "আমাদের শীর্ষ রক্তদাতাগণ",
    successStories: "সাফল্যের গল্প ও সচেতনতা",
    eligibilityMale: "পুরুষ → ৯০ দিনে একবার",
    eligibilityFemale: "মহিলা → ১২০ দিনে একবার"
  },
  en: {
    title: "RoktoSetu",
    tagline: "Bangladesh's Largest Blood Donor Network",
    slogan: "One Bag of Blood, One Life Saved",
    subSlogan: "Your small efforts can bring back someone's laughter. Find blood donors near you instantly.",
    searchTitle: "Smart Donor Search",
    emergencyTitle: "Emergency Blood Request",
    liveMapTitle: "Live Map Grid",
    donorCardTitle: "Digital Donor Card",
    eligibilityTitle: "Donor Eligibility Check",
    volunteerTitle: "Volunteer Hub",
    bloodBankTitle: "Blood Bank Stocks",
    adminTitle: "Admin Panel",
    analyticsTitle: "Analytics Dashboard",
    chatTitle: "Live Chat Rooms",
    navHome: "Home",
    navSearch: "Find Donors",
    navRequests: "Emergency Feed",
    navVolunteer: "Volunteers",
    navBloodBanks: "Blood Banks",
    navAdmin: "Admin Core",
    navAiPrediction: "AI Insights",
    navDigitalCard: "Donor Card",
    groupLabel: "Blood Group",
    districtLabel: "District",
    upazilaLabel: "Upazila",
    searchBtn: "Search Donors",
    verifiedDonor: "Verified Donor",
    availableNow: "Available Now",
    lastDonated: "Last Donated",
    contactBtn: "Contact",
    chatBtn: "Send Message",
    callBtn: "One Click Call",
    activeRequests: "Active Emergency Requests",
    patientName: "Patient Name",
    hospitalName: "Hospital Name",
    requiredBags: "Required Volume (Bags)",
    urgencyLevel: "Urgency",
    needDate: "Needed by",
    urgency_general: "General",
    urgency_critical: "Critical",
    urgency_emergency: "Ultra Emergency",
    points: "Points",
    level: "Level",
    topDonors: "Our Top Life Savers",
    successStories: "Success Stories & Awareness",
    eligibilityMale: "Male → Once in 90 Days",
    eligibilityFemale: "Female → Once in 120 Days"
  }
};
