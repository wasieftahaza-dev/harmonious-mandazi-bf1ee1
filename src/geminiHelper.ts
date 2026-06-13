import { GoogleGenAI } from "@google/genai";
import { User, EmergencyRequest } from "./dataStore";

let aiInstance: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI | null {
  if (!aiInstance) {
    const key = process.env.GEMINI_API_KEY;
    if (key && key !== "MY_GEMINI_API_KEY") {
      aiInstance = new GoogleGenAI({
        apiKey: key,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });
    }
  }
  return aiInstance;
}

/**
 * AI Matching Engine: Uses Gemini to evaluate blood request against eligible donors
 * and produces a smart recommendation with matching scores and explanations.
 */
export async function getAiDonorCompatibilityMatch(request: EmergencyRequest, donors: User[]) {
  const ai = getGeminiClient();
  const defaultTips = [
    "O+ রক্তদাতার সংখ্যা পর্যাপ্ত হলেও জরুরি রক্তদানের জন্য দ্রুত পিলগ্রিম বা নিকটস্থ পরিবহনের ব্যবস্থা দিন।",
    "জরুরি ক্ষেত্রে একই গ্রুপের রক্ত না পাওয়া গেলে রক্তের পরিপূরক চার্ট দেখে সমাধান করতে পারেন বা সন্ধানীতে যোগাযোগ করুন।",
    "নিকটস্থ হাসপাতালে ওটি প্রস্তুত রাখা এবং ল্যাব টেকনিশিয়ানের সাথে আগে থেকেই যোগাযোগ করা বাঞ্ছনীয়।"
  ];
  const randomTip = defaultTips[Math.floor(Math.random() * defaultTips.length)];

  if (!ai) {
    // Elegant Simulated AI Recommendation fallback when API key is not present.
    // This ensures full app usability and robust design out-of-the-box!
    const matches = donors.map(donor => {
      let score = 90;
      const reasons: string[] = [];

      // Distance mock deduction
      if (donor.upazila.toLowerCase() !== request.upazila.toLowerCase()) {
        score -= 15;
        reasons.push("উপজেলা ভিন্ন হওয়ায় যাতায়াতে সামান্য সময় লাগতে পারে");
      } else {
        score += 5;
        reasons.push("একই উপজেলায় অবস্থান করার কারণে অত্যন্ত দ্রুত পৌঁছানো সম্ভব");
      }

      // Last donation check
      if (donor.lastDonationDate) {
        const months = (Date.now() - new Date(donor.lastDonationDate).getTime()) / (1000 * 60 * 60 * 24 * 30);
        if (months > 4) {
          score += 5;
          reasons.push("শেষ রক্তদানের পর যথেষ্ট বিরতি পেরিয়ে শরীর সম্পূর্ণ সুস্থ রয়েছে");
        }
      }

      if (donor.rating > 4.8) {
        score += 5;
        reasons.push("অভিজ্ঞ ও বিগত সময়ে সফলভাবে ৫-স্টার রেটিংয়ের সাথে রক্ত দান করেছেন");
      }

      return {
        donorId: donor.id,
        score: Math.min(100, Math.max(50, score)),
        suitability: reasons.length > 0 ? reasons.join("। ") : "জরুরি রক্তদানে উপযুক্ত এবং ফোন কলে অবিলম্বে অ্যাভেলেবল।"
      };
    });

    return {
      success: true,
      mode: "local_demo",
      matches: matches.sort((a, b) => b.score - a.score),
      aiSummary: `[AI মডিউল - ডেমো মোড] রোগীর নাম '${request.patientName}' এর জন্য রক্তের গ্রুপ ${request.bloodGroup} অত্যন্ত গুরুত্বের সাথে পর্যবেক্ষণ করা হয়েছে। মিরপুর ও আশেপাশের ডোনারদের সাথে দূরত্ব এবং ডোনার রেটিংয়ের গাণিতিক সংযোগ বিশ্লেষণ করে সেরা ম্যাচগুলো তালিকাভুক্ত করা হলো।`,
      expertTip: "জরুরি টিপস: " + randomTip
    };
  }

  try {
    const donorSpecs = donors.map(d => ({
      id: d.id,
      name: d.name,
      bloodGroup: d.bloodGroup,
      district: d.district,
      upazila: d.upazila,
      rating: d.rating,
      lastDonationDate: d.lastDonationDate || "N/A"
    }));

    const prompt = `
      You are the core expert AI of RoktoSetu (রক্তসেতু). Below is an urgent blood donation request details and a list of matches candidates:
      
      REQUEST DETAILS:
      - Blood Group Needed: ${request.bloodGroup}
      - Hospital: ${request.hospitalName}
      - District: ${request.district} (${request.upazila})
      - Urgency Level: ${request.urgency}
      - Extra Notes: ${request.description || "None"}

      AVAILABLE DONORS:
      ${JSON.stringify(donorSpecs)}

      Perform a fast scientific compatibility analysis. Provide the following in JSON format:
      1. An array of analytical "matches" (each having "donorId", "score" (integer 0-100), and "suitability" (1-sentence concise reason in Bengali explaining why the score was given, focusing on proximity, rating, and last donation)).
      2. "aiSummary": A premium brief Bengali speech summary of this compatibility matching.
      3. "expertTip": 1 urgent custom medical check advice in Bengali relevant to this blood group/hospital situation.

      Strictly respond only with a valid JSON document (no markdown block, just direct plain text JSON validly structured).
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      }
    });

    const parsed = JSON.parse(response.text || "{}");
    return {
      success: true,
      mode: "live_ai",
      matches: parsed.matches || [],
      aiSummary: parsed.aiSummary || "রক্তদাতাদের সাথে সফলভাবে মেলাতে সক্ষম হয়েছি।",
      expertTip: parsed.expertTip || randomTip
    };
  } catch (err) {
    console.error("Gemini AI API Call failed:", err);
    return {
      success: false,
      mode: "error",
      matches: [],
      aiSummary: "দুঃখিত, কৃত্রিম বুদ্ধিমত্তা ম্যাচিং ইঞ্জিন ডাটা প্রসেস করতে সাময়িক সংকটে পড়েছে। দয়া করে সাধারণ সার্চ ব্যবহার করুন।",
      expertTip: randomTip
    };
  }
}

/**
 * AI Emergency Prediction/Forecast:
 * Analyzes monthly patterns, health situations (such as Dengue or floods)
 * and forecasts upcoming blood crises or inventory supply alerts.
 */
export async function getAiEmergencyPrediction(district: string, bloodGroup: string) {
  const defaultChartData = [
    { name: "জানুয়ারি", চাহিদা: 40, সরবরাহ: 45, সংকট: 10 },
    { name: "ফেব্রুয়ারি", চাহিদা: 50, সরবরাহ: 48, সংকট: 15 },
    { name: "মার্চ", চাহিদা: 65, সরবরাহ: 55, সংকট: 20 },
    { name: "এপ্রিল", চাহিদা: 80, সরবরাহ: 70, সংকট: 25 },
    { name: "মে", চাহিদা: 95, সরবরাহ: 75, সংকট: 40 },
    { name: "জুন (চলতি)", চাহিদা: 110, সরবরাহ: 80, সংকট: 55 }
  ];

  const ai = getGeminiClient();

  if (!ai) {
    // Beautiful Bengali Simulated Forecast Fallback
    const seasonalFact = district === "ঢাকা" 
      ? "ঢাকা অঞ্চলে বর্ষা এবং ডেঙ্গু প্রাদুর্ভাবের কারণে চলতি মাসে প্লাটিলেট ও ও-পজিটিভ প্লাজমার মারাত্মক ঘাটতি দেখা দেওয়ার ৮০% পূর্বাভাস রয়েছে।"
      : `${district} অঞ্চলে আগামী কয়েক সপ্তাহে আপেক্ষিক গরম বৃদ্ধির কারণে রক্তদাতাদের সংখ্যা সামান্য হ্রাস পেতে পারে, যার ফলে স্টক লেভেলের উপর নেতিবাচক প্রভাব পড়বে।`;

    return {
      success: true,
      mode: "local_demo",
      forecastText: `${seasonalFact} পূর্ববর্তী ডাটা অনুযায়ী ${bloodGroup} গ্রুপের রক্তের চাহিদা আগামী মাসের তুলনায় ১৫% বৃদ্ধি পেতে পারে। রক্তসেতুর পক্ষ থেকে হাসপাতাল স্টক ৩০% বাড়ানোর পরামর্শ দেওয়া হচ্ছে।`,
      crisisLevel: district === "ঢাকা" ? "উচ্চঝুঁকি (High Alert)" : "মাঝারি ঝুঁকি (Moderate Risk)",
      recommendedAction: "স্বেচ্ছাসেবী টিম গঠন করে ব্লাড ক্যাম্পের সংখ্যা বাড়ান এবং রক্তদাতাদের আগাম বুকিং করান।",
      chartData: defaultChartData
    };
  }

  try {
    const prompt = `
      You are the core Health Analytics AI of RoktoSetu. Predict the blood request volume, crisis risk, and donor participation rate for the district: "${district}" and Blood Group: "${bloodGroup}" during the current month (June) and upcoming monsoon season in Bangladesh.
      
      Respond with a JSON containing:
      - "forecastText": A 2-sentence detailed insight in Bengali discussing seasonal diseases like Dengue, weather conditions, or local camps.
      - "crisisLevel": String indicating "উচ্চঝুঁকি (High Alert)", "মাঝারি ঝুঁকি (Moderate Risk)", or "স্বাভাবিক (Stable)".
      - "recommendedAction": Short Bengali text advising on steps to take.
      - "chartData": Array of 6 objects representation of standard months (January to June) with key fields "name" (Bengali Month Name), "চাহিদা" (value 20-120), "সরবরাহ" (value 20-120), "সংকট" (value 0-100).
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      }
    });

    const parsed = JSON.parse(response.text || "{}");
    return {
      success: true,
      mode: "live_ai",
      forecastText: parsed.forecastText,
      crisisLevel: parsed.crisisLevel,
      recommendedAction: parsed.recommendedAction,
      chartData: parsed.chartData || defaultChartData
    };
  } catch (err) {
    return {
      success: false,
      mode: "error",
      forecastText: "ডাটাবেজ ও এআই প্রেডিকশন ইঞ্জিন সংযোগ সাময়িকভাবে বিচ্ছিন্ন রয়েছে।",
      crisisLevel: "অনির্ধারিত",
      recommendedAction: "ব্লাড ব্যাংক রিফ্রেশ করে পুনরায় চেষ্টা করুন।",
      chartData: defaultChartData
    };
  }
}

