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
  urgency: 'general' | 'critical' | 'emergency';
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
  stocks: { [group: string]: number };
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
  channelId: string;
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

export interface DistrictData {
  id: string;
  name: string;
  upazilas: string[];
}
