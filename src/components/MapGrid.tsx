import React, { useState, useEffect } from "react";
import { Map, MapPin, Compass, Search, Filter, Sparkles, Navigation, Phone, CheckCircle } from "lucide-react";
import { User } from "../types";

interface MapGridProps {
  isEnglish: boolean;
  donors: User[];
  currentDistrict: string;
  currentUpazila: string;
  onCallDonor: (phone: string) => void;
  onChatWithDonor: (donor: User) => void;
}

interface MapMarker {
  id: string;
  name: string;
  type: "donor" | "hospital" | "bloodbank";
  bloodGroup?: string;
  phone: string;
  distance: number; // in km
  x: number; // coordinates relative percentage on map view box
  y: number;
}

export default function MapGrid({ isEnglish, donors, currentDistrict, currentUpazila, onCallDonor, onChatWithDonor }: MapGridProps) {
  const [selectedType, setSelectedType] = useState<"all" | "donor" | "hospital" | "bloodbank">("all");
  const [radarActive, setRadarActive] = useState(true);
  const [radius, setRadius] = useState<number>(5); // 1 to 15 km
  const [infoMarker, setInfoMarker] = useState<MapMarker | null>(null);

  // Preseeded static structures
  const staticHospitalsAndBanks: MapMarker[] = [
    { id: "hosp-1", name: "ঢাকা মেডিকেল কলেজ হাসপাতাল", type: "hospital", phone: "01722334455", distance: 1.2, x: 45, y: 55 },
    { id: "hosp-2", name: "বঙ্গবন্ধু শেখ মুজিব মেডিকেল বিশ্ববিদ্যালয় (BSMMU)", type: "hospital", phone: "01933445566", distance: 2.8, x: 50, y: 40 },
    { id: "bank-1", name: "কোয়ান্টাম ব্লাড ব্যাংক, শান্তিনগর", type: "bloodbank", phone: "01555667788", distance: 3.5, x: 65, y: 35 },
    { id: "bank-2", name: "সন্ধানী ব্লাড ব্যাংক (DMCH)", type: "bloodbank", phone: "01822331122", distance: 1.3, x: 43, y: 58 },
    { id: "bank-3", name: "রেড ক্রিসেন্ট ব্লাড সোসাইটি, ঢাকা", type: "bloodbank", phone: "01711229988", distance: 4.1, x: 30, y: 30 },
  ];

  // Dynamic markers list
  const [markers, setMarkers] = useState<MapMarker[]>([]);

  useEffect(() => {
    // Collect active donors and map them to coordinate space
    const donorMarkers: MapMarker[] = donors.map((d, index) => {
      // Determinate offset coordinates depending on upazila
      const angle = (index * 360) / (donors.length || 1);
      const rad = 0.15 + (index * 0.05); // radius spread on graph
      const x = 50 + Math.cos((angle * Math.PI) / 180) * rad * 100 * 0.3;
      const y = 50 + Math.sin((angle * Math.PI) / 180) * rad * 100 * 0.3;
      
      return {
        id: d.id,
        name: d.name,
        type: "donor",
        bloodGroup: d.bloodGroup,
        phone: d.phone,
        distance: Math.round((0.8 + index * 1.2) * 10) / 10,
        x: Math.min(90, Math.max(10, x)),
        y: Math.min(90, Math.max(10, y))
      };
    });

    const combined = [...donorMarkers, ...staticHospitalsAndBanks];
    setMarkers(combined);
  }, [donors]);

  // Filter markers list
  const filteredMarkers = markers.filter(m => {
    if (selectedType !== "all" && m.type !== selectedType) return false;
    return m.distance <= radius;
  });

  return (
    <div className="bg-white/95 rounded-2xl p-6 shadow-xl border border-red-50 flex flex-col h-full" id="live-map-grid">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <Compass className="w-5 h-5 text-red-600 animate-spin-slow" />
            <h2 className="text-lg font-bold text-gray-900">
              {isEnglish ? "Interactive Live Proximity Radar" : "লাইভ প্রক্সিমিটি রাডার ও দূরত্ব ট্র্যাকিং"}
            </h2>
          </div>
          <p className="text-gray-500 text-xs mt-0.5">
            {isEnglish 
              ? `Nearby search results for: ${currentDistrict || "Dhaka"} - ${currentUpazila || "All Zones"}` 
              : `নিকটস্থ সন্ধানক্ষেত্র: ${currentDistrict || "ঢাকা"} - ${currentUpazila || "সব এলাকা"}`}
          </p>
        </div>

        {/* View filters */}
        <div className="flex flex-wrap gap-2 text-xs">
          <button
            type="button"
            id="map-filter-all"
            onClick={() => setSelectedType("all")}
            className={`px-3 py-1.5 rounded-full font-medium transition-all ${
              selectedType === "all" 
                ? "bg-red-500 text-white shadow-md shadow-red-150" 
                : "bg-gray-100 text-gray-600 hover:bg-gray-250"
            }`}
          >
            {isEnglish ? "All" : "সমগ্র"}
          </button>
          <button
            type="button"
            id="map-filter-donors"
            onClick={() => setSelectedType("donor")}
            className={`px-3 py-1.5 rounded-full font-medium transition-all ${
              selectedType === "donor" 
                ? "bg-red-500 text-white shadow-md shadow-red-150" 
                : "bg-gray-100 text-gray-600 hover:bg-gray-250"
            }`}
          >
            {isEnglish ? "Donors" : "রক্তদাতা"}
          </button>
          <button
            type="button"
            id="map-filter-hospitals"
            onClick={() => setSelectedType("hospital")}
            className={`px-3 py-1.5 rounded-full font-medium transition-all ${
              selectedType === "hospital" 
                ? "bg-red-500 text-white shadow-md shadow-red-150" 
                : "bg-gray-100 text-gray-600 hover:bg-gray-250"
            }`}
          >
            {isEnglish ? "Hospitals" : "হাসপাতাল"}
          </button>
          <button
            type="button"
            id="map-filter-bloodbank"
            onClick={() => setSelectedType("bloodbank")}
            className={`px-3 py-1.5 rounded-full font-medium transition-all ${
              selectedType === "bloodbank" 
                ? "bg-red-500 text-white shadow-md shadow-red-150" 
                : "bg-gray-100 text-gray-600 hover:bg-gray-250"
            }`}
          >
            {isEnglish ? "Blood Banks" : "ব্লাড ব্যাংক"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1">
        {/* Radar Map Canvas screen */}
        <div className="lg:col-span-2 bg-[#121824] rounded-2xl relative overflow-hidden border border-gray-900 h-[400px] flex items-center justify-center shadow-inner" id="radar-canvas-container">
          
          {/* Simulated Geographical outline grid */}
          <div className="absolute inset-0 bg-[radial-gradient(#1f293d_1px,transparent_1px)] [background-size:16px_16px] opacity-70"></div>
          
          {/* Concentric Circle Range radar lines */}
          <div className="absolute w-[360px] h-[360px] border border-emerald-500/10 rounded-full flex items-center justify-center">
            <div className="w-[240px] h-[240px] border border-emerald-500/15 rounded-full flex items-center justify-center">
              <div className="w-[120px] h-[120px] border border-emerald-500/20 rounded-full"></div>
            </div>
          </div>
          
          {/* Radar Sweep Animation Line */}
          {radarActive && (
            <div className="absolute inset-0 bg-[conic-gradient(from_0deg,transparent_50%,rgba(16,185,129,0.06)_100%)] rounded-full animate-spin [animation-duration:8s]"></div>
          )}

          {/* Center User Location Pin */}
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 flex flex-col items-center">
            <span className="flex h-3 w-3 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-red-600"></span>
            </span>
            <div className="bg-red-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded shadow mt-1">
              {isEnglish ? "YOU" : "আপনার অবস্থান"}
            </div>
          </div>

          {/* Render markers */}
          {filteredMarkers.map((m) => {
            const isDonor = m.type === "donor";
            const isHosp = m.type === "hospital";
            
            return (
              <button
                key={m.id}
                type="button"
                id={`marker-${m.id}`}
                onClick={() => setInfoMarker(m)}
                style={{ left: `${m.x}%`, top: `${m.y}%` }}
                className="absolute -translate-x-1/2 -translate-y-1/2 transition-all hover:scale-125 z-20 group"
              >
                <div className={`p-1.5 rounded-full shadow-lg border relative ${
                  isDonor 
                    ? "bg-red-500 border-red-200 text-white" 
                    : isHosp 
                      ? "bg-blue-600 border-blue-200 text-white"
                      : "bg-emerald-500 border-emerald-250 text-white"
                }`}>
                  {isDonor ? (
                    <span className="text-[9px] font-extrabold block w-5 h-5 flex items-center justify-center">{m.bloodGroup}</span>
                  ) : (
                    <MapPin className="w-3.5 h-3.5" />
                  )}
                </div>
                {/* Popup minimal text tooltip on hover */}
                <div className="hidden group-hover:block absolute bottom-full mb-1 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-[9px] font-medium py-1 px-2 rounded whitespace-nowrap z-50 shadow-md">
                  {m.name} ({m.distance} km)
                </div>
              </button>
            );
          })}

          {/* Map Controls */}
          <div className="absolute right-3 bottom-3 flex flex-col gap-1 z-30">
            <button
              type="button"
              id="toggle-radar"
              onClick={() => setRadarActive(!radarActive)}
              className={`p-1.5 rounded bg-gray-800 text-xs border border-gray-700 font-medium ${radarActive ? "text-emerald-400" : "text-gray-400"}`}
            >
              {isEnglish ? "Radar" : "রাডার"}
            </button>
          </div>
        </div>

        {/* Proximity Stats & Marker Details sidebar */}
        <div className="flex flex-col justify-between" id="map-sidebar">
          <div className="space-y-4">
            <div>
              <div className="flex justify-between items-center text-xs font-semibold text-gray-700 mb-1">
                <span>{isEnglish ? "Radar Scanning Radius" : "খোঁজার ব্যাসার্ধ পরিমাপ"}</span>
                <span className="text-red-650">{radius} {isEnglish ? "km" : "কি.মি."}</span>
              </div>
              <input
                type="range"
                min="1"
                max="15"
                value={radius}
                id="radar-radius-slider"
                onChange={(e) => setRadius(Number(e.target.value))}
                className="w-full accent-red-500 cursor-pointer h-1.5 bg-gray-100 rounded-lg"
              />
              <div className="flex justify-between text-[9px] text-gray-400 mt-0.5">
                <span>1 {isEnglish ? "km" : "কি.মি."}</span>
                <span>15 {isEnglish ? "km" : "কি.মি."}</span>
              </div>
            </div>

            <div className="border-t pt-4">
              <h3 className="text-xs font-bold text-gray-800 uppercase tracking-wider mb-2 flex items-center justify-between">
                <span>{isEnglish ? "Detected in Range" : "শনাক্তকৃত নেটওয়ার্ক"}</span>
                <span className="bg-red-50 text-red-600 px-2 py-0.5 rounded-full text-[10px]">{filteredMarkers.length}</span>
              </h3>
              
              <div className="max-h-[180px] overflow-y-auto space-y-1.5 pr-1" id="detected-markers-list">
                {filteredMarkers.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setInfoMarker(m)}
                    className={`w-full text-left p-2 rounded-lg text-xs transition-all flex items-center justify-between border ${
                      infoMarker?.id === m.id
                        ? "bg-red-50/50 border-red-200"
                        : "bg-gray-50 border-transparent hover:bg-gray-100"
                    }`}
                  >
                    <div className="flex items-center gap-2 overflow-hidden">
                      <span className={`w-2 h-2 rounded-full shrink-0 ${
                        m.type === 'donor' ? 'bg-red-500' : m.type === 'hospital' ? 'bg-blue-500' : 'bg-emerald-500'
                      }`}></span>
                      <p className="font-medium text-gray-800 truncate">{m.name}</p>
                    </div>
                    <div className="text-gray-500 text-[10px] font-semibold flex items-center gap-1 shrink-0">
                      <span>{m.distance} km</span>
                      {m.bloodGroup && <span className="bg-red-150 text-red-700 px-1 rounded font-bold text-[9px]">{m.bloodGroup}</span>}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Interactive Info Board */}
          <div className="bg-red-50/35 border border-red-100 rounded-xl p-3.5 mt-4" id="proximity-selected-info">
            {infoMarker ? (
              <div>
                <div className="flex items-start justify-between gap-1.5">
                  <div>
                    <span className={`inline-block px-1.5 py-0.5 rounded text-[8px] font-bold uppercase tracking-wider text-white ${
                      infoMarker.type === 'donor' ? 'bg-red-500' : infoMarker.type === 'hospital' ? 'bg-blue-600' : 'bg-emerald-500'
                    }`}>
                      {infoMarker.type === 'donor' 
                        ? (isEnglish ? "Blood Donor" : "রক্তদাতা") 
                        : infoMarker.type === 'hospital' 
                          ? (isEnglish ? "Medical Hospital" : "হাসপাতাল") 
                          : (isEnglish ? "Blood Stock Bank" : "ব্লাড ব্যাংক")}
                    </span>
                    <h4 className="font-bold text-gray-900 text-xs mt-1">{infoMarker.name}</h4>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] text-gray-500 font-medium shrink-0 flex items-center gap-0.5">
                      <Navigation className="w-3 h-3 text-red-500 inline" />
                      <span>{infoMarker.distance} km</span>
                    </div>
                  </div>
                </div>

                <div className="flex gap-2 mt-3.5">
                  <button
                    type="button"
                    onClick={() => onCallDonor(infoMarker.phone)}
                    className="flex-1 bg-white hover:bg-gray-50 border border-gray-200 text-gray-700 py-1.5 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1.5 transition-all"
                  >
                    <Phone className="w-3.5 h-3.5 text-red-500" />
                    <span>{isEnglish ? "Call" : "সরাসরি কল"}</span>
                  </button>
                  {infoMarker.type === "donor" && (
                    <button
                      type="button"
                      onClick={() => onChatWithDonor({
                        id: infoMarker.id,
                        name: infoMarker.name,
                        phone: infoMarker.phone,
                        bloodGroup: infoMarker.bloodGroup || "O+",
                        district: currentDistrict,
                        upazila: currentUpazila,
                        role: "donor",
                        age: 28,
                        gender: "পুরুষ",
                        weight: 65,
                        address: "",
                        isAvailable: true,
                        points: 100,
                        rating: 5.0,
                        badges: [],
                        isVerified: true,
                        birthDate: ""
                      })}
                      className="flex-1 bg-red-500 hover:bg-red-650 text-white py-1.5 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1.5 transition-all shadow-md shadow-red-150"
                    >
                      <span>{isEnglish ? "Chat" : "মেসেজ লিখুন"}</span>
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="text-center py-6">
                <p className="text-gray-400 text-xs">
                  {isEnglish 
                    ? "Click on any point on the map to show coordinates and launch action triggers" 
                    : "যেকোনো মার্কার পিন পয়েন্টে স্পর্শ করে বিবরণ এবং নেভিগেশন একশন খুলুন"}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