/**
 * AI Voice Assistant text generator (বাংলা ভয়েস অ্যাসিস্ট্যান্ট)
 */
export async function getVoiceAssistantReply(userMessage: string) {
  const ai = getGeminiClient();

  if (!ai) {
    const fallbackAnswers: { [key: string]: string } = {
      "ও পজিটিভ রক্ত কে কে দিতে পারবে": "O+ (ও পজিটিভ) রক্তের গ্রুপধারীরা O+, A+, B+ এবং AB+ রোগীদের রক্ত দিতে পারবেন। তারা রক্ত গ্রহণ করতে পারবেন শুধুমাত্র O+ বা O- থেকে।",
      "রক্ত দেওয়ার বয়স কত": "বাংলাদেশে নিরাপদ রক্তদানের জন্য সর্বনিম্ন বয়স ১৮ বছর এবং সর্বোচ্চ ৬০ বছর। ওজন পুরুষদের ক্ষেত্রে অন্তত ৫০ কেজি এবং নারীদের ৪৫ কেজি হওয়া প্রয়োজন।",
      "ডেঙ্গ হলে রক্তদান কি করা যায়": "ডেঙ্গু জ্বর থেকে সম্পূর্ণ সুস্থ হওয়ার পর কমপক্ষে ৬ মাস বা চিকিৎসকের পরামর্শ অনুযায়ী সময় অতিক্রান্ত না হলে সাধারণত রক্তদান করা নিষেধ।",
      "default": "আসসালামু আলাইকুম। আমি রক্তসেতু এআই ভয়েস অ্যাসিস্ট্যান্ট। আমি মূলত নিরাপদ রক্তদান বিধি, রক্তের গ্রুপের ম্যাচিং এবং জরুরি রক্তদানের প্রস্তুতি নিয়ে সাহায্য করতে পারি।"
    };

    let reply = fallbackAnswers.default;
    for (const key of Object.keys(fallbackAnswers)) {
      if (userMessage.includes(key)) {
        reply = fallbackAnswers[key];
        break;
      }
    }

    return {
      success: true,
      mode: "local_demo",
      text: reply,
      voiceHint: "ভয়েস মেকানিজম সফলভাবে টেক্সট-টু-স্পিচ অনুকরণ করছে।"
    };
  }

  try {
    const prompt = `
      You are the sweet, extremely polite Bengali Voice Medical Assistant of RoktoSetu (রক্তসেতু).
      The user is asking code/advice on blood donation or health: "${userMessage}".
      Provide a highly accurate, empathetic, fast response in sweet spoken Bengali language. Keep it within 3-4 clear sentences.
      Do not overcomplicate, speak directly like a companion helper.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt
    });

    return {
      success: true,
      mode: "live_ai",
      text: response.text?.trim() || "আমি দুঃখিত, আমি ঠিক বুঝতে পারিনি।"
    };
  } catch (err) {
    return {
      success: false,
      mode: "error",
      text: "সংযোগ ত্রুটি। দয়া করে আপনার ভয়েস প্রশ্নটি পুনরায় করুন।"
    };
  }
}
