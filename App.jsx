import React, { useState, useEffect, useRef } from 'react';

// ==========================================
// 1. SPORT CONFIGURATIE, KLEUREN & ICONEN
// ==========================================
const SPORTS = {
  run: {
    name: 'Lopen',
    plannedColor: '#FDBA74',
    completedColor: '#C2410C',
    plannedCardBg: 'bg-orange-50/50 border-orange-200/80',
    completedCardBg: 'bg-orange-100/80 border-orange-300',
    bgLight: 'bg-orange-50',
    bgCompletedBadge: 'bg-orange-600 text-white',
    textClass: 'text-orange-600',
  },
  bike: {
    name: 'Fietsen',
    plannedColor: '#93C5FD',
    completedColor: '#1D4ED8',
    plannedCardBg: 'bg-blue-50/50 border-blue-200/80',
    completedCardBg: 'bg-blue-100/80 border-blue-300',
    bgLight: 'bg-blue-50',
    bgCompletedBadge: 'bg-blue-700 text-white',
    textClass: 'text-blue-600',
  },
  swim: {
    name: 'Zwemmen',
    plannedColor: '#67E8F9',
    completedColor: '#0E7490',
    plannedCardBg: 'bg-cyan-50/50 border-cyan-200/80',
    completedCardBg: 'bg-cyan-100/80 border-cyan-300',
    bgLight: 'bg-cyan-50',
    bgCompletedBadge: 'bg-cyan-700 text-white',
    textClass: 'text-cyan-600',
  },
};

const ZONES = {
  Z1: { color: '#94A3B8', height: 24, label: 'Z1 Herstel' },
  Z2: { color: '#38BDF8', height: 40, label: 'Z2 Duur' },
  Z3: { color: '#FACC15', height: 55, label: 'Z3 Tempo' },
  Z4: { color: '#F97316', height: 70, label: 'Z4 Drempel' },
  Z5: { color: '#EF4444', height: 84, label: 'Z5 VO2max' },
  Z6: { color: '#A855F7', height: 92, label: 'Z6 Anaeroob' },
  Z7: { color: '#EC4899', height: 100, label: 'Z7 Sprint' },
};

const NL_DAYS_FULL = ['Zondag', 'Maandag', 'Dinsdag', 'Woensdag', 'Donderdag', 'Vrijdag', 'Zaterdag'];
const NL_MONTHS_SHORT = ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];

// Huidige referentiedatum (Vrijdag 11 dec 2026)
const TODAY_STR = '2026-12-11';

// ==========================================
// 2. INITIËLE TRAININGSDATA & PROFIEL
// ==========================================
const INITIAL_WORKOUTS = [
  {
    id: 'w50-1',
    date: '2026-12-08',
    sport: 'swim',
    completed: true,
    title: 'Club Zwemtraining',
    durationMin: 60,
    durationText: '1u 00m',
    distanceText: '2.6 km',
    zoneSummary: 'Z2-Z4 • CSS Tempo',
    isInterval: true,
    intervalSummary: '600m WU • 8x100m Z4 (15s) • 400m Z2',
    description: 'Zwemtraining in het 25m bad met focus op drempeltempo (CSS).',
    visualBlocks: [
      { zone: 'Z1', mins: 10 }, { zone: 'Z2', mins: 8 }, { zone: 'Z4', mins: 4 },
      { zone: 'Z1', mins: 2 }, { zone: 'Z4', mins: 4 }, { zone: 'Z1', mins: 2 },
      { zone: 'Z4', mins: 4 }, { zone: 'Z1', mins: 2 }, { zone: 'Z4', mins: 4 },
      { zone: 'Z2', mins: 12 }, { zone: 'Z1', mins: 8 }
    ],
    steps: [
      { phase: 'Warming-up', detail: '400m vrij + 4x50m versnellingen', zone: 'Z1' },
      { phase: 'Hoofdset', detail: '8x 100m op CSS-tempo (1:34/100m), 15s rust', zone: 'Z4' },
      { phase: 'Techniek', detail: '400m enkelzijdig ademhalen (om de 3 slagen)', zone: 'Z2' },
      { phase: 'Cooling-down', detail: '200m rustig uitzwemmen', zone: 'Z1' }
    ]
  },
  {
    id: 'w50-2',
    date: '2026-12-09',
    sport: 'run',
    completed: true,
    title: 'Herstelloop & Cadans',
    durationMin: 45,
    durationText: '45m',
    distanceText: '8.5 km',
    zoneSummary: 'Z2 • 178 spm',
    isInterval: false,
    description: 'Korte ontspannen loop met aandacht voor lichte pasfrequentie.',
    steps: [
      { phase: 'Duurloop', detail: '40 min rustig in Zone 2', zone: 'Z2' },
      { phase: 'Strides', detail: '4x 20s vlotte versnelling met 40s wandelen', zone: 'Z3' }
    ]
  },
  {
    id: 'w50-3',
    date: '2026-12-10',
    sport: 'run',
    completed: true,
    title: 'Piste Intervallen 6x800m',
    durationMin: 60,
    durationText: '1u 00m',
    distanceText: '11.4 km',
    zoneSummary: 'Z5 • 3:55/km',
    isInterval: true,
    intervalSummary: '15m Z2 • 6x (3m Z5 / 90s Z1) • 12m Z1',
    description: 'VO2max intervaltraining op de atletiekpiste. Strakke rondetijden lopen en volledig herstellen in de pauze.',
    visualBlocks: [
      { zone: 'Z1', mins: 6 }, { zone: 'Z2', mins: 9 }, { zone: 'Z5', mins: 4 },
      { zone: 'Z1', mins: 2.5 }, { zone: 'Z5', mins: 4 }, { zone: 'Z1', mins: 2.5 },
      { zone: 'Z5', mins: 4 }, { zone: 'Z1', mins: 2.5 }, { zone: 'Z5', mins: 4 },
      { zone: 'Z1', mins: 2.5 }, { zone: 'Z5', mins: 4 }, { zone: 'Z1', mins: 2.5 },
      { zone: 'Z5', mins: 4 }, { zone: 'Z1', mins: 8.5 }
    ],
    steps: [
      { phase: 'Warming-up', detail: '15 min rustig inlopen + loopscholing', zone: 'Z2' },
      { phase: 'Kern (6x)', detail: '800m in 3:08 (3:55/km) @ Zone 5', zone: 'Z5' },
      { phase: 'Pauze', detail: '200m dribbelen / wandelen (90 sec)', zone: 'Z1' },
      { phase: 'Cooling-down', detail: '10 min heel rustig uitlopen op gras', zone: 'Z1' }
    ]
  },
  {
    id: 'w50-4',
    date: '2026-12-11',
    sport: 'bike',
    completed: false,
    title: 'Over/Under Drempel Blokken',
    durationMin: 65,
    durationText: '1u 05m',
    distanceText: '34 km',
    zoneSummary: 'Z3-Z4 • 272W FTP',
    isInterval: true,
    intervalSummary: '12m Z2 • 3x 10m (2m Z3 / 1m Z4) • 10m Z1',
    description: 'Lactaatverwerking trainen door net onder (235W) en net boven (285W) je FTP te fietsen.',
    visualBlocks: [
      { zone: 'Z1', mins: 6 }, { zone: 'Z2', mins: 8 },
      { zone: 'Z3', mins: 4 }, { zone: 'Z4', mins: 3 }, { zone: 'Z3', mins: 4 }, { zone: 'Z1', mins: 5 },
      { zone: 'Z3', mins: 4 }, { zone: 'Z4', mins: 3 }, { zone: 'Z3', mins: 4 }, { zone: 'Z1', mins: 5 },
      { zone: 'Z3', mins: 4 }, { zone: 'Z4', mins: 3 }, { zone: 'Z3', mins: 4 }, { zone: 'Z1', mins: 8 }
    ],
    steps: [
      { phase: 'Warming-up', detail: '14 min rustig opwarmen (145-190W)', zone: 'Z2' },
      { phase: 'Blok 1-3', detail: '3x 11 min afwisselend 4m Z3 & 3m Z4', zone: 'Z4' },
      { phase: 'Herstel', detail: '5 min losrijden tussen de blokken', zone: 'Z1' },
      { phase: 'Cooling-down', detail: '8 min uitrijden', zone: 'Z1' }
    ]
  },
  {
    id: 'w50-5',
    date: '2026-12-12',
    sport: 'bike',
    completed: false,
    title: 'Lange Duurrit Vlaamse Ardennen',
    durationMin: 165,
    durationText: '2u 45m',
    distanceText: '80 km',
    zoneSummary: 'Z2 • 195W',
    isInterval: false,
    description: 'Lange aerobe duurrit met enkele korte hellingen.',
    steps: [
      { phase: 'Duurrit', detail: '2u 45m basisduur in Zone 2 (165-204W)', zone: 'Z2' }
    ]
  },
  {
    id: 'w50-6',
    date: '2026-12-13',
    sport: 'swim',
    completed: false,
    title: 'Ochtend Duurzwemmen',
    durationMin: 45,
    durationText: '45m',
    distanceText: '2.0 km',
    zoneSummary: 'Z2 • Continu',
    isInterval: false,
    description: 'Rustige 2 km duurzwemmen voor het ontbijt.',
    steps: [
      { phase: 'Warming-up', detail: '300m rustig inzwemmen', zone: 'Z1' },
      { phase: 'Kern', detail: '1500m onafgebroken vrijeslag in Z2', zone: 'Z2' },
      { phase: 'Cooling-down', detail: '200m loszwemmen', zone: 'Z1' }
    ]
  },
  {
    id: 'w50-7',
    date: '2026-12-13',
    sport: 'run',
    completed: false,
    title: 'Zondagse Lange Duurloop',
    durationMin: 75,
    durationText: '1u 15m',
    distanceText: '14.0 km',
    zoneSummary: 'Z2 • 5:21/km',
    isInterval: false,
    description: 'Wekelijkse lange duurloop langs de Dijle.',
    steps: [
      { phase: 'Basisduur', detail: '60 min rustig in Zone 2', zone: 'Z2' },
      { phase: 'Finish', detail: '15 min versnellen naar marathontempo', zone: 'Z3' }
    ]
  }
];

