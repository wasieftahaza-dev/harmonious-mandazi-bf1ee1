import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { 
  getUsers, 
  addUser, 
  updateUser, 
  getRequests, 
  addRequest, 
  updateRequest, 
  getTeams, 
  updateTeamTask, 
  getBloodStocks, 
  updateStock, 
  getPosts, 
  addPost, 
  likePost, 
  getChatMessages, 
  addChatMessage,
  User,
  EmergencyRequest,
  ChatMessage
} from "./src/dataStore";
import { 
  getAiDonorCompatibilityMatch, 
  getAiEmergencyPrediction, 
  getVoiceAssistantReply 
} from "./src/geminiHelper";

const PORT = 3000;

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '10mb' }));

  // --- API Routes ---

  // 1. General Stats for Headings/Dashboard
  app.get("/api/stats", (req, res) => {
    const allUsers = getUsers();
    const allRequests = getRequests();

    const donors = allUsers.filter(u => u.role === 'donor');
    const activeDonors = donors.filter(u => u.isAvailable);
    const completedReqs = allRequests.filter(r => r.status === 'completed');
    
    // Sum collected bags
    const totalBagsCollected = allRequests.reduce((acc, curr) => acc + (curr.collectedBags || 0), 0);
    const livesSaved = completedReqs.length * 3 + totalBagsCollected; // estimate

    // District-wise statistics count
    const districtStats: { [district: string]: number } = {};
    donors.forEach(d => {
      districtStats[d.district] = (districtStats[d.district] || 0) + 1;
    });

    res.json({
      success: true,
      totalDonors: donors.length,
      activeDonors: activeDonors.length,
      totalRequests: allRequests.length,
      successfulDonations: completedReqs.length + totalBagsCollected,
      livesSaved: livesSaved,
      districtStats
    });
  });

  // 2. Auth login (Mocks mobile OTP session or passwordless login)
  app.post("/api/auth/login", (req, res) => {
    const { phone, email, isGoogle } = req.body;
    const allUsers = getUsers();

    let user: User | undefined;

    if (isGoogle && email) {
      user = allUsers.find(u => u.email === email);
      if (!user) {
        // Auto register a premium user
        user = addUser({
          id: `user-${Date.now()}`,
          phone: "01700" + Math.floor(Math.random() * 900000 + 100000),
          email,
          name: email.split("@")[0].toUpperCase(),
          role: "donor",
          bloodGroup: "B+",
          birthDate: "1997-06-01",
          age: 29,
          gender: "পুরুষ",
          weight: 65,
          district: "ঢাকা",
          upazila: "ধানমন্ডি",
          address: "ধানমন্ডি লেক পাড়, ঢাকা",
          isAvailable: true,
          rating: 5.0,
          points: 100,
          badges: ["First Sign In"],
          isVerified: false
        });
      }
    } else if (phone) {
      user = allUsers.find(u => u.phone === phone);
      if (!user) {
        // Auto create first time phone user instead of blocking
        user = addUser({
          id: `user-${Date.now()}`,
          phone,
          name: "রক্তসেতু শুভাকাঙ্ক্ষী",
          role: "donor",
          bloodGroup: "O+",
          birthDate: "1999-12-12",
          age: 26,
          gender: "পুরুষ",
          weight: 60,
          district: "ঢাকা",
          upazila: "মিরপুর",
          address: "মিরপুর ১০, ঢাকা",
          isAvailable: true,
          rating: 4.5,
          points: 50,
          badges: ["First Sign In"],
          isVerified: false
        });
      }
    }

    if (user) {
      res.json({ success: true, user });
    } else {
      res.status(401).json({ success: false, message: "লগইন ব্যর্থ হয়েছে। সঠিক ফোন নম্বর বা ইমেইল দিন।" });
    }
  });

  // 3. User Register
  app.post("/api/auth/register", (req, res) => {
    const { phone, email, name, role, bloodGroup, birthDate, gender, weight, district, upazila, address, nid, avatar } = req.body;
    
    if (!phone || !name || !bloodGroup || !district || !upazila) {
      return res.status(400).json({ success: false, message: "দয়া করে তারকা চিহ্নিত সব তথ্য পূরণ করুন।" });
    }

    const allUsers = getUsers();
    if (allUsers.some(u => u.phone === phone)) {
      return res.status(400).json({ success: false, message: "এই মোবাইল নম্বরে ইতিমধ্যে একটি অ্যাকাউন্ট আছে।" });
    }

    const age = birthDate ? (new Date().getFullYear() - new Date(birthDate).getFullYear()) : 25;

    const newUser: User = {
      id: `user-${Date.now()}`,
      phone,
      email,
      name,
      role: role || "donor",
      bloodGroup,
      birthDate: birthDate || "2000-01-01",
      age,
      gender: gender || "পুরুষ",
      weight: Number(weight) || 60,
      district,
      upazila,
      address: address || "বাংলাদেশ",
      nid,
      avatar: avatar || "",
      isAvailable: true,
      rating: 5.0,
      points: 120, // New login bonus
      badges: ["Bronze Donor", "New User"],
      isVerified: !!nid
    };

    addUser(newUser);
    res.json({ success: true, user: newUser });
  });

  // 4. Update Profile Info
  app.post("/api/auth/profile", (req, res) => {
    const { id, updates } = req.body;
    if (!id) return res.status(400).json({ success: false, message: "ইউজার আইডি প্রয়োজন।" });

    const updated = updateUser(id, updates);
    if (updated) {
      res.json({ success: true, user: updated });
    } else {
      res.status(404).json({ success: false, message: "ইউজার পাওয়া যায়নি।" });
    }
  });

  // 5. Smart Search Donors
  app.get("/api/donors", (req, res) => {
    const { bloodGroup, district, upazila, available } = req.query;
    let donorsList = getUsers().filter(u => u.role === 'donor');

    const norm = (s: any) => String(s || "").normalize("NFC").trim();

    const targetBloodGroup = norm(bloodGroup);
    const targetDistrict = norm(district);
    const targetUpazila = norm(upazila);

    if (targetBloodGroup && targetBloodGroup !== "সব" && targetBloodGroup !== "All") {
      donorsList = donorsList.filter(u => norm(u.bloodGroup) === targetBloodGroup);
    }
    if (targetDistrict && targetDistrict !== "সব" && targetDistrict !== "All") {
      donorsList = donorsList.filter(u => norm(u.district) === targetDistrict);
    }
    if (targetUpazila && targetUpazila !== "সব" && targetUpazila !== "All") {
      donorsList = donorsList.filter(u => norm(u.upazila) === targetUpazila);
    }
    if (available === "true") {
      donorsList = donorsList.filter(u => u.isAvailable);
    }

    res.json({ success: true, donors: donorsList });
  });

  // 6. Emergency Blood Requests CRUD
  app.get("/api/requests", (req, res) => {
    res.json({ success: true, requests: getRequests() });
  });

  app.post("/api/requests", (req, res) => {
    const { patientName, bloodGroup, hospitalName, district, upazila, requiredBags, neededDate, contactNumber, urgency, description } = req.body;
    
    if (!patientName || !bloodGroup || !hospitalName || !district || !upazila || !requiredBags || !contactNumber) {
      return res.status(400).json({ success: false, message: "প্রয়োজনীয় সব তথ্য প্রদান করা আবশ্যক।" });
    }

    const norm = (s: any) => String(s || "").normalize("NFC").trim();
    const dNorm = norm(district);
    const bgNorm = norm(bloodGroup);

    // Match count based on preseeded donor lists
    const matches = getUsers().filter(u => u.role === 'donor' && norm(u.bloodGroup) === bgNorm && norm(u.district) === dNorm);

    const newRequest: EmergencyRequest = {
      id: `req-${Date.now()}`,
      patientName,
      bloodGroup,
      hospitalName,
      district,
      upazila,
      requiredBags: Number(requiredBags),
      neededDate,
      contactNumber,
      urgency: urgency || "general",
      description,
      collectedBags: 0,
      status: "active",
      createdAt: new Date().toISOString(),
      matchedDonorsCount: matches.length
    };

    addRequest(newRequest);
    res.json({ success: true, request: newRequest });
  });

  // 7. Update blood request progress (add blood bag collected)
  app.post("/api/requests/:id/progress", (req, res) => {
    const { id } = req.params;
    const { count } = req.body;

    const requestItem = getRequests().find(r => r.id === id);
    if (!requestItem) {
      return res.status(404).json({ success: false, message: "অনুরোধ পাওয়া যায়নি।" });
    }

    const newCollected = Math.min(requestItem.requiredBags, (requestItem.collectedBags || 0) + (count || 1));
    const status = newCollected >= requestItem.requiredBags ? 'completed' : 'active';

    const updated = updateRequest(id, { collectedBags: newCollected, status });
    res.json({ success: true, request: updated });
  });

  // 8. Matches Donor using AI Generator
  app.post("/api/requests/:id/match", async (req, res) => {
    const { id } = req.params;
    const requestItem = getRequests().find(r => r.id === id);
    if (!requestItem) {
      return res.status(404).json({ success: false, message: "অনুরোধ পাওয়া যায়নি।" });
    }

    // Find compatible donors
    const compatibleGroupsMap: { [group: string]: string[] } = {
      "A+": ["A+", "A-", "O+", "O-"],
      "A-": ["A-", "O-"],
      "B+": ["B+", "B-", "O+", "O-"],
      "B-": ["B-", "O-"],
      "O+": ["O+", "O-"],
      "O-": ["O-"],
      "AB+": ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"],
      "AB-": ["AB-", "A-", "B-", "O-"]
    };

    const acceptableGroups = compatibleGroupsMap[requestItem.bloodGroup] || [requestItem.bloodGroup];
    const pool = getUsers().filter(u => u.role === 'donor' && acceptableGroups.includes(u.bloodGroup) && u.isAvailable);

    // Get smart AI analysis matches
    const result = await getAiDonorCompatibilityMatch(requestItem, pool);
    res.json(result);
  });

  // 9. Blood Bank Stocks Management
  app.get("/api/bloodbank/stocks", (req, res) => {
    res.json({ success: true, stocks: getBloodStocks() });
  });

  app.post("/api/bloodbank/stocks/update", (req, res) => {
    const { bankId, stocks } = req.body;
    const existing = getBloodStocks().find(s => s.bankId === bankId);
    if (!existing) {
      return res.status(404).json({ success: false, message: "ব্লাড ব্যাংক পাওয়া যায়নি।" });
    }

    const updated = updateStock({
      ...existing,
      stocks: { ...existing.stocks, ...stocks },
      lastUpdated: new Date().toISOString()
    });

    res.json({ success: true, stock: updated });
  });

  // 10. Volunteering Team Systems
  app.get("/api/teams", (req, res) => {
    res.json({ success: true, teams: getTeams() });
  });

  app.post("/api/teams/task", (req, res) => {
    const { teamId, points } = req.body;
    const updated = updateTeamTask(teamId, Number(points) || 100);
    if (updated) {
      res.json({ success: true, team: updated });
    } else {
      res.status(404).json({ success: false, message: "টিম পাওয়া যায়নি।" });
    }
  });

  // 11. Forum Blog Post system
  app.get("/api/forum/posts", (req, res) => {
    res.json({ success: true, posts: getPosts() });
  });

  app.post("/api/forum/posts", (req, res) => {
    const { title, content, category, authorName, authorRole } = req.body;
    if (!title || !content) {
      return res.status(400).json({ success: false, message: "টাইটেল এবং কনটেন্ট দুটোই প্রয়োজন।" });
    }

    const newPost = {
      id: `post-${Date.now()}`,
      title,
      authorName: authorName || "অজ্ঞাত রক্তসেবী",
      authorRole: authorRole || "রক্তসেতু স্বেচ্ছাসেবক",
      content,
      likes: 0,
      commentsCount: 0,
      category: category || "awareness",
      createdAt: new Date().toISOString()
    };

    addPost(newPost);
    res.json({ success: true, post: newPost });
  });

  app.post("/api/forum/posts/:id/like", (req, res) => {
    const { id } = req.params;
    const updated = likePost(id);
    if (updated) {
      res.json({ success: true, post: updated });
    } else {
      res.status(404).json({ success: false, message: "পোস্ট পাওয়া যায়নি।" });
    }
  });

  // 12. Chat Messages Room
  app.get("/api/chat/:channelId", (req, res) => {
    const { channelId } = req.params;
    res.json({ success: true, messages: getChatMessages(channelId) });
  });

  app.post("/api/chat", (req, res) => {
    const { channelId, senderId, senderName, senderRole, text, type, mediaUrl, latitude, longitude } = req.body;
    
    if (!channelId || !senderId || !text) {
      return res.status(400).json({ success: false, message: "মেসেজ ডাটা অসম্পূর্ণ।" });
    }

    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      channelId,
      senderId,
      senderName: senderName || "ব্যবহারকারী",
      senderRole: senderRole || "রক্তদাতা",
      text,
      createdAt: new Date().toISOString(),
      type: type || 'text',
      mediaUrl,
      latitude,
      longitude
    };

    addChatMessage(newMsg);
    res.json({ success: true, message: newMsg });
  });

  // 13. AI Prediction Analytical Forecast
  app.post("/api/ai/predict", async (req, res) => {
    const { district, bloodGroup } = req.body;
    if (!district || !bloodGroup) {
      return res.status(400).json({ success: false, message: "জেলা ও রক্তের গ্রুপ আবশ্যক।" });
    }
    const result = await getAiEmergencyPrediction(district, bloodGroup);
    res.json(result);
  });

  // 14. AI Voice Assistant Command API
  app.post("/api/ai/voice-assistant", async (req, res) => {
    const { message } = req.body;
    if (!message) {
      return res.status(400).json({ success: false, message: "প্রশ্নটি ফাঁকা পাঠানো যাবে না।" });
    }
    const result = await getVoiceAssistantReply(message);
    res.json(result);
  });


  // --- Vite & Production Server Setup ---

  if (process.env.NODE_ENV !== "production") {
    console.log("Setting up Vite Development Server Middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Serving Production Static Assets standard built code...");
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`RoktoSetu full-stack service running safely on http://localhost:${PORT}`);
  });
}

startServer();