const INITIAL_PROFILE = {
  name: 'Thomas Peeters',
  goal: '70.3 Triatlon & Halve Marathon',
  weight: 71.5,
  maxHr: 188,
  restHr: 46,
  ftp: 272,
  runThresholdPace: '4:05',
  swimCssPace: '1:34',
  clubDays: 'Di (Zwemmen) & Do (Piste)',
  zones: {
    bike: [
      { code: 'Z1', name: 'Actief Herstel', range: '< 150 W', color: '#94A3B8' },
      { code: 'Z2', name: 'Duur / Endurance', range: '150 - 204 W', color: '#38BDF8' },
      { code: 'Z3', name: 'Tempo', range: '205 - 245 W', color: '#FACC15' },
      { code: 'Z4', name: 'Drempel (FTP)', range: '246 - 286 W', color: '#F97316' },
      { code: 'Z5', name: 'VO2max', range: '287 - 326 W', color: '#EF4444' },
      { code: 'Z6', name: 'Anaeroob', range: '327 - 408 W', color: '#A855F7' },
      { code: 'Z7', name: 'Neuromusculair', range: '> 408 W', color: '#EC4899' }
    ],
    bikeHr: [
      { code: 'Z1', name: 'Herstel', range: '< 128 bpm', color: '#94A3B8' },
      { code: 'Z2', name: 'Aerobe Duur', range: '128 - 144 bpm', color: '#38BDF8' },
      { code: 'Z3', name: 'Tempo', range: '145 - 158 bpm', color: '#FACC15' },
      { code: 'Z4', name: 'Drempel', range: '159 - 172 bpm', color: '#F97316' },
      { code: 'Z5', name: 'VO2max / Max', range: '> 172 bpm', color: '#EF4444' }
    ],
    run: [
      { code: 'Z1', name: 'Herstelloop', range: '> 5:35 /km', hrRange: '< 132 bpm', color: '#94A3B8' },
      { code: 'Z2', name: 'Aerobe Duur', range: '4:55 - 5:35 /km', hrRange: '132 - 148 bpm', color: '#38BDF8' },
      { code: 'Z3', name: 'Marathontempo', range: '4:25 - 4:54 /km', hrRange: '149 - 161 bpm', color: '#FACC15' },
      { code: 'Z4', name: 'Drempeltempo', range: '4:00 - 4:24 /km', hrRange: '162 - 174 bpm', color: '#F97316' },
      { code: 'Z5', name: 'VO2max / Interval', range: '< 4:00 /km', hrRange: '> 174 bpm', color: '#EF4444' }
    ],
    swim: [
      { code: 'Z1', name: 'Loszwemmen', range: '> 1:52 /100m', color: '#94A3B8' },
      { code: 'Z2', name: 'Aerobe Basis', range: '1:42 - 1:52 /100m', color: '#38BDF8' },
      { code: 'Z3', name: 'Tempo', range: '1:36 - 1:41 /100m', color: '#FACC15' },
      { code: 'Z4', name: 'CSS Drempel', range: '1:31 - 1:35 /100m', color: '#F97316' },
      { code: 'Z5', name: 'Sprint / Anaeroob', range: '< 1:31 /100m', color: '#EF4444' }
    ]
  }
};

// ==========================================
// 3. DATUM & BEREKENING HULPFUNCTIES
// ==========================================
function toDateStr(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function addDays(date, days) {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

function getMondayOfWeek(date) {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  return new Date(d.setDate(diff));
}

function getISOWeekNumber(date) {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
}

function formatMinutes(totalMins) {
  const h = Math.floor(totalMins / 60);
  const m = totalMins % 60;
  if (h === 0) return `${m}m`;
  return `${h}u ${String(m).padStart(2, '0')}m`;
}

// ==========================================
// 4. SVG SPORT ICONEN COMPONENT
// ==========================================
function SportIcon({ sport, className = 'w-3.5 h-3.5' }) {
  if (sport === 'run') {
    return (
      <svg className={className} fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M13 4a2 2 0 100-4 2 2 0 000 4zm-2.5 5.5L8 14l-3 1m5.5-5.5l3.5 2 3-1.5M10.5 9.5L9 17l-4 3m5.5-3l3.5 3.5 1.5 3.5" />
      </svg>
    );
  }
  if (sport === 'bike') {
    return (
      <svg className={className} fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
        <circle cx="5.5" cy="17.5" r="3.5" />
        <circle cx="18.5" cy="17.5" r="3.5" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 6a1 1 0 100-2 1 1 0 000 2zm-3 11.5V14l-3-3 4-3 2 3h3" />
      </svg>
    );
  }
  return (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M2 16c1.5 1 3 1 4.5 0s3-1 4.5 0 3 1 4.5 0 3-1 4.5 0M2 20c1.5 1 3 1 4.5 0s3-1 4.5 0 3 1 4.5 0 3-1 4.5 0M16 11l-3-3-3 2-3-2m9-2a1.5 1.5 0 100-3 1.5 1.5 0 000 3z" />
    </svg>
  );
}

// ==========================================
// 5. HOOFD APPLICATIE (PWA READY)
// ==========================================
export default function App() {
  const [activeTab, setActiveTab] = useState('calendar'); // 'calendar' | 'chat' | 'settings'
  const [currentWeekStart, setCurrentWeekStart] = useState(() => new Date(2026, 11, 7));
  const [workouts, setWorkouts] = useState(INITIAL_WORKOUTS);
  const [profile, setProfile] = useState(INITIAL_PROFILE);

  // Settings Sub-tabs
  const [activeZoneSport, setActiveZoneSport] = useState('bike');
  const [activeZoneMetric, setActiveZoneMetric] = useState('primary');
  const [connectedApps, setConnectedApps] = useState([
    { id: 'garmin', name: 'Garmin Connect', desc: 'Synchroniseer geplande workouts naar je horloge', connected: true, lastSync: '2 min geleden', accent: 'bg-sky-600', badge: 'GC' },
    { id: 'strava', name: 'Strava', desc: 'Importeer voltooide activiteiten automatisch', connected: true, lastSync: 'Vandaag, 08:30', accent: 'bg-orange-500', badge: 'ST' }
  ]);

  // Modals & UI Feedback
  const [selectedWorkoutId, setSelectedWorkoutId] = useState(null);
  const [showPwaGuide, setShowPwaGuide] = useState(false);
  const [highlightedDateStr, setHighlightedDateStr] = useState(null);
  const [toastMsg, setToastMsg] = useState('');

  // AI Chat State
  const [chatInput, setChatInput] = useState('');
  const [isAiThinking, setIsAiThinking] = useState(false);
  const [chatHistory, setChatHistory] = useState([
    {
      id: 'm1',
      sender: 'ai',
      time: '09:10',
      text: 'Welkom terug! Je weekschema staat klaar op basis van FTP 272W. Vraag me gerust om een training te verplaatsen, een nieuwe intervaltraining toe te voegen of je clubtraining aan te passen.',
      actionCard: null
    }
  ]);

  const chatEndRef = useRef(null);

  // Injecteer PWA Meta Tags & Web App Manifest dynamisch voor mobiele installatie
  useEffect(() => {
    document.title = 'TriPlan — Mobiele Trainingsplanner';
    const manifest = {
      name: 'TriPlan AI Trainingsplanner',
      short_name: 'TriPlan',
      start_url: '.',
      display: 'standalone',
      background_color: '#F8FAFC',
      theme_color: '#0F172A',
      description: 'Persoonlijke triatlon- en duurtrainingsplanner met AI Coach'
    };
    const stringManifest = JSON.stringify(manifest);
    const blob = new Blob([stringManifest], { type: 'application/json' });
    const manifestURL = URL.createObjectURL(blob);
    let link = document.querySelector('link[rel="manifest"]');
    if (!link) {
      link = document.createElement('link');
      link.rel = 'manifest';
      document.head.appendChild(link);
    }
    link.href = manifestURL;
  }, []);

  useEffect(() => {
    if (activeTab === 'chat' && chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatHistory, activeTab, isAiThinking]);

  const triggerToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 2600);
  };

  // ==========================================
  // 6. ECHTE AI COACH INTEGRATIE (GEMINI API)
  // ==========================================
  const handleSendMessage = async (customPrompt) => {
    const promptText = (typeof customPrompt === 'string' ? customPrompt : chatInput).trim();
    if (!promptText || isAiThinking) return;

    if (typeof customPrompt !== 'string') setChatInput('');

    const nowTime = new Date().toLocaleTimeString('nl-BE', { hour: '2-digit', minute: '2-digit' });
    setChatHistory(prev => [...prev, { id: 'u-' + Date.now(), sender: 'user', time: nowTime, text: promptText }]);
    setIsAiThinking(true);

    try {
      const apiKey = "";
      const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`;

      const systemPrompt = `Je bent een deskundige Nederlandse triatlon- en duurtraining AI Coach.
Je beheert de trainingskalender van de atleet.
Huidig profiel atleet: FTP ${profile.ftp}W, Lopen drempeltempo ${profile.runThresholdPace}/km, Zwemmen CSS ${profile.swimCssPace}/100m, Vaste clubdagen: ${profile.clubDays}.
Vandaag is het vrijdag ${TODAY_STR}.
Huidige trainingen in de kalender (JSON):
${JSON.stringify(workouts.map(w => ({ id: w.id, date: w.date, sport: w.sport, title: w.title, durationMin: w.durationMin, distanceText: w.distanceText, completed: w.completed })))}

Analyseer de vraag van de atleet. Als de atleet een training wil aanpassen, verplaatsen, toevoegen of verwijderen, geef dan een duidelijke actie terug in het gestructureerde JSON-antwoord zodat de kalender direct wordt bijgewerkt.
- Gebruik "update" om een bestaande workout (via workoutId) aan te passen of te verplaatsen naar een andere datum (YYYY-MM-DD).
- Gebruik "create" om een nieuwe training toe te voegen op een datum (YYYY-MM-DD).
- Gebruik "delete" om een training te schrappen (via workoutId).
- Gebruik "none" als het enkel een informatieve vraag is.
Zorg bij intervaltrainingen altijd voor een realistische visualBlocks array (met zone "Z1" t/m "Z5" en mins als getal) en steps array.`;

      const payload = {
        contents: [{ parts: [{ text: promptText }] }],
        systemInstruction: { parts: [{ text: systemPrompt }] },
        generationConfig: {
          responseMimeType: "application/json",
          responseSchema: {
            type: "OBJECT",
            properties: {
              replyText: { type: "STRING", description: "Vriendelijk en concreet antwoord in het Nederlands." },
              actionType: { type: "STRING", enum: ["none", "update", "create", "delete"] },
              targetWorkoutId: { type: "STRING", description: "ID van de bestaande workout bij update of delete." },
              workoutData: {
                type: "OBJECT",
                properties: {
                  date: { type: "STRING", description: "Datum in YYYY-MM-DD formaat" },
                  sport: { type: "STRING", enum: ["run", "bike", "swim"] },
                  title: { type: "STRING" },
                  durationMin: { type: "NUMBER" },
                  durationText: { type: "STRING" },
                  distanceText: { type: "STRING" },
                  zoneSummary: { type: "STRING" },
                  isInterval: { type: "BOOLEAN" },
                  intervalSummary: { type: "STRING" },
                  description: { type: "STRING" },
                  visualBlocks: {
                    type: "ARRAY",
                    items: {
                      type: "OBJECT",
                      properties: {
                        zone: { type: "STRING", enum: ["Z1", "Z2", "Z3", "Z4", "Z5"] },
                        mins: { type: "NUMBER" }
                      }
                    }
                  },
                  steps: {
                    type: "ARRAY",
                    items: {
                      type: "OBJECT",
                      properties: {
                        phase: { type: "STRING" },
                        detail: { type: "STRING" },
                        zone: { type: "STRING", enum: ["Z1", "Z2", "Z3", "Z4", "Z5"] }
                      }
                    }
                  }
                }
              }
            },
            required: ["replyText", "actionType"]
          }
        }
      };

      // API call met exponential backoff
      let result = null;
      for (let attempt = 0; attempt < 3; attempt++) {
        const response = await fetch(apiUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (response.ok) {
          result = await response.json();
          break;
        }
        await new Promise(r => setTimeout(r, Math.pow(2, attempt) * 1000));
      }

      const rawText = result?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!rawText) throw new Error('Geen geldig antwoord van AI');

      const aiResponse = JSON.parse(rawText);
      let actionCard = null;

      if (aiResponse.actionType === 'update' && aiResponse.targetWorkoutId && aiResponse.workoutData) {
        setWorkouts(prev => prev.map(w => {
          if (w.id === aiResponse.targetWorkoutId) {
            const updated = {
              ...w,
              ...aiResponse.workoutData,
              visualBlocks: aiResponse.workoutData.visualBlocks?.length ? aiResponse.workoutData.visualBlocks : w.visualBlocks,
              steps: aiResponse.workoutData.steps?.length ? aiResponse.workoutData.steps : w.steps,
            };
            actionCard = {
              title: updated.title,
              subtitle: `${updated.date} • ${updated.durationText} (${updated.distanceText})`,
              targetDate: updated.date
            };
            return updated;
          }
          return w;
        }));
      } else if (aiResponse.actionType === 'create' && aiResponse.workoutData) {
        const newWorkout = {
          id: 'ai-' + Date.now(),
          completed: false,
          date: aiResponse.workoutData.date || TODAY_STR,
          sport: aiResponse.workoutData.sport || 'run',
          title: aiResponse.workoutData.title || 'AI Training',
          durationMin: aiResponse.workoutData.durationMin || 45,
          durationText: aiResponse.workoutData.durationText || '45m',
          distanceText: aiResponse.workoutData.distanceText || '8 km',
          zoneSummary: aiResponse.workoutData.zoneSummary || 'Z2',
          isInterval: Boolean(aiResponse.workoutData.isInterval),
          intervalSummary: aiResponse.workoutData.intervalSummary || '',
          description: aiResponse.workoutData.description || 'Gegenereerd door AI Training Coach.',
          visualBlocks: aiResponse.workoutData.visualBlocks || [],
          steps: aiResponse.workoutData.steps || [{ phase: 'Kern', detail: 'Volg de geplande zones', zone: 'Z2' }]
        };
        setWorkouts(prev => [...prev, newWorkout]);
        actionCard = {
          title: newWorkout.title,
          subtitle: `${newWorkout.date} • ${newWorkout.durationText} (${newWorkout.distanceText})`,
          targetDate: newWorkout.date
        };
      } else if (aiResponse.actionType === 'delete' && aiResponse.targetWorkoutId) {
        setWorkouts(prev => prev.filter(w => w.id !== aiResponse.targetWorkoutId));
      }

      setChatHistory(prev => [
        ...prev,
        {
          id: 'ai-' + Date.now(),
          sender: 'ai',
          time: new Date().toLocaleTimeString('nl-BE', { hour: '2-digit', minute: '2-digit' }),
          text: aiResponse.replyText,
          actionCard
        }
      ]);
    } catch (err) {
      setChatHistory(prev => [
        ...prev,
        {
          id: 'err-' + Date.now(),
          sender: 'ai',
          time: new Date().toLocaleTimeString('nl-BE', { hour: '2-digit', minute: '2-digit' }),
          text: 'Er ging even iets mis bij het verbinden met de AI Coach. Probeer het gerust opnieuw!',
          actionCard: null
        }
      ]);
    } finally {
      setIsAiThinking(false);
    }
  };

  const jumpToDateInCalendar = (dateStr) => {
    const d = new Date(dateStr + 'T12:00:00');
    setCurrentWeekStart(getMondayOfWeek(d));
    setHighlightedDateStr(dateStr);
    setActiveTab('calendar');
    setTimeout(() => setHighlightedDateStr(null), 2600);
  };

  // ==========================================
  // 7. ZONES HERBEREKENEN & OPSLAAN
  // ==========================================
  const recalculateZones = () => {
    const ftp = Number(profile.ftp) || 272;
    const maxHr = Number(profile.maxHr) || 188;
    const restHr = Number(profile.restHr) || 46;
    const hrr = Math.max(40, maxHr - restHr);

    const z1Max = Math.round(ftp * 0.55);
    const z2Max = Math.round(ftp * 0.75);
    const z3Max = Math.round(ftp * 0.90);
    const z4Max = Math.round(ftp * 1.05);
    const z5Max = Math.round(ftp * 1.20);
    const z6Max = Math.round(ftp * 1.50);

    const updatedBike = [
      { ...profile.zones.bike[0], range: `< ${z1Max} W` },
      { ...profile.zones.bike[1], range: `${z1Max} - ${z2Max} W` },
      { ...profile.zones.bike[2], range: `${z2Max + 1} - ${z3Max} W` },
      { ...profile.zones.bike[3], range: `${z3Max + 1} - ${z4Max} W` },
      { ...profile.zones.bike[4], range: `${z4Max + 1} - ${z5Max} W` },
      { ...profile.zones.bike[5], range: `${z5Max + 1} - ${z6Max} W` },
      { ...profile.zones.bike[6], range: `> ${z6Max} W` }
    ];

    const bHr1 = Math.round(restHr + hrr * 0.58);
    const bHr2 = Math.round(restHr + hrr * 0.69);
    const bHr3 = Math.round(restHr + hrr * 0.79);
    const bHr4 = Math.round(restHr + hrr * 0.89);

    const updatedBikeHr = [
      { ...profile.zones.bikeHr[0], range: `< ${bHr1} bpm` },
      { ...profile.zones.bikeHr[1], range: `${bHr1} - ${bHr2} bpm` },
      { ...profile.zones.bikeHr[2], range: `${bHr2 + 1} - ${bHr3} bpm` },
      { ...profile.zones.bikeHr[3], range: `${bHr3 + 1} - ${bHr4} bpm` },
      { ...profile.zones.bikeHr[4], range: `> ${bHr4} bpm` }
    ];

    setProfile(prev => ({
      ...prev,
      zones: { ...prev.zones, bike: updatedBike, bikeHr: updatedBikeHr }
    }));
    triggerToast('Trainingszones herberekend!');
  };

  // ==========================================
  // 8. BEREKENINGEN VOOR HUIDIGE WEEKVIEW
  // ==========================================
  const weekEnd = addDays(currentWeekStart, 6);
  const weekNum = getISOWeekNumber(currentWeekStart);
  const startStr = `${currentWeekStart.getDate()} ${NL_MONTHS_SHORT[currentWeekStart.getMonth()]}`;
  const endStr = `${weekEnd.getDate()} ${NL_MONTHS_SHORT[weekEnd.getMonth()]} ${weekEnd.getFullYear()}`;

  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const d = addDays(currentWeekStart, i);
    const dStr = toDateStr(d);
    const dayWorkouts = workouts.filter(w => w.date === dStr);
    return { dateObj: d, dateStr: dStr, workouts: dayWorkouts };
  });

  const totalWeekMins = weekDays.reduce(
    (sum, day) => sum + day.workouts.reduce((s, w) => s + w.durationMin, 0),
    0
  );

  const selectedWorkout = workouts.find(w => w.id === selectedWorkoutId) || null;

  return (
    <div className="min-h-screen bg-slate-100 flex justify-center font-sans text-slate-900 select-none">
      {/* Mobiele App Container */}
      <div className="w-full max-w-md min-h-screen sm:min-h-[820px] sm:my-4 sm:rounded-[38px] sm:border sm:border-slate-200 sm:shadow-2xl bg-slate-50 flex flex-col relative overflow-hidden">

        {/* TOP HEADER: KALENDER */}
        {activeTab === 'calendar' && (
          <header className="bg-white px-4 pt-4 pb-3 border-b border-slate-200/80 shrink-0 z-10 shadow-2xs">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentWeekStart(prev => addDays(prev, -7))}
                  aria-label="Vorige week"
                  className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 active:scale-95 flex items-center justify-center text-slate-700 transition"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" /></svg>
                </button>
                <div>
                  <h1 className="text-base font-bold text-slate-900 leading-tight">Week {weekNum}</h1>
                  <p className="text-[11px] font-medium text-slate-500">{startStr} – {endStr}</p>
                </div>
                <button
                  onClick={() => setCurrentWeekStart(prev => addDays(prev, 7))}
                  aria-label="Volgende week"
                  className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 active:scale-95 flex items-center justify-center text-slate-700 transition"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" /></svg>
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setShowPwaGuide(true)}
                  title="Installeer op gsm"
                  className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 hover:bg-indigo-100 flex items-center justify-center transition"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>
                </button>
                <div className="bg-slate-900 text-white px-2.5 py-1.5 rounded-xl flex items-center gap-1.5 shadow-2xs">
                  <svg className="w-3.5 h-3.5 text-emerald-400" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                  <span className="text-[11px] font-semibold tracking-tight">{formatMinutes(totalWeekMins)}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-1.5 border-t border-slate-100 text-[11px] font-medium text-slate-600">
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#F97316]"></span> Lopen</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#3B82F6]"></span> Fietsen</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#06B6D4]"></span> Zwemmen</span>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="flex items-center gap-1 text-[10px] text-slate-400">
                  <span className="w-2 h-2 rounded-xs bg-blue-200 border border-blue-300"></span>Gepland
                  <span className="w-2 h-2 rounded-xs bg-blue-700 ml-1"></span>Klaar
                </span>
                <button
                  onClick={() => setCurrentWeekStart(getMondayOfWeek(new Date(TODAY_STR + 'T12:00:00')))}
                  className="text-[11px] font-semibold text-blue-600 hover:underline"
                >
                  Vandaag
                </button>
              </div>
            </div>
          </header>
        )}

        {/* TOP HEADER: AI CHAT */}
        {activeTab === 'chat' && (
          <header className="bg-white px-4 pt-4 pb-3 border-b border-slate-200/80 shrink-0 z-10 shadow-2xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-slate-900 to-indigo-700 text-white flex items-center justify-center shadow-2xs">
                  <svg className="w-5 h-5 text-emerald-300" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" /></svg>
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <h1 className="text-[15px] font-bold text-slate-900 leading-tight">AI Training Coach</h1>
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  </div>
                  <p className="text-[11px] font-medium text-slate-500">Live schema & clubtraining beheer</p>
                </div>
              </div>
              <span className="text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200/70 px-2 py-1 rounded-lg">
                FTP {profile.ftp}W
              </span>
            </div>
          </header>
        )}

        {/* TOP HEADER: SETTINGS */}
        {activeTab === 'settings' && (
          <header className="bg-white px-4 pt-4 pb-3 border-b border-slate-200/80 shrink-0 z-10 shadow-2xs">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-base font-bold text-slate-900 leading-tight">Profiel & Instellingen</h1>
                <p className="text-[11px] font-medium text-slate-500">Atleetprofiel, zones & app-koppelingen</p>
              </div>
              <button
                onClick={() => triggerToast('Profiel & trainingszones opgeslagen!')}
                className="text-[11px] font-bold bg-slate-900 hover:bg-slate-800 text-white px-3 py-1.5 rounded-xl shadow-2xs active:scale-95 transition"
              >
                Opslaan
              </button>
            </div>
          </header>
        )}

        {/* ==========================================
            VIEW 1: WEEK KALENDER OVERZICHT
           ========================================== */}
        {activeTab === 'calendar' && (
          <main className="flex-1 overflow-y-auto px-3.5 py-3 space-y-3.5 pb-6">
            {weekDays.map(({ dateObj, dateStr, workouts: dayWorkouts }) => {
              const isToday = dateStr === TODAY_STR;
              const isHighlighted = highlightedDateStr === dateStr;
              const dayName = NL_DAYS_FULL[dateObj.getDay()];
              const dayNum = dateObj.getDate();

              return (
                <section
                  key={dateStr}
                  className={`space-y-1.5 transition-all duration-500 ${isHighlighted ? 'ring-2 ring-indigo-500 bg-indigo-50/70 p-2 -mx-2 rounded-2xl' : ''}`}
                >
                  <div className="flex items-center justify-between px-1">
                    <div className="flex items-center gap-2">
                      <span className={`w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center ${isToday ? 'bg-slate-900 text-white shadow-2xs' : 'bg-slate-200/70 text-slate-700'}`}>
                        {dayNum}
                      </span>
                      <h2 className={`text-xs font-bold uppercase tracking-wider ${isToday ? 'text-slate-900' : 'text-slate-500'}`}>
                        {dayName}
                      </h2>
                      {isToday && (
                        <span className="text-[10px] font-bold bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full">Vandaag</span>
                      )}
                    </div>
                  </div>

                  {dayWorkouts.length === 0 ? (
                    <div className="border border-dashed border-slate-200 rounded-2xl px-3.5 py-2.5 flex items-center justify-between text-slate-400 bg-white/60">
                      <span className="text-xs font-medium">Rustdag & Herstel</span>
                      <span className="text-[11px] bg-slate-100 text-slate-400 px-2 py-0.5 rounded-full">Geen sessie</span>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {dayWorkouts.map(w => {
                        const sport = SPORTS[w.sport] || SPORTS.run;
                        const isDone = Boolean(w.completed);
                        const accentColor = isDone ? sport.completedColor : sport.plannedColor;
                        const cardStyle = isDone ? sport.completedCardBg : sport.plannedCardBg;
                        const badgeStyle = isDone ? sport.bgCompletedBadge : `${sport.bgLight} ${sport.textClass}`;
                        const totalBlockMins = w.visualBlocks?.reduce((acc, b) => acc + b.mins, 0) || 1;

                        return (
                          <article
                            key={w.id}
                            onClick={() => setSelectedWorkoutId(w.id)}
                            className={`cursor-pointer ${cardStyle} rounded-2xl p-3.5 border shadow-2xs active:scale-[0.985] transition-all relative overflow-hidden`}
                          >
                            <div className="absolute left-0 top-0 bottom-0 w-1.5 transition-colors" style={{ backgroundColor: accentColor }} />

                            <div className="pl-1.5">
                              <div className="flex items-center justify-between gap-2 mb-1">
                                <div className="flex items-center gap-1.5">
                                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold ${badgeStyle}`}>
                                    <SportIcon sport={w.sport} />
                                    {sport.name}
                                  </span>
                                  {isDone ? (
                                    <span className="inline-flex items-center gap-0.5 text-[10px] font-bold bg-emerald-700 text-white px-1.5 py-0.5 rounded-md">
                                      ✓ Uitgevoerd
                                    </span>
                                  ) : (
                                    <span className="text-[10px] font-semibold bg-white/80 text-slate-500 border border-slate-200/80 px-1.5 py-0.5 rounded-md">
                                      Gepland
                                    </span>
                                  )}
                                </div>
                                <div className="text-right">
                                  <span className={`text-xs font-extrabold ${isDone ? 'text-slate-950' : 'text-slate-700'}`}>{w.durationText}</span>
                                  <span className="text-[11px] font-medium text-slate-500"> • {w.distanceText}</span>
                                </div>
                              </div>

                              <div className="flex items-center justify-between gap-2">
                                <h3 className={`text-[14px] font-bold ${isDone ? 'text-slate-950' : 'text-slate-800'} leading-snug`}>{w.title}</h3>
                                <span className={`text-[11px] font-semibold ${isDone ? 'text-slate-700' : 'text-slate-500'} shrink-0`}>{w.zoneSummary}</span>
                              </div>

                              {w.isInterval && w.visualBlocks && w.visualBlocks.length > 0 && (
                                <div className={`mt-2.5 pt-2.5 border-t ${isDone ? 'border-slate-300/60' : 'border-slate-200/60'}`}>
                                  <div className="flex items-center justify-between text-[10px] font-semibold text-slate-500 mb-1.5">
                                    <span className="text-slate-700">Interval Opbouw</span>
                                    <span className="text-[10px] font-medium text-slate-500 truncate max-w-[195px]">{w.intervalSummary}</span>
                                  </div>
                                  <div className="h-11 bg-white/85 rounded-xl px-2 pt-2 pb-1 flex items-end gap-[2px] border border-slate-200/60">
                                    {w.visualBlocks.map((block, idx) => {
                                      const z = ZONES[block.zone] || ZONES.Z2;
                                      const widthPct = (block.mins / totalBlockMins) * 100;
                                      return (
                                        <div
                                          key={idx}
                                          style={{ width: `${widthPct}%`, height: `${z.height}%`, backgroundColor: z.color, opacity: isDone ? 1 : 0.7 }}
                                          className="rounded-t-[3px] min-w-[4px]"
                                        />
                                      );
                                    })}
                                  </div>
                                </div>
                              )}
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  )}
                </section>
              );
            })}
          </main>
        )}

        {/* ==========================================
            VIEW 2: AI TRAINING COACH CHAT
           ========================================== */}
        {activeTab === 'chat' && (
          <section className="flex-1 flex flex-col overflow-hidden bg-slate-50">
            <div className="flex-1 overflow-y-auto px-3.5 py-3 space-y-3">
              {chatHistory.map(msg => (
                msg.sender === 'user' ? (
                  <div key={msg.id} className="flex flex-col items-end">
                    <div className="max-w-[82%] bg-slate-900 text-white rounded-2xl rounded-br-sm px-3.5 py-2.5 text-xs leading-relaxed shadow-2xs">
                      {msg.text}
                    </div>
                    <span className="text-[9px] font-medium text-slate-400 mt-1 mr-1">{msg.time}</span>
                  </div>
                ) : (
                  <div key={msg.id} className="flex items-start gap-2">
                    <div className="w-6 h-6 rounded-full bg-indigo-600 text-white flex items-center justify-center shrink-0 mt-0.5 text-[10px] font-bold shadow-2xs">
                      AI
                    </div>
                    <div className="flex-1 max-w-[85%]">
                      <div className="bg-white border border-slate-200/80 text-slate-800 rounded-2xl rounded-tl-sm px-3.5 py-2.5 text-xs leading-relaxed shadow-2xs">
                        {msg.text}
                        {msg.actionCard && (
                          <div className="mt-2.5 bg-slate-50 border border-slate-200/90 rounded-xl p-2.5 flex items-center justify-between gap-2">
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0"></span>
                                <p className="text-[11px] font-bold text-slate-900 truncate">{msg.actionCard.title}</p>
                              </div>
                              <p className="text-[10px] font-medium text-slate-500 truncate mt-0.5">{msg.actionCard.subtitle}</p>
                            </div>
                            <button
                              onClick={() => jumpToDateInCalendar(msg.actionCard.targetDate)}
                              className="shrink-0 bg-slate-900 hover:bg-slate-800 text-white text-[10px] font-bold px-2.5 py-1.5 rounded-lg transition active:scale-95"
                            >
                              Bekijk &rarr;
                            </button>
                          </div>
                        )}
                      </div>
                      <span className="text-[9px] font-medium text-slate-400 mt-1 ml-1 block">{msg.time}</span>
                    </div>
                  </div>
                )
              ))}

              {isAiThinking && (
                <div className="flex items-center gap-2 text-xs text-slate-400 pl-8">
                  <span className="bg-white border border-slate-200 px-3 py-2 rounded-2xl text-[11px] font-medium animate-pulse">
                    AI Coach past je kalender aan...
                  </span>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Snelle Acties */}
            <div className="px-3 pt-2 pb-1.5 bg-slate-50 border-t border-slate-200/60 shrink-0">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                <button
                  onClick={() => handleSendMessage('Verplaats mijn lange duurloop van zondag naar maandag 14 dec')}
                  className="shrink-0 text-[11px] font-semibold bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 px-2.5 py-1.5 rounded-full shadow-2xs transition"
                >
                  📅 Verplaats long run
                </button>
                <button
                  onClick={() => handleSendMessage('Plan een extra herstelloop van 35 min op maandag 7 dec')}
                  className="shrink-0 text-[11px] font-semibold bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 px-2.5 py-1.5 rounded-full shadow-2xs transition"
                >
                  🏃 Extra herstelloop
                </button>
                <button
                  onClick={() => handleSendMessage('Maak de fietsrit van zaterdag 12 dec wat korter (90 min herstelrit)')}
                  className="shrink-0 text-[11px] font-semibold bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 px-2.5 py-1.5 rounded-full shadow-2xs transition"
                >
                  🔋 Kort zaterdagrit in
                </button>
              </div>
            </div>

            <form
              onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }}
              className="px-3 pb-3 pt-1 bg-slate-50 shrink-0 flex items-center gap-2"
            >
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Vraag aanpassing of nieuwe training..."
                className="flex-1 bg-white border border-slate-200 focus:border-slate-900 focus:outline-none rounded-2xl px-3.5 py-2.5 text-xs text-slate-800 placeholder-slate-400 shadow-2xs"
              />
              <button
                type="submit"
                disabled={isAiThinking}
                className="w-9 h-9 rounded-2xl bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white flex items-center justify-center shrink-0 shadow-2xs active:scale-95 transition"
              >
                <svg className="w-4 h-4 translate-x-[1px]" fill="none" stroke="currentColor" strokeWidth="2.4" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" /></svg>
              </button>
            </form>
          </section>
        )}

        {/* ==========================================
            VIEW 3: SETTINGS & ZONES
           ========================================== */}
        {activeTab === 'settings' && (
          <section className="flex-1 overflow-y-auto px-3.5 py-3 space-y-4 bg-slate-50 pb-6">
            {/* Atleetprofiel */}
            <div className="bg-white border border-slate-200/80 rounded-2xl p-3.5 shadow-2xs space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-slate-800 to-slate-950 text-white font-extrabold text-sm flex items-center justify-center shadow-2xs">
                  TP
                </div>
                <div className="flex-1 min-w-0">
                  <input
                    type="text"
                    value={profile.name}
                    onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                    className="w-full text-sm font-bold text-slate-900 bg-transparent focus:outline-none"
                  />
                  <input
                    type="text"
                    value={profile.goal}
                    onChange={(e) => setProfile({ ...profile, goal: e.target.value })}
                    className="w-full text-[11px] font-medium text-slate-500 bg-transparent focus:outline-none mt-0.5"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-1 border-t border-slate-100">
                <label className="bg-slate-50 p-2 rounded-xl border border-slate-200/70">
                  <span className="block text-[9px] font-bold uppercase text-slate-400">Gewicht (kg)</span>
                  <input
                    type="number"
                    step="0.1"
                    value={profile.weight}
                    onChange={(e) => setProfile({ ...profile, weight: e.target.value })}
                    className="w-full bg-transparent text-xs font-extrabold text-slate-900 mt-0.5 focus:outline-none"
                  />
                </label>
                <label className="bg-slate-50 p-2 rounded-xl border border-slate-200/70">
                  <span className="block text-[9px] font-bold uppercase text-slate-400">Max HR</span>
                  <input
                    type="number"
                    value={profile.maxHr}
                    onChange={(e) => setProfile({ ...profile, maxHr: e.target.value })}
                    className="w-full bg-transparent text-xs font-extrabold text-slate-900 mt-0.5 focus:outline-none"
                  />
                </label>
                <label className="bg-slate-50 p-2 rounded-xl border border-slate-200/70">
                  <span className="block text-[9px] font-bold uppercase text-slate-400">Rust HR</span>
                  <input
                    type="number"
                    value={profile.restHr}
                    onChange={(e) => setProfile({ ...profile, restHr: e.target.value })}
                    className="w-full bg-transparent text-xs font-extrabold text-slate-900 mt-0.5 focus:outline-none"
                  />
                </label>
              </div>
            </div>

            {/* Drempelwaarden & Zones */}
            <div className="space-y-2">
              <div className="flex items-center justify-between px-1">
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">Drempelwaarden & Zones</h2>
                <button onClick={recalculateZones} className="text-[10px] font-bold text-indigo-600 hover:underline">
                  ↻ Herbereken zones
                </button>
              </div>

              <div className="bg-white border border-slate-200/80 rounded-2xl p-3.5 shadow-2xs space-y-2.5">
                <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
                  <div>
                    <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-blue-500"></span> Fietsen FTP (Watt)
                    </span>
                    <span className="text-[10px] text-slate-400">{(profile.ftp / (profile.weight || 70)).toFixed(2)} W/kg</span>
                  </div>
                  <div className="flex items-center gap-1 bg-blue-50 border border-blue-200 px-2.5 py-1 rounded-xl">
                    <input
                      type="number"
                      value={profile.ftp}
                      onChange={(e) => setProfile({ ...profile, ftp: e.target.value })}
                      className="w-12 text-right bg-transparent text-xs font-extrabold text-blue-900 focus:outline-none"
                    />
                    <span className="text-[10px] font-bold text-blue-600">W</span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
                  <div>
                    <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-orange-500"></span> Lopen Drempeltempo
                    </span>
                    <span className="text-[10px] text-slate-400">Anaerobe drempel (Z4)</span>
                  </div>
                  <div className="flex items-center gap-1 bg-orange-50 border border-orange-200 px-2.5 py-1 rounded-xl">
                    <input
                      type="text"
                      value={profile.runThresholdPace}
                      onChange={(e) => setProfile({ ...profile, runThresholdPace: e.target.value })}
                      className="w-11 text-right bg-transparent text-xs font-extrabold text-orange-900 focus:outline-none"
                    />
                    <span className="text-[10px] font-bold text-orange-600">/km</span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
                  <div>
                    <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-cyan-500"></span> Zwemmen CSS
                    </span>
                    <span className="text-[10px] text-slate-400">Critical Swim Speed</span>
                  </div>
                  <div className="flex items-center gap-1 bg-cyan-50 border border-cyan-200 px-2.5 py-1 rounded-xl">
                    <input
                      type="text"
                      value={profile.swimCssPace}
                      onChange={(e) => setProfile({ ...profile, swimCssPace: e.target.value })}
                      className="w-11 text-right bg-transparent text-xs font-extrabold text-cyan-900 focus:outline-none"
                    />
                    <span className="text-[10px] font-bold text-cyan-600">/100m</span>
                  </div>
                </div>

                {/* Zone Editor */}
                <div className="pt-1">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Detailzones</span>
                    <div className="bg-slate-100 p-0.5 rounded-lg flex text-[10px] font-bold">
                      <button
                        onClick={() => setActiveZoneSport('bike')}
                        className={`px-2 py-1 rounded-md transition ${activeZoneSport === 'bike' ? 'bg-white text-blue-600 shadow-2xs' : 'text-slate-500'}`}
                      >
                        Fietsen
                      </button>
                      <button
                        onClick={() => setActiveZoneSport('run')}
                        className={`px-2 py-1 rounded-md transition ${activeZoneSport === 'run' ? 'bg-white text-orange-600 shadow-2xs' : 'text-slate-500'}`}
                      >
                        Lopen
                      </button>
                      <button
                        onClick={() => { setActiveZoneSport('swim'); setActiveZoneMetric('primary'); }}
                        className={`px-2 py-1 rounded-md transition ${activeZoneSport === 'swim' ? 'bg-white text-cyan-600 shadow-2xs' : 'text-slate-500'}`}
                      >
                        Zwemmen
                      </button>
                    </div>
                  </div>

                  {(activeZoneSport === 'bike' || activeZoneSport === 'run') && (
                    <div className="flex items-center justify-between bg-slate-100/80 p-1 rounded-xl mb-2">
                      <button
                        onClick={() => setActiveZoneMetric('primary')}
                        className={`flex-1 py-1 rounded-lg text-[10px] font-bold transition ${activeZoneMetric === 'primary' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500'}`}
                      >
                        {activeZoneSport === 'bike' ? 'Vermogen (W)' : 'Tempo'}
                      </button>
                      <button
                        onClick={() => setActiveZoneMetric('hr')}
                        className={`flex-1 py-1 rounded-lg text-[10px] font-bold transition flex items-center justify-center gap-1 ${activeZoneMetric === 'hr' ? 'bg-white text-rose-600 shadow-2xs' : 'text-slate-500'}`}
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span> Hartslag (bpm)
                      </button>
                    </div>
                  )}

                  <div className="bg-slate-50/70 border border-slate-200/70 rounded-xl px-2.5 py-1">
                    {((activeZoneSport === 'bike' && activeZoneMetric === 'hr')
                      ? profile.zones.bikeHr
                      : profile.zones[activeZoneSport]
                    ).map((z, idx) => {
                      const val = (activeZoneSport === 'run' && activeZoneMetric === 'hr') ? z.hrRange : z.range;
                      return (
                        <div key={z.code} className={`flex items-center justify-between gap-2 py-1.5 ${idx !== 0 ? 'border-t border-slate-100' : ''}`}>
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="w-6 h-5 rounded-md text-[10px] font-extrabold text-white flex items-center justify-center shrink-0" style={{ backgroundColor: z.color }}>
                              {z.code}
                            </span>
                            <span className="text-[11px] font-semibold text-slate-700 truncate">{z.name}</span>
                          </div>
                          <span className="text-[11px] font-bold text-slate-900">{val}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Gekoppelde Apps (Enkel Garmin & Strava) */}
            <div className="space-y-2">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 px-1">Gekoppelde Apps</h2>
              <div className="space-y-2">
                {connectedApps.map(app => (
                  <div key={app.id} className="bg-white border border-slate-200/80 rounded-2xl p-3 flex items-center justify-between gap-3 shadow-2xs">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className={`w-9 h-9 rounded-xl ${app.accent} text-white font-extrabold text-xs flex items-center justify-center shrink-0`}>
                        {app.badge}
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-xs font-bold text-slate-900">{app.name}</h3>
                        <p className="text-[10px] text-slate-500 truncate">{app.desc}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        setConnectedApps(prev => prev.map(a => a.id === app.id ? { ...a, connected: !a.connected } : a));
                        triggerToast(`${app.name} status bijgewerkt`);
                      }}
                      className={`shrink-0 text-[11px] font-bold px-2.5 py-1.5 rounded-xl transition ${app.connected ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-slate-900 text-white'}`}
                    >
                      {app.connected ? 'Verbonden' : 'Koppel'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ==========================================
            ONDERSTE NAVIGATIEBALK (3 TABS)
           ========================================== */}
        <nav className="bg-white/95 backdrop-blur-md border-t border-slate-200 px-4 py-2 grid grid-cols-3 gap-2 shrink-0 z-10">
          <button
            onClick={() => setActiveTab('calendar')}
            className={`flex flex-col items-center justify-center gap-1 py-1 rounded-xl transition ${activeTab === 'calendar' ? 'text-slate-900' : 'text-slate-400 hover:text-slate-700'}`}
          >
            <div className={`px-3.5 py-1 rounded-full transition-colors ${activeTab === 'calendar' ? 'bg-slate-900/10' : 'bg-transparent'}`}>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
            </div>
            <span className={`text-[11px] ${activeTab === 'calendar' ? 'font-bold' : 'font-semibold'}`}>Kalender</span>
          </button>

          <button
            onClick={() => setActiveTab('chat')}
            className={`flex flex-col items-center justify-center gap-1 py-1 rounded-xl transition ${activeTab === 'chat' ? 'text-slate-900' : 'text-slate-400 hover:text-slate-700'}`}
          >
            <div className={`px-3.5 py-1 rounded-full transition-colors ${activeTab === 'chat' ? 'bg-indigo-600/10' : 'bg-transparent'}`}>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" /></svg>
            </div>
            <span className={`text-[11px] ${activeTab === 'chat' ? 'font-bold' : 'font-semibold'}`}>AI Chat</span>
          </button>

          <button
            onClick={() => setActiveTab('settings')}
            className={`flex flex-col items-center justify-center gap-1 py-1 rounded-xl transition ${activeTab === 'settings' ? 'text-slate-900' : 'text-slate-400 hover:text-slate-700'}`}
          >
            <div className={`px-3.5 py-1 rounded-full transition-colors ${activeTab === 'settings' ? 'bg-slate-900/10' : 'bg-transparent'}`}>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><circle cx="12" cy="12" r="3" /></svg>
            </div>
            <span className={`text-[11px] ${activeTab === 'settings' ? 'font-bold' : 'font-semibold'}`}>Settings</span>
          </button>
        </nav>

        {/* TOAST BERICHT */}
        {toastMsg && (
          <div className="absolute bottom-20 left-1/2 -translate-x-1/2 bg-slate-900/95 text-white text-xs font-medium px-3.5 py-2 rounded-full shadow-lg z-40 whitespace-nowrap">
            {toastMsg}
          </div>
        )}

        {/* WORKOUT DETAIL BOTTOM SHEET */}
        {selectedWorkout && (
          <div className="absolute inset-0 z-50 flex flex-col justify-end">
            <div onClick={() => setSelectedWorkoutId(null)} className="absolute inset-0 bg-slate-950/45 backdrop-blur-[1px]" />
            <div className="relative bg-white rounded-t-3xl max-h-[84%] flex flex-col shadow-2xl">
              <div className="pt-3 pb-1 flex justify-center shrink-0">
                <div className="w-10 h-1.5 bg-slate-200 rounded-full" />
              </div>
              <div className="overflow-y-auto px-5 pb-8 pt-2">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold ${selectedWorkout.completed ? SPORTS[selectedWorkout.sport].bgCompletedBadge : `${SPORTS[selectedWorkout.sport].bgLight} ${SPORTS[selectedWorkout.sport].textClass}`}`}>
                      <SportIcon sport={selectedWorkout.sport} />
                      {SPORTS[selectedWorkout.sport].name}
                    </span>
                    <span className={`text-[11px] font-bold px-2 py-0.5 rounded-md ${selectedWorkout.completed ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-500'}`}>
                      {selectedWorkout.completed ? '✓ Uitgevoerd' : 'Gepland'}
                    </span>
                  </div>
                  <button onClick={() => setSelectedWorkoutId(null)} className="w-7 h-7 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center hover:bg-slate-200">
                    &times;
                  </button>
                </div>

                <h2 className="text-lg font-extrabold text-slate-900 leading-tight">{selectedWorkout.title}</h2>
                <p className="text-xs font-medium text-slate-500 mt-0.5">{selectedWorkout.date}</p>

                <div className="grid grid-cols-3 gap-2 my-3.5">
                  <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200/60 text-center">
                    <span className="block text-[10px] font-semibold text-slate-400 uppercase">Duur</span>
                    <span className="text-sm font-extrabold text-slate-900">{selectedWorkout.durationText}</span>
                  </div>
                  <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200/60 text-center">
                    <span className="block text-[10px] font-semibold text-slate-400 uppercase">Afstand</span>
                    <span className="text-sm font-extrabold text-slate-900">{selectedWorkout.distanceText}</span>
                  </div>
                  <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200/60 text-center">
                    <span className="block text-[10px] font-semibold text-slate-400 uppercase">Focus</span>
                    <span className="text-xs font-extrabold text-slate-900 truncate block mt-0.5">{selectedWorkout.zoneSummary.split('•')[0]}</span>
                  </div>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed mb-3">{selectedWorkout.description}</p>

                <div className="space-y-2">
                  {selectedWorkout.steps?.map((step, idx) => {
                    const z = ZONES[step.zone] || ZONES.Z2;
                    return (
                      <div key={idx} className="flex items-start gap-3 p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                        <div className="w-6 h-6 rounded-full text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5" style={{ backgroundColor: z.color }}>
                          {idx + 1}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-slate-900">{step.phase}</span>
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-white border border-slate-200 text-slate-600">{z.label}</span>
                          </div>
                          <p className="text-xs text-slate-600 mt-0.5">{step.detail}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-5 grid grid-cols-2 gap-2">
                  <button
                    onClick={() => {
                      setWorkouts(prev => prev.map(item => item.id === selectedWorkout.id ? { ...item, completed: !item.completed } : item));
                      triggerToast(!selectedWorkout.completed ? 'Gemarkeerd als uitgevoerd!' : 'Teruggezet op gepland.');
                      setSelectedWorkoutId(null);
                    }}
                    className={`py-3 px-3 rounded-xl text-xs font-bold transition ${selectedWorkout.completed ? 'bg-slate-100 text-slate-700' : 'bg-emerald-600 text-white'}`}
                  >
                    {selectedWorkout.completed ? 'Zet op Gepland' : '✓ Markeer Uitgevoerd'}
                  </button>
                  <button
                    onClick={() => {
                      setSelectedWorkoutId(null);
                      triggerToast(`"${selectedWorkout.title}" naar Garmin gestuurd!`);
                    }}
                    className="py-3 px-3 rounded-xl bg-slate-900 text-white text-xs font-bold shadow-2xs"
                  >
                    Naar Horloge
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* PWA INSTALLATIE MODAL VOOR GSM */}
        {showPwaGuide && (
          <div className="absolute inset-0 z-50 flex items-center justify-center p-4">
            <div onClick={() => setShowPwaGuide(false)} className="absolute inset-0 bg-slate-950/50 backdrop-blur-[1px]" />
            <div className="relative bg-white rounded-3xl p-5 max-w-sm w-full shadow-2xl space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold text-slate-900">Zet TriPlan op je gsm</h3>
                <button onClick={() => setShowPwaGuide(false)} className="w-7 h-7 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center">&times;</button>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Deze webapp is klaargemaakt als <strong>Progressive Web App (PWA)</strong>. Zodra je hem opent op je gsm:
              </p>
              <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200/70 space-y-2 text-xs text-slate-700">
                <p><strong>iPhone (Safari):</strong> Tik onderaan op het <em>Deel-icoon</em> (vierkant met pijltje omhoog) en kies <strong>"Zet op beginscherm"</strong>.</p>
                <p><strong>Android (Chrome):</strong> Tik rechtsboven op de <em>3 puntjes</em> en kies <strong>"App installeren"</strong> of <strong>"Toevoegen aan startscherm"</strong>.</p>
              </div>
              <button onClick={() => setShowPwaGuide(false)} className="w-full py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold">
                Begrepen!
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}