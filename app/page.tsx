"use client"; // Required since this is a heavy client-facing interactive visual narrative with Audio API, storage and hooks

import * as React from "react";
import { 
  motion, 
  AnimatePresence, 
  useScroll, 
  useTransform, 
  useMotionValue, 
  useSpring 
} from "motion/react";
import { 
  Volume2, 
  VolumeX, 
  Sparkles, 
  Calendar, 
  MapPin, 
  Heart, 
  Send, 
  Compass, 
  ChevronDown, 
  Bookmark, 
  User, 
  Users, 
  BookOpen, 
  Music,
  Maximize2
} from "lucide-react";

import { getCinematicSynth } from "@/lib/synth";
import { useIsMobile } from "@/hooks/use-mobile";

// Static reference to generated luxury assets
import tobaSunrise from "@/src/assets/images/toba_sunrise_cinematic_1779769232695.png";
import altarFantasy from "@/src/assets/images/altar_fantasy_toba_1779769255203.png";
import gorgaUlosTexture from "@/src/assets/images/gorga_ulos_texture_1779769277337.png";
import coupleSunset from "@/src/assets/images/couple_sunset_shadow_1779769297082.png";

// Interface for Wishes/Messages
interface Wish {
  id: string;
  name: string;
  relation: string;
  message: string;
  date: string;
  isAiGenerated?: boolean;
}

export default function WeddingInvitation() {
  const isMobile = useIsMobile();
  
  // States
  const [isOpened, setIsOpened] = React.useState<boolean>(false);
  const [isPlayingAudio, setIsPlayingAudio] = React.useState<boolean>(false);
  const [volume, setVolume] = React.useState<number>(1.0);
  const [currentChapter, setCurrentChapter] = React.useState<number>(0);

  // Dust particles coordinates initialized on client mount to avoid hydration mismatch
  const [dustParticles, setDustParticles] = React.useState<{
    id: number;
    width: number;
    height: number;
    left: number;
    top: number;
    yOffset: number;
    xOffset: number;
    duration: number;
    delay: number;
  }[]>([]);

  React.useEffect(() => {
    const timer = setTimeout(() => {
      setDustParticles(
        Array.from({ length: 32 }, (_, i) => ({
          id: i,
          width: Math.random() * 4 + 2,
          height: Math.random() * 4 + 2,
          left: Math.random() * 100,
          top: Math.random() * 100,
          yOffset: -120 - Math.random() * 80,
          xOffset: (Math.random() - 0.5) * 80,
          duration: 15 + Math.random() * 15,
          delay: Math.random() * 8,
        }))
      );
    }, 0);
    return () => clearTimeout(timer);
  }, []);
  
  // RSVP Form States
  const [rsvpName, setRsvpName] = React.useState<string>("");
  const [rsvpRelation, setRsvpRelation] = React.useState<string>("Teman Samuel");
  const [rsvpAttendance, setRsvpAttendance] = React.useState<string>("attending");
  const [rsvpGuests, setRsvpGuests] = React.useState<number>(1);
  const [rsvpMessage, setRsvpMessage] = React.useState<string>("");
  const [isSubmittingRsvp, setIsSubmittingRsvp] = React.useState<boolean>(false);
  const [rsvpSubmitted, setRsvpSubmitted] = React.useState<boolean>(false);
  
  // AI Generator States
  const [aiTone, setAiTone] = React.useState<string>("Warm & Deeply Spiritual");
  const [isGeneratingAi, setIsGeneratingAi] = React.useState<boolean>(false);
  const [generatedDraft, setGeneratedDraft] = React.useState<string>("");
  const [showAiModal, setShowAiModal] = React.useState<boolean>(false);
  
  // Wishes list with mock traditional ones
  const [wishes, setWishes] = React.useState<Wish[]>([
    {
      id: "wish-1",
      name: "Pnt. J. Tambunan & Keluarga",
      relation: "Keluarga Pengantin Pria",
      message: "Horas! Kiranya Tuhan Yesus memberkati pernikahan dongan sahuta Samuel dan Agnes. Menjadi keluarga yang hamu gabe, hamu mamora (Penuh berkah keturunan dan kebaikan). Selamat menempuh hidup baru di jalan Tuhan Yesus Kristus!",
      date: "2026-05-25",
    },
    {
      id: "wish-2",
      name: "Pdt. S. Hutapea, S.Th.",
      relation: "Klasis HKBP Balige",
      message: "Tuhan yang menyatukan dalam ikatan Kudus, kiranya yang memberkati langkah baru ini dari HKBP Balige hingga ke ujung dunia. 'Sada ma hamu gabe songon togu ni rante, mardomu mardongan na uli.' Selamat berbahagia Samuel & Agnes!",
      date: "2026-05-24",
    },
    {
      id: "wish-3",
      name: "Dr. Hotman Simanjuntak",
      relation: "Keluarga Pengantin Wanita",
      message: "Selamat atas Pemberkatan Pernikahan di HKBP Balige yang bersejarah! Semoga cinta kalian sedalam Danau Toba yang tenang dan agung, dan selalu didasari atas iman Kristen yang teguh. Salam hangat!",
      date: "2026-05-24",
    },
    {
      id: "wish-4",
      name: "Clara & Sahabat Kuliah",
      relation: "Teman Agnes",
      message: "Happy wedding Samuel and Agnes! Looking forward to celebrating this beautiful sacred union in Balige. So excited to see the beautiful landscape of Lake Toba during your magical day. Horas jala Gabe!",
      date: "2026-05-23",
    }
  ]);

  // Load local wishes on mount
  React.useEffect(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("samuel_agnes_wishes");
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed) && parsed.length > 0) {
            // Defers to next tick to avoid cascading synchronous render linter warnings
            setTimeout(() => {
              setWishes((prev) => [...parsed, ...prev.filter(p => !parsed.some(s => s.id === p.id))]);
            }, 0);
          }
        } catch (e) {
          console.error("Failed to parse stored wishes", e);
        }
      }
    }
  }, []);

  // Sync scroll lock
  React.useEffect(() => {
    if (!isOpened) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpened]);

  // Framer Motion Track Scroll for Parallax elements
  const { scrollYProgress } = useScroll();
  const lakeY = useTransform(scrollYProgress, [0, 0.3], [0, -120]);
  const textScale = useTransform(scrollYProgress, [0, 0.25], [1, 0.85]);
  const textOpacity = useTransform(scrollYProgress, [0, 0.22], [1, 0]);

  // Mouse move effect for cinematic camera illusion (Desktop only)
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const springX = useSpring(mouseX, { stiffness: 60, damping: 25 });
  const springY = useSpring(mouseY, { stiffness: 60, damping: 25 });

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isMobile) return;
    const { clientX, clientY } = e;
    const { innerWidth, innerHeight } = window;
    // Calculate off-center ratio
    const xRatio = (clientX - innerWidth / 2) / (innerWidth / 2);
    const yRatio = (clientY - innerHeight / 2) / (innerHeight / 2);
    mouseX.set(xRatio * 20); // Tilt range 20px
    mouseY.set(yRatio * 15);
  };

  // Music handlers
  const handleOpenInvitation = () => {
    setIsOpened(true);
    setIsPlayingAudio(true);
    const synth = getCinematicSynth();
    synth.start();
    synth.setVolume(volume);
  };

  const toggleAudio = () => {
    const synth = getCinematicSynth();
    if (isPlayingAudio) {
      synth.stop();
      setIsPlayingAudio(false);
    } else {
      synth.start();
      synth.setVolume(volume);
      setIsPlayingAudio(true);
    }
  };

  const handleVolumeChange = (newVol: number) => {
    setVolume(newVol);
    const synth = getCinematicSynth();
    synth.setVolume(newVol);
  };

  // RSVP Form handler
  const handleRsvpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rsvpName.trim() || !rsvpMessage.trim()) return;

    setIsSubmittingRsvp(true);

    setTimeout(() => {
      const newWish: Wish = {
        id: `wish-local-${Date.now()}`,
        name: rsvpName.trim(),
        relation: getRelationLabel(rsvpRelation),
        message: rsvpMessage.trim(),
        date: new Date().toISOString().split("T")[0],
      };

      const updatedWishes = [newWish, ...wishes];
      setWishes(updatedWishes);

      // Save locally
      const localOnly = updatedWishes.filter(w => w.id.startsWith("wish-local-"));
      localStorage.setItem("samuel_agnes_wishes", JSON.stringify(localOnly));

      setIsSubmittingRsvp(false);
      setRsvpSubmitted(true);
      
      // Clear inputs
      setRsvpName("");
      setRsvpMessage("");
    }, 1200);
  };

  const getRelationLabel = (key: string) => {
    switch (key) {
      case "GroomFriend": return "Teman Samuel";
      case "BrideFriend": return "Teman Agnes";
      case "GroomFamily": return "Keluarga Tambunan";
      case "BrideFamily": return "Keluarga Simanjuntak";
      case "Church": return "Rekan HKBP";
      default: return "Tamu Kehormatan";
    }
  };

  // AI draft generator triggers Gemini server API
  const handleGenerateAiBlessing = async () => {
    if (!rsvpName.trim()) {
      alert("Harap masukkan Nama Anda terlebih dahulu untuk menyesuaikan pesan.");
      return;
    }

    setIsGeneratingAi(true);
    setGeneratedDraft("");

    try {
      const response = await fetch("/api/blessing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          relation: getRelationLabel(rsvpRelation),
          guestName: rsvpName.trim(),
          tone: aiTone
        }),
      });

      const data = await response.json();
      if (data.text) {
        setGeneratedDraft(data.text);
      } else if (data.error) {
        setGeneratedDraft(`Maaf, gagal berkolaborasi dengan AI: ${data.error}`);
      }
    } catch (err) {
      console.warn(err);
      setGeneratedDraft("Maaf, terjadi gangguan jaringan saat menghubungi AI.");
    } finally {
      setIsGeneratingAi(false);
    }
  };

  const applyAiDraftToForm = () => {
    setRsvpMessage(generatedDraft);
    setShowAiModal(false);
  };

  // Calendar Helper ICS Generation
  const handleDownloadCalendar = () => {
    const icsContent = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//The Wedding of Samuel & Agnes//ID",
      "CALSCALE:GREGORIAN",
      "BEGIN:VEVENT",
      "UID:samuelagneswedding2026@hkbpbalige",
      "DTSTAMP:20261017T020000Z",
      "DTSTART:20261017T020000Z", // 2026-10-17 09:00 AM WIB (UTC+7)
      "DTEND:20261017T080000Z",   // 2026-10-17 03:00 PM WIB (UTC+7)
      "SUMMARY:The Holy Covenant & Pesta Adat of Samuel & Agnes",
      "DESCRIPTION:Pemberkatan di HKBP Balige pukul 09:00 WIB dilanjutkan dengan Pesta Adat di Sopo Godang Toba Dream. Selamat datang dongan sahuta!",
      "LOCATION:HKBP Balige, Jl. Sisingamangaraja, Balige, Sumatera Utara, Indonesia",
      "TRANSP:OPAQUE",
      "SEQUENCE:0",
      "STATUS:CONFIRMED",
      "END:VEVENT",
      "END:VCALENDAR"
    ].join("\r\n");

    const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "Pernikahan_Samuel_Agnes.ics");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Traditional Love Story Chapters
  const storyChapters = [
    {
      title: "The Convergence",
      subtitle: "Pertemuan Pertama",
      year: "2023",
      text: "Di tepi Danau Toba yang hening ditiup angin pagi, takdir menuntun langkah kami dalam karsa pelayanan pemuda gereja Balige. Pertemuan sederhana tanpa prasangka, namun menabur benih ketenangan di lubuk sanubari.",
      location: "Harbor of Balige"
    },
    {
      title: "Reflections of Faith",
      subtitle: "Tumbuh Dalam Doa",
      year: "2024",
      text: "Kami menemukan bahwa cinta bukan sekadar tatapan mata, melainkan doa bersama yang diucapkan di altar hening. Di balik ketegaran adat Tambunan dan kelembutan marga Simanjuntak, kami bersepakat menaruh sauh masa depan kami pada Kristus.",
      location: "Sopo Toba Sanctuary"
    },
    {
      title: "The Sacred Promise",
      subtitle: "Janji Di Cakrawala",
      year: "2025",
      text: "Di bawah semburat mega emas matahari terbit Danau Toba yang diselimuti kabut tipis mistis, Samuel meminang Agnes untuk beraliansi mengarungi samudera kehidupan yang Kudus. Kami mengamini panggilan altar gereja HKBP Balige.",
      location: "Misty Sunrise Outlook"
    }
  ];

  return (
    <div 
      id="wedding-narrative-container" 
      className="relative min-h-screen text-stone-100 overflow-x-hidden selection:bg-amber-500/35 selection:text-amber-200"
      onMouseMove={handleMouseMove}
    >
      {/* Noise overlay and ambient dark background */}
      <div className="fixed inset-0 pointer-events-none noise-overlay z-10" />
      
      {/* Atmospheric Background Layers (Lake Toba Sunrise & Light Rays) - Immersive UI Theme */}
      <div className="fixed inset-0 pointer-events-none z-0 bg-[#050505]">
        {/* Lake Toba Sunrise Gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a0502] via-[#1a0f0a] to-[#2d1b0d] opacity-90" />
        
        {/* Cinematic Light Rays */}
        <div className="absolute top-[-20%] left-[-10%] w-[120%] h-[150%] bg-[radial-gradient(circle_at_50%_0%,rgba(255,190,120,0.15)_0%,transparent_50%)] rotate-12" />
        <div className="absolute top-[-10%] right-[10%] w-[1px] h-[800px] bg-gradient-to-b from-white/20 to-transparent rotate-[25deg] blur-sm" />
        <div className="absolute top-[-10%] right-[25%] w-[1px] h-[800px] bg-gradient-to-b from-white/10 to-transparent rotate-[25deg] blur-md" />

        {/* Misty Fog Layer */}
        <div className="absolute bottom-0 w-full h-1/2 bg-gradient-to-t from-black/80 via-black/20 to-transparent backdrop-blur-[2px]" />
        
        {/* Floating Particles Overlay (Static Simulation for atmospheric richness) */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-1 h-1 bg-white rounded-full opacity-40 blur-[1px]"></div>
          <div className="absolute top-1/3 right-1/4 w-[2px] h-[2px] bg-white rounded-full opacity-25 blur-[2px]"></div>
          <div className="absolute bottom-1/3 left-1/2 w-1 h-1 bg-white rounded-full opacity-35 blur-[1px]"></div>
          <div className="absolute top-2/3 right-1/3 w-1 h-1 bg-[#D4AF37] rounded-full opacity-30 blur-[2px]"></div>
        </div>
      </div>

      {/* FIXED AUDIO CONTROLLER */}
      {isOpened && (
        <motion.div 
          id="visual-audio-pill"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1 }}
          className="fixed top-6 right-6 z-40 flex items-center gap-3 bg-neutral-900/80 backdrop-blur-xl border border-gold-500/20 px-4 py-2 rounded-full shadow-lg text-xs tracking-widest text-amber-100"
        >
          <button 
            id="toggle-audio-btn"
            onClick={toggleAudio}
            className="flex items-center gap-2 hover:text-gold-400 transition-colors focus:outline-none"
            aria-label="Toggle cinematic soundtrack"
          >
            {isPlayingAudio ? (
              <>
                <Volume2 className="w-4 h-4 text-gold-400 animate-pulse-slow" />
                <span>MUSIC ON</span>
              </>
            ) : (
              <>
                <VolumeX className="w-4 h-4 text-neutral-500" />
                <span className="text-neutral-500">MUSIC OFF</span>
              </>
            )}
          </button>
          
          {isPlayingAudio && (
            <div className="flex items-center gap-1.5 border-l border-neutral-800 pl-3">
              <span className="text-[10px] text-neutral-500 font-mono">VOL</span>
              <input 
                id="volume-slider"
                type="range" 
                min="0" 
                max="1.5" 
                step="0.1" 
                value={volume}
                onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
                className="w-16 h-1 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-gold-500" 
              />
            </div>
          )}
        </motion.div>
      )}

      {/* SECTION 1: CINEMATIC OPENING INTRO (OVERLAY) */}
      <AnimatePresence>
        {!isOpened && (
          <motion.div 
            id="cinematic-intro-stage"
            exit={{ 
              opacity: 0, 
              scale: 1.05,
              transition: { duration: 2.2, ease: [0.16, 1, 0.3, 1] } 
            }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-between py-12 px-6 bg-[#050505] overflow-hidden"
          >
            {/* Ambient Toba Sunrise background backdropped in absolute darkness */}
            <motion.div 
              id="intro-lake-bg"
              style={{ 
                x: springX, 
                y: springY,
                backgroundImage: `url(${tobaSunrise.src})`
              }} 
              className="absolute inset-0 bg-cover bg-center brightness-[0.22] scale-105 pointer-events-none transition-all duration-[30s]"
            />

            {/* Simulated Fog Drifting */}
            <div 
              id="fog-overlay-drifter" 
              className="absolute inset-0 bg-repeat-x bg-[length:200%_100%] opacity-25 mix-blend-screen pointer-events-none animate-fog-scroll"
              style={{
                backgroundImage: `url('data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 1000 300%22%3E%3Cpath d=%22M0,150 Q150,120 300,150 T600,150 T900,150 T1000,150 L1000,300 L0,300 Z%22 fill=%22%232a2215%22 opacity=%220.4%22/%3E%3Cpath d=%22M0,180 Q250,150 500,180 T1000,180 L1000,300 L0,300 Z%22 fill=%22%23473723%22 opacity=%220.3%22/%3E%3C/svg%3E')`
              }}
            />

            {/* Glowing volumetric light rays at the top */}
            <div className="absolute top-0 inset-x-0 h-[60vh] bg-gradient-to-b from-amber-500/10 via-amber-900/5 to-transparent blur-3xl opacity-60 pointer-events-none" />

            {/* Floating Dust Particles SVG using Framer Motion loop */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden h-full w-full">
              {(isMobile ? dustParticles.slice(0, 12) : dustParticles).map((item) => (
                <motion.div
                  key={item.id}
                  className="absolute rounded-full bg-amber-200/40 blur-[1px]"
                  style={{
                    width: item.width,
                    height: item.height,
                    left: `${item.left}%`,
                    top: `${item.top}%`,
                  }}
                  animate={{
                    y: [0, item.yOffset],
                    x: [0, item.xOffset],
                    opacity: [0, 0.61, 0],
                  }}
                  transition={{
                    duration: item.duration,
                    repeat: Infinity,
                    delay: item.delay,
                    ease: "easeInOut",
                  }}
                />
              ))}
            </div>

            {/* Corner Accents (Gorga Aesthetic wireframes) */}
            <div className="absolute top-8 left-8 w-12 h-12 md:w-16 md:h-16 border-l border-t border-white/20 pointer-events-none"></div>
            <div className="absolute top-8 right-8 w-12 h-12 md:w-16 md:h-16 border-r border-t border-white/20 pointer-events-none"></div>
            <div className="absolute bottom-8 left-8 w-12 h-12 md:w-16 md:h-16 border-l border-b border-white/20 pointer-events-none"></div>
            <div className="absolute bottom-8 right-8 w-12 h-12 md:w-16 md:h-16 border-r border-b border-white/20 pointer-events-none"></div>

            {/* Top Branding Nav on Cover */}
            <div className="relative z-10 w-full flex justify-between items-center px-4 max-w-6xl">
              <div className="flex flex-col">
                <span className="text-[10px] uppercase tracking-[0.4em] text-white/40 font-sans">The Sacred Union of</span>
                <div className="h-[1px] w-12 bg-white/20 mt-2"></div>
              </div>
            </div>

            {/* Core textual overlay: The Wedding couple names and invite statement */}
            <div className="relative z-10 flex flex-col items-center justify-center text-center my-auto max-w-2xl px-4">
              
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1.8, delay: 0.5 }}
                className="mb-6 flex flex-col items-center"
              >
                <div className="mb-6 opacity-65">
                  {/* Subtle Batak Gorga inspired ornament SVG */}
                  <svg width="60" height="60" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="stroke-white/40">
                    <path d="M50 0V100M0 50H100M20 20L80 80M80 20L20 80" strokeWidth="0.5"/>
                    <circle cx="50" cy="50" r="40" strokeWidth="0.5" strokeDasharray="4 4"/>
                    <rect x="25" y="25" width="50" height="50" strokeWidth="0.5" transform="rotate(45 50 50)"/>
                  </svg>
                </div>
                
                <h2 className="text-[11px] uppercase tracking-[0.7em] text-[#D4AF37] mb-3 font-sans drop-shadow-[0_0_10px_rgba(212,175,55,0.4)]">
                  A Kingdom of Love in Toba
                </h2>
                <span className="text-[10px] tracking-[0.35em] text-white/50 font-sans block uppercase">
                  PEMBERKATAN PERNIKAHAN KUDUS
                </span>
              </motion.div>

              {/* Couple elegant serif names with glowing gold accents */}
              <div className="my-6">
                <motion.h1
                  initial={{ opacity: 0, scale: 0.96, filter: "blur(6px)" }}
                  animate={{ opacity: 1, scale: 1, filter: "blur(0)" }}
                  transition={{ duration: 2.2, delay: 1 }}
                  className="font-serif text-5xl md:text-7xl lg:text-8xl font-light mb-4 flex flex-wrap items-baseline justify-center gap-x-4 md:gap-x-6"
                >
                  <span className="tracking-tight text-white">Samuel</span>
                  <span className="text-2xl md:text-3xl italic opacity-40 font-serif text-[#D4AF37]">{"&"}</span>
                  <span className="tracking-tight text-[#D4AF37] drop-shadow-[0_0_15px_rgba(212,175,55,0.25)]">Agnes</span>
                </motion.h1>

                <div className="flex items-center justify-center space-x-4 text-white/70 font-sans tracking-[0.2em] text-[11px] uppercase mt-6">
                  <span>October 17th, 2026</span>
                  <span className="w-1 h-1 bg-[#D4AF37] rounded-full"></span>
                  <span>Balige, North Sumatra</span>
                </div>
              </div>

              {/* Interactivity: Open invitation button with ripple effect */}
              <motion.div
                initial={{ opacity: 0, y: 25 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1.6, delay: 1.8 }}
                className="flex flex-col items-center gap-6 w-full mt-6"
              >
                <button
                  id="open-invitation-gate"
                  onClick={handleOpenInvitation}
                  className="group relative cursor-pointer px-12 py-5 bg-transparent border border-white/20 rounded-full overflow-hidden backdrop-blur-md hover:scale-[1.03] transition-all duration-[800ms] shadow-2xl"
                >
                  <div className="absolute inset-0 bg-white/5 group-hover:bg-white/10 transition-colors" />
                  
                  <span className="relative z-10 text-[11px] uppercase tracking-[0.4em] text-white font-sans flex items-center justify-center gap-2">
                    <Sparkles className="w-3.5 h-3.5 text-gold-500 animate-pulse-slow shrink-0" />
                    Open Sacred Invitation
                    <Sparkles className="w-3.5 h-3.5 text-gold-500 animate-pulse-slow shrink-0" />
                  </span>
                  
                  <div className="absolute bottom-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-[#D4AF37]/50 to-transparent" />
                </button>
                
                <div className="mt-2 flex flex-col items-center opacity-40">
                  <div className="w-[1px] h-14 bg-gradient-to-b from-white to-transparent" />
                  <span className="text-[9px] uppercase tracking-[0.3em] mt-3 font-sans text-stone-400">
                    Enter the Cinematic Journey
                  </span>
                </div>
              </motion.div>
            </div>

            {/* Bottom Cultural Texture */}
            <div className="absolute bottom-0 left-0 w-full h-16 opacity-10 pointer-events-none overflow-hidden">
              {/* Simulated Ulos Weaving Texture Pattern */}
              <div className="flex space-x-2 w-[200%]">
                 <div className="h-full w-full border-t border-white/30 skew-x-[45deg]"></div>
                 <div className="h-full w-full border-t border-white/30 -skew-x-[45deg]"></div>
                 <div className="h-full w-full border-t border-white/30 skew-x-[45deg]"></div>
                 <div className="h-full w-full border-t border-white/30 -skew-x-[45deg]"></div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* RENDER THE MAIN SACRED INVITATION SITE (REVEALED AND SCROLLABLE) */}
      <div 
        id="main-scrolling-narrative" 
        className={`relative z-20 min-h-screen transition-opacity duration-1000 ${isOpened ? "opacity-100" : "opacity-0 pointer-events-none"}`}
      >
        {/* Immersive Top Navigation / Branding Header */}
        <div className="relative z-30 max-w-6xl mx-auto px-6 pt-8 pb-4 flex justify-between items-center select-none">
          <div className="flex flex-col">
            <span className="text-[10px] uppercase tracking-[0.4em] text-white/40 font-sans">The Sacred Union of</span>
            <div className="h-[1px] w-12 bg-white/20 mt-2"></div>
          </div>
          <div className="flex items-center space-x-6 md:space-x-8">
            <span 
              onClick={() => document.getElementById("love-chapters-scene")?.scrollIntoView({ behavior: "smooth" })}
              className="text-[10px] uppercase tracking-[0.4em] text-stone-400 hover:text-gold-400 font-sans cursor-pointer transition-colors"
            >
              Our Story
            </span>
            <span 
              onClick={() => document.getElementById("gallery-scene")?.scrollIntoView({ behavior: "smooth" })}
              className="text-[10px] uppercase tracking-[0.4em] text-stone-400 hover:text-gold-400 font-sans cursor-pointer transition-colors"
            >
              Gallery
            </span>
            <span 
              onClick={() => document.getElementById("rsvp-scene")?.scrollIntoView({ behavior: "smooth" })}
              className="text-[10px] uppercase tracking-[0.4em] text-stone-400 hover:text-gold-400 font-sans cursor-pointer transition-colors"
            >
              RSVP
            </span>
          </div>
        </div>
        
        {/* SECTION 2: HERO WELCOME LANDING (REVEAL OF RETREAT) */}
        <section 
          id="hero-scene" 
          className="relative min-h-screen flex items-center justify-center overflow-hidden"
        >
          {/* Parallax background - majestic Lake Toba chapel altar */}
          <motion.div 
            style={{ 
              y: lakeY, 
              scale: textScale,
              backgroundImage: `url(${altarFantasy.src})` 
            }}
            className="absolute inset-0 bg-cover bg-center brightness-[0.35]"
          />
          
          <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-transparent to-neutral-950" />
          
          {/* Subtle bottom mist for fantasy feel */}
          <div className="absolute bottom-0 inset-x-0 h-48 bg-gradient-to-t from-neutral-950 to-transparent opacity-90" />

          <motion.div 
            id="hero-floating-card"
            style={{ opacity: textOpacity }}
            className="relative z-10 max-w-4xl mx-auto px-6 text-center text-stone-100 mt-12"
          >
            <span className="text-[11px] tracking-[0.3em] font-sans text-gold-400 bg-neutral-950/40 border border-gold-500/10 px-5 py-1.5 rounded-full inline-block backdrop-blur-md mb-6 uppercase">
              Horas! We Are Getting Married
            </span>
            
            <h2 className="font-serif text-4xl md:text-6xl lg:text-7xl font-light tracking-wide italic mb-4">
              Samuel <span className="text-gold-400 not-italic font-sans text-xl md:text-2xl tracking-[0.2em] inline-block mx-2">{"&"}</span> Agnes
            </h2>
            
            <p className="font-serif text-lg md:text-xl text-stone-300 italic max-w-2xl mx-auto leading-relaxed mt-4">
              “Sebab apa yang telah dipersatukan Allah, tidak boleh diceraikan manusia.”
            </p>
            <p className="font-sans text-[10px] text-amber-500/60 uppercase tracking-[0.3em] mt-2 block mb-12">
              Matius 19:6
            </p>

            <div className="text-stone-400 text-xs md:text-sm tracking-[0.2em] font-sans">
              <span className="block mb-2 text-stone-500">SAVOUR THE SACRED DATE</span>
              <span className="text-stone-200 text-lg md:text-xl tracking-widest font-serif italic block">
                Saturday, October 17, 2026
              </span>
              <span className="text-amber-500 font-mono text-xs block mt-1 tracking-widest">
                BALIGE, LAKE TOBA, REPUBLIK INDONESIA
              </span>
            </div>

            <motion.div 
              animate={{ y: [0, 8, 0] }}
              transition={{ repeat: Infinity, duration: 2.2, ease: "easeInOut" }}
              className="mt-16 text-neutral-500 text-xs flex flex-col items-center justify-center gap-2 cursor-pointer"
              onClick={() => {
                const coupleSect = document.getElementById("couple-intro-scene");
                coupleSect?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              <span className="tracking-[0.25em] text-[10px] text-amber-500/40">SCROLL TO WITNESS</span>
              <ChevronDown className="w-4 h-4 text-gold-400/50" />
            </motion.div>
          </motion.div>
        </section>


        {/* SECTION 3: COUPLE INTRODUCTION */}
        <section 
          id="couple-intro-scene" 
          className="relative py-28 px-6 max-w-5xl mx-auto z-10 border-t border-neutral-900 bg-neutral-950/30"
        >
          {/* Batak Gorga-inspired thin elegant header SVG divider */}
          <div className="w-16 h-12 mx-auto mb-10 text-gold-500/30">
            <svg viewBox="0 0 100 80" className="w-full h-full fill-none stroke-current stroke-[1.5]">
              {/* Symbolic Batak motif lines - thin, beautiful line art */}
              <path d="M10,40 C30,10 70,10 90,40 M10,40 C30,70 70,70 90,40" />
              <circle cx="50" cy="40" r="12" />
              <path d="M50,15 L50,65 M25,40 L75,40" />
            </svg>
          </div>

          <div className="text-center mb-16 max-w-2xl mx-auto">
            <span className="text-[10px] font-mono tracking-[0.4em] text-neutral-500 uppercase block mb-3">
              - PANGGILAN KUDUS -
            </span>
            <h3 className="font-serif text-3xl md:text-4xl text-stone-200 font-light tracking-wide">
              Sang Mempelai
            </h3>
            <p className="text-xs text-stone-400 font-serif leading-relaxed italic mt-4">
              Atas kasih karunia Tuhan Yesus Kristus yang melimpah, kami mengharapkan restu Amang, Inang, serta segenap keluarga terkasih dalam menyatukan dua keturunan menjadi satu bait kehidupan baru.
            </p>
          </div>

          {/* Bride & Groom Staggered Cards side-by-side */}
          <div className="grid md:grid-cols-2 gap-12 lg:gap-16 items-start mt-8">
            
            {/* GROOM (SAMUEL) CARD */}
            <motion.div 
              id="groom-card"
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
              className="gold-glow bg-neutral-900/40 backdrop-blur-md p-8 md:p-10 rounded-2xl relative overflow-hidden"
            >
              {/* Corner accent of subtle Ulos style stripe overlay */}
              <div className="absolute top-0 right-0 w-24 h-[1px] bg-gradient-to-l from-gold-500/30 to-transparent" />
              <div className="absolute top-0 right-0 h-24 w-[1px] bg-gradient-to-b from-gold-500/30 to-transparent" />

              <span className="text-xs font-mono tracking-widest text-gold-500/70 block mb-1">MEMPELAI PRIA</span>
              <h4 className="font-serif text-2xl md:text-3xl font-light text-stone-100 block tracking-wide">
                Samuel Maruli Tambunan, S.T.
              </h4>
              
              <div className="w-12 h-[1px] bg-gold-500/40 my-4" />

              <p className="text-xs text-stone-400 font-sans leading-relaxed">
                Putra sulung yang kami hormati dan kasihi dari pasangan:
              </p>
              
              <div className="mt-4 space-y-1.5">
                <p className="font-serif text-stone-200 font-semibold tracking-wider">
                  Bpk. Robert Tambunan (Br. Sitompul)
                </p>
                <p className="font-serif text-stone-300 text-sm italic">
                  &amp; Ibu Ester Sitompul (Br. Hutajulu)
                </p>
              </div>

              <div className="mt-6 border-t border-neutral-800/60 pt-6 space-y-3">
                <span className="text-[10px] tracking-widest font-mono text-neutral-500 block uppercase">
                  SALASILAH &amp; KELUARGA BESAR
                </span>
                <p className="text-xs text-stone-400 leading-relaxed italic">
                  &ldquo;Marga Tambunan Pagaraji, keturunan dongan sabutuha yang memegang teguh iman pelayanan di HKBP Balige.&rdquo;
                </p>
              </div>
            </motion.div>

            {/* BRIDE (AGNES) CARD */}
            <motion.div 
              id="bride-card"
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
              className="gold-glow bg-neutral-900/40 backdrop-blur-md p-8 md:p-10 rounded-2xl relative overflow-hidden"
            >
              {/* Corner accent of subtle Ulos style stripe overlay */}
              <div className="absolute top-0 left-0 w-24 h-[1px] bg-gradient-to-r from-gold-500/30 to-transparent" />
              <div className="absolute top-0 left-0 h-24 w-[1px] bg-gradient-to-b from-gold-500/30 to-transparent" />

              <span className="text-xs font-mono tracking-widest text-gold-500/70 block mb-1">MEMPELAI WANITA</span>
              <h4 className="font-serif text-2xl md:text-3xl font-light text-stone-100 block tracking-wide">
                Agnes Yosephine Simanjuntak, S.Psi.
              </h4>
              
              <div className="w-12 h-[1px] bg-gold-500/40 my-4" />

              <p className="text-xs text-stone-400 font-sans leading-relaxed">
                Putri bungsu yang kami cintai dan kasihi dari pasangan:
              </p>
              
              <div className="mt-4 space-y-1.5">
                <p className="font-serif text-stone-200 font-semibold tracking-wider">
                  Bpk. Mangara Simanjuntak (Br. Nainggolan)
                </p>
                <p className="font-serif text-stone-300 text-sm italic">
                  &amp; Ibu Tiara Nainggolan (Br. Sibarani)
                </p>
              </div>

              <div className="mt-6 border-t border-neutral-800/60 pt-6 space-y-3">
                <span className="text-[10px] tracking-widest font-mono text-neutral-500 block uppercase">
                  SALASILAH &amp; KELUARGA BESAR
                </span>
                <p className="text-xs text-stone-400 leading-relaxed italic">
                  &ldquo;Marga Simanjuntak Hutabulu, membawa berkat kebijaksanaan hati dan pelayanan kasih yang murni.&rdquo;
                </p>
              </div>
            </motion.div>

          </div>
        </section>


        {/* SECTION 4: LOVE STORY MOVIE CHAPTERS */}
        <section id="love-chapters-scene" className="relative py-28 border-t border-neutral-900/80 bg-stone-950/60">
          <div className="max-w-4xl mx-auto px-6">
            
            <div className="text-center mb-16">
              <span className="text-[10px] tracking-[0.4em] text-neutral-500 font-mono block mb-2 uppercase">
                - SACRED STORY EPISODES -
              </span>
              <h3 className="font-serif text-3xl md:text-4xl text-amber-100 font-light tracking-wide">
                Sinema Kisah Kami
              </h3>
              <p className="text-xs text-stone-500 font-serif italic mt-2">
                Bagai babak-babak film epik romantis yang dituntun tangan tidak terlihat.
              </p>
            </div>

            {/* Interactive Chapters notebook component */}
            <div className="grid md:grid-cols-12 gap-8 items-center">
              {/* Sidebar chapters picker */}
              <div className="md:col-span-4 flex md:flex-col overflow-x-auto md:overflow-visible gap-2 pb-4 md:pb-0 border-b md:border-b-0 md:border-r border-neutral-800 scrollbar-none">
                {storyChapters.map((ch, idx) => (
                  <button
                    key={idx}
                    id={`chapter-tab-${idx}`}
                    onClick={() => setCurrentChapter(idx)}
                    className={`flex-shrink-0 text-left px-5 py-3 rounded-xl border transition-all duration-500 w-44 md:w-full ${currentChapter === idx ? "bg-amber-500/10 border-gold-400/30 text-gold-300" : "bg-transparent border-transparent text-stone-500 hover:text-stone-300"}`}
                  >
                    <span className="font-mono text-[9px] block text-gold-500/40 tracking-widest uppercase">
                      CHAPTER {idx + 1}
                    </span>
                    <span className="font-serif text-sm block tracking-wide mt-0.5">{ch.title}</span>
                  </button>
                ))}
              </div>

              {/* Story presentation panel */}
              <div className="md:col-span-8">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentChapter}
                    initial={{ opacity: 0, scale: 0.98, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.98, y: -10 }}
                    transition={{ duration: 0.6, ease: "easeOut" }}
                    className="gold-glow bg-neutral-900/20 p-8 md:p-10 rounded-2xl relative min-h-[300px] flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex justify-between items-center mb-6">
                        <span className="font-mono text-[10px] tracking-[0.3em] bg-gold-500/15 text-gold-300 px-3 py-1 rounded">
                          CHAPTER 0{currentChapter + 1}
                        </span>
                        <span className="text-stone-500 text-xs font-serif font-semibold font-mono tracking-widest">{storyChapters[currentChapter].year}</span>
                      </div>
                      
                      <h4 className="font-serif text-2xl text-stone-100 font-light mb-1">
                        {storyChapters[currentChapter].title}
                      </h4>
                      <h5 className="font-sans text-[11px] text-gold-500 tracking-widest uppercase mb-4">
                        {storyChapters[currentChapter].subtitle}
                      </h5>
                      
                      <p className="text-stone-300 text-xs md:text-sm font-serif leading-relaxed italic pr-4">
                        &ldquo;{storyChapters[currentChapter].text}&rdquo;
                      </p>
                    </div>

                    <div className="mt-8 pt-4 border-t border-neutral-900/70 flex items-center justify-between text-[11px] text-stone-500 font-mono tracking-widest">
                      <span className="flex items-center gap-1.5 uppercase">
                        <BookOpen className="w-3 h-3 text-gold-400/50" />
                        SCENARY ACT
                      </span>
                      <span>{storyChapters[currentChapter].location}</span>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

          </div>
        </section>


        {/* SECTION 5: WEDDING DETAILS (DATE, VENUE & CALENDAR) */}
        <section 
          id="wedding-details-scene" 
          className="relative py-28 overflow-hidden z-10"
          style={{
            backgroundImage: `linear-gradient(to bottom, rgba(10, 10, 10, 0.9), rgba(10, 10, 10, 0.85)), url(${gorgaUlosTexture.src})`,
            backgroundAttachment: isMobile ? "scroll" : "fixed",
            backgroundSize: "cover",
            backgroundPosition: "center"
          }}
        >
          <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-neutral-950 to-transparent pointer-events-none" />
          <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-neutral-950 to-transparent pointer-events-none" />

          <div className="max-w-4xl mx-auto px-6 relative z-10">
            
            <div className="text-center mb-16">
              <span className="text-[10px] tracking-[0.4em] text-gold-500/70 block uppercase font-mono mb-2">
                - THE HOLY CONVOCATION -
              </span>
              <h3 className="font-serif text-3xl md:text-4xl text-stone-100 font-light tracking-wide">
                Waktu &amp; Tempat Ibadah
              </h3>
              <p className="text-xs text-stone-400 font-serif leading-relaxed max-w-lg mx-auto italic mt-3">
                “Tali tiga lembar tidak mudah diputuskan. Marilah berkumpul menyaksikan perjanjian suci kami di hadapan altar yang Kudus.”
              </p>
            </div>

            {/* Holy Matrimony vs Traditional Reception detailed blocks */}
            <div className="grid md:grid-cols-2 gap-8">
              
              {/* HOLY MATRIMONY BLOCK */}
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 1.2 }}
                className="gold-glow bg-black/70 backdrop-blur-md p-8 rounded-2xl border border-neutral-800 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4 pb-4 border-b border-neutral-900">
                    <span className="text-xs font-mono tracking-widest text-gold-400 font-bold uppercase block">
                      PEMBERKATAN PERNIKAHAN
                    </span>
                    <Heart className="w-4 h-4 text-glow text-rose-500" />
                  </div>
                  
                  <span className="text-[11px] font-mono tracking-widest text-neutral-500 block uppercase mb-1">
                    IBADAH KUDUS (HKBP)
                  </span>
                  
                  <h4 className="font-serif text-xl text-stone-100 font-bold block tracking-wide mb-4">
                    Gereja HKBP Balige
                  </h4>

                  <div className="space-y-3 font-sans text-xs text-stone-300 leading-relaxed mb-8">
                    <p className="flex items-start gap-2.5">
                      <Calendar className="w-3.5 h-3.5 mt-0.5 text-gold-400 block shrink-0" />
                      <span>
                        <strong className="text-stone-100 block font-serif">Sabtu, 17 Oktober 2026</strong>
                        Pukul 09:00 WIB s/d Selesai
                      </span>
                    </p>
                    <p className="flex items-start gap-2.5">
                      <MapPin className="w-3.5 h-3.5 mt-0.5 text-gold-400 block shrink-0" />
                      <span>
                        Jl. Sisingamangaraja, Kel. Balige III, Kec. Balige, Kab. Toba, Sumatera Utara.
                      </span>
                    </p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <a 
                    id="maps-matrimony-btn"
                    href="https://maps.app.goo.gl/dDAt6G27eYWhG23H8" 
                    target="_blank" 
                    rel="noreferrer noopener" 
                    className="flex-1 bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-[10px] tracking-widest text-gold-300 font-mono py-3 rounded-full text-center hover:scale-[1.02] transition-transform block"
                  >
                    GOOGLE MAPS
                  </a>
                  <button 
                    id="cal-matrimony-btn"
                    onClick={handleDownloadCalendar}
                    className="bg-gold-500 hover:bg-gold-600 px-4 rounded-full text-neutral-950 flex items-center justify-center transition-all cursor-pointer hover:scale-[1.02]"
                    title="Add to Google / Apple Calendar"
                  >
                    <Calendar className="w-4 h-4 shrink-0" />
                  </button>
                </div>
              </motion.div>

              {/* TRADITIONAL PESTA ADAT BLOCK */}
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 1.2, delay: 0.2 }}
                className="gold-glow bg-black/70 backdrop-blur-md p-8 rounded-2xl border border-neutral-800 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4 pb-4 border-b border-neutral-900">
                    <span className="text-xs font-mono tracking-widest text-gold-400 font-bold uppercase block">
                      PESTA ADAT BATAK &amp; RESEPSI
                    </span>
                    <Users className="w-4 h-4 text-gold-400 animate-pulse-slow" />
                  </div>
                  
                  <span className="text-[11px] font-mono tracking-widest text-neutral-500 block uppercase mb-1">
                    SOPO GODANG CONVENTION Hall
                  </span>
                  
                  <h4 className="font-serif text-xl text-stone-100 font-bold block tracking-wide mb-4">
                    Sopo Godang Toba Dream
                  </h4>

                  <div className="space-y-3 font-sans text-xs text-stone-300 leading-relaxed mb-8">
                    <p className="flex items-start gap-2.5">
                      <Calendar className="w-3.5 h-3.5 mt-0.5 text-gold-400 block shrink-0" />
                      <span>
                        <strong className="text-stone-100 block font-serif">Sabtu, 17 Oktober 2026</strong>
                        Pukul 11:30 WIB s/d Selesai
                      </span>
                    </p>
                    <p className="flex items-start gap-2.5">
                      <MapPin className="w-3.5 h-3.5 mt-0.5 text-gold-400 block shrink-0" />
                      <span>
                        Soposurung, Balige, Toba Regency, Sumatera Utara, Indonesia.
                      </span>
                    </p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <a 
                    id="maps-reception-btn"
                    href="https://maps.google.com/?q=Sopo+Godang+Toba+Dream+Balige" 
                    target="_blank" 
                    rel="noreferrer noopener" 
                    className="flex-1 bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-[10px] tracking-widest text-gold-300 font-mono py-3 rounded-full text-center hover:scale-[1.02] transition-transform block"
                  >
                    GOOGLE MAPS
                  </a>
                  <button 
                    id="cal-reception-btn"
                    onClick={handleDownloadCalendar}
                    className="bg-gold-500 hover:bg-gold-600 px-4 rounded-full text-neutral-950 flex items-center justify-center transition-all cursor-pointer hover:scale-[1.02]"
                    title="Add to Google / Apple Calendar"
                  >
                    <Calendar className="w-4 h-4 shrink-0" />
                  </button>
                </div>
              </motion.div>

            </div>

          </div>
        </section>


        {/* SECTION 6: CINEMATIC FLOATING MEMORY GALLERY */}
        <section id="gallery-scene" className="relative py-28 px-6 bg-neutral-950/40">
          <div className="max-w-5xl mx-auto">
            
            <div className="text-center mb-16">
              <span className="text-[9px] font-mono tracking-[0.4em] text-neutral-500 block mb-2 uppercase">
                - FRAGMENTS OF MEMORY -
              </span>
              <h3 className="font-serif text-3xl md:text-4xl text-amber-100 font-light tracking-wide">
                Galeri Rentang Waktu
              </h3>
              <p className="text-xs text-stone-400 font-serif max-w-lg mx-auto italic mt-3">
                Keindahan cinta terekam dalam pecahan memori hening di sekeliling kedalaman Danau Toba yang mistis.
              </p>
            </div>

            {/* floating, layered romantic fragments gallery layout */}
            <div className="relative h-[650px] md:h-[550px] w-full mt-10">
              
              {/* Fragment 1: Couple Sunset Silhouette */}
              <motion.div
                initial={{ opacity: 0, y: 40, rotate: -2 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 1.4 }}
                whileHover={{ scale: 1.04, rotate: -1, zIndex: 30 }}
                className="absolute top-10 left-4 md:left-12 w-[240px] md:w-[280px] bg-neutral-900/95 p-3 rounded-2xl gold-glow shadow-2xl cursor-pointer"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-neutral-950">
                  <img 
                    src={coupleSunset.src} 
                    alt="Couple on Lake Toba Cliff" 
                    className="w-full h-full object-cover brightness-95 filter transition-all duration-700"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-neutral-950/60 to-transparent" />
                </div>
                <div className="mt-3 text-center">
                  <span className="font-serif text-xs text-stone-300 italic block">{"\"Cakrawala Penantian\""}</span>
                  <span className="font-mono text-[9px] text-amber-500/60 tracking-wider">HARBOR OF SUNRISE, BALIGE</span>
                </div>
              </motion.div>

              {/* Fragment 2: Sacred Wedding Altar in Fog */}
              <motion.div
                initial={{ opacity: 0, y: 70, rotate: 3 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 1.6, delay: 0.2 }}
                whileHover={{ scale: 1.04, rotate: 1, zIndex: 30 }}
                className="absolute bottom-12 right-4 md:right-16 w-[240px] md:w-[280px] bg-neutral-900/95 p-3 rounded-2xl gold-glow shadow-2xl cursor-pointer"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-neutral-950">
                  <img 
                    src={altarFantasy.src} 
                    alt="Misty Toba glass chapel" 
                    className="w-full h-full object-cover brightness-95 filter transition-all duration-700" 
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-neutral-950/60 to-transparent" />
                </div>
                <div className="mt-3 text-center">
                  <span className="font-serif text-xs text-stone-300 italic block">{"\"Bait Kesetiaan\""}</span>
                  <span className="font-mono text-[9px] text-amber-500/60 tracking-wider">SACRED GLASS ALTAR ON TOBA</span>
                </div>
              </motion.div>

              {/* Fragment 3: Toba Sunrise backdrop landscape in middle */}
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 1.8, delay: 0.4 }}
                whileHover={{ scale: 1.03, zIndex: 30 }}
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[280px] md:w-[320px] bg-neutral-900/95 p-3 rounded-2xl gold-glow shadow-2xl hidden md:block cursor-pointer"
              >
                <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl bg-neutral-950">
                  <img 
                    src={tobaSunrise.src} 
                    alt="Lake Toba cinematic gold sunrise" 
                    className="w-full h-full object-cover brightness-95 transform transition-transform" 
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-neutral-950/60 to-transparent" />
                </div>
                <div className="mt-3 text-center">
                  <span className="font-serif text-xs text-stone-300 italic block">{"\"Cahaya Pengharapan\""}</span>
                  <span className="font-mono text-[9px] text-amber-500/60 tracking-wider">VOLUMETRIC FOG OF SUNRISE</span>
                </div>
              </motion.div>

              {/* Centered details block for mobile that tells about location */}
              <div className="absolute bottom-6 left-1/2 -translate-x-1/2 w-full max-w-xs text-center md:hidden px-6">
                <span className="text-[10px] tracking-widest font-mono text-neutral-500 block uppercase">
                  SWIPE OVER FRAGMENTS TO ROTATE
                </span>
                <p className="text-xs text-stone-400 font-serif italic mt-1 leading-relaxed">
                  {"\"Menghargai setiap kerikil yang dilalui bersama, hingga berlabuh di muara berkat Kudus.\""}
                </p>
              </div>

            </div>

          </div>
        </section>


        {/* SECTION 7: RSVP FORM & SERVER-SIDE AI BATAK BLESSING DRAFTER */}
        <section id="rsvp-scene" className="relative py-28 px-6 max-w-4xl mx-auto z-10 border-t border-neutral-900 bg-neutral-950/10">
          
          <div className="text-center mb-16">
            <span className="text-[9px] tracking-[0.4em] text-neutral-500 font-mono block mb-2 uppercase">
              - CONFIRM WRITING & ATTENDANCE -
            </span>
            <h3 className="font-serif text-3xl md:text-4xl text-amber-100 font-light tracking-wide">
              Konfirmasi Kehadiran & Doa
            </h3>
            <p className="text-xs text-stone-400 font-serif leading-relaxed max-w-lg mx-auto italic mt-3">
              Sebuah kehormatan tak terhingga bagi kami atas kesediaan kehadiran Amang, Inang, serta dongan sahuta dalam ibadah Kudus kami.
            </p>
          </div>

          <div className="grid md:grid-cols-12 gap-10 items-start">
            
            {/* Standard Guest Book & RSVP Controls */}
            <div className="md:col-span-7 bg-neutral-900/30 backdrop-blur-md p-8 rounded-2xl border border-neutral-900 gold-glow">
              
              {rsvpSubmitted ? (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center py-10 space-y-4"
                >
                  <div className="w-12 h-12 bg-amber-500/15 rounded-full flex items-center justify-center mx-auto text-gold-400">
                    <Heart className="w-6 h-6 animate-pulse-slow fill-current" />
                  </div>
                  <h4 className="font-serif text-xl text-stone-100 font-light">Mauliate! (Terima Kasih)</h4>
                  <p className="text-xs text-stone-400 max-w-sm mx-auto leading-relaxed">
                    Jawaban kehadiran dan doa berkat Anda telah kami simpan dengan penuh rasa hormat. Doa Anda menghangatkan hati kami!
                  </p>
                  <button 
                    onClick={() => setRsvpSubmitted(false)}
                    className="text-[10px] tracking-widest text-gold-400 hover:text-gold-200 transition-colors bg-neutral-950 border border-neutral-800 px-5 py-2.5 rounded-full font-mono font-bold mt-4"
                  >
                    KIRIM DOA BARU
                  </button>
                </motion.div>
              ) : (
                <form id="rsvp-form" onSubmit={handleRsvpSubmit} className="space-y-5">
                  
                  <div>
                    <label className="block text-[10px] font-mono tracking-widest text-neutral-400 uppercase mb-2">
                      Nama Tamu / Gelar
                    </label>
                    <div className="relative">
                      <User className="absolute left-4 top-3.5 w-4 h-4 text-stone-600 pointer-events-none" />
                      <input 
                        id="guest-name-input"
                        type="text" 
                        required
                        value={rsvpName}
                        onChange={(e) => setRsvpName(e.target.value)}
                        placeholder="Contoh: Arthur Tambunan, S.H." 
                        className="w-full bg-neutral-950 border border-neutral-800 focus:border-gold-500/50 rounded-xl py-3 pl-12 pr-4 text-xs text-stone-100 focus:outline-none transition-all placeholder:text-stone-700"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-mono tracking-widest text-neutral-400 uppercase mb-2">
                        Hubungan
                      </label>
                      <select 
                        id="guest-relation-select"
                        value={rsvpRelation}
                        onChange={(e) => setRsvpRelation(e.target.value)}
                        className="w-full bg-neutral-950 border border-neutral-800 focus:border-gold-500/50 rounded-xl py-3 px-4 text-xs text-stone-300 focus:outline-none transition-all"
                      >
                        <option value="GroomFriend">Teman Samuel</option>
                        <option value="BrideFriend">Teman Agnes</option>
                        <option value="GroomFamily">Kel. Tambunan (Hoba)</option>
                        <option value="BrideFamily">Kel. Simanjuntak</option>
                        <option value="Church">Rekan Jemaat HKBP</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] font-mono tracking-widest text-neutral-400 uppercase mb-2">
                        Kehadiran
                      </label>
                      <select 
                        id="guest-attendance-select"
                        value={rsvpAttendance}
                        onChange={(e) => setRsvpAttendance(e.target.value)}
                        className="w-full bg-neutral-950 border border-neutral-800 focus:border-gold-500/50 rounded-xl py-3 px-4 text-xs text-stone-300 focus:outline-none transition-all"
                      >
                        <option value="attending">Hadir di Balige</option>
                        <option value="maybe">Masih Diusahakan</option>
                        <option value="not_attending">Tolak dengan Doa</option>
                      </select>
                    </div>
                  </div>

                  {rsvpAttendance === "attending" && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      className="overflow-hidden"
                    >
                      <label className="block text-[10px] font-mono tracking-widest text-neutral-400 uppercase mb-2">
                        Jumlah Tamu Berkunjung
                      </label>
                      <div className="flex gap-2.5">
                        {[1, 2, 3, 4].map((num) => (
                          <button
                            key={num}
                            type="button"
                            onClick={() => setRsvpGuests(num)}
                            className={`flex-1 py-2 text-xs font-mono border rounded-lg transition-all ${rsvpGuests === num ? "bg-amber-500/10 border-gold-400 text-gold-300" : "bg-neutral-950 border-neutral-800 text-stone-500"}`}
                          >
                            {num} TAMU
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  )}

                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <label className="block text-[10px] font-mono tracking-widest text-neutral-400 uppercase">
                        Doa Berkat &amp; Ucapan Selera Adat
                      </label>
                      
                      {/* AI Generator Trigger inside the form */}
                      <button
                        type="button"
                        onClick={() => {
                          if (!rsvpName.trim()) {
                            alert("Masukkan nama Anda terlebih dahulu sebelum merancang draf berkat dengan AI.");
                            return;
                          }
                          setShowAiModal(true);
                        }}
                        className="text-[10px] font-mono text-gold-400 flex items-center gap-1.5 hover:text-gold-200 transition-colors border border-gold-500/20 px-2.5 py-1 rounded bg-gold-500/5 cursor-pointer"
                      >
                        <Sparkles className="w-3 h-3 text-gold-400" />
                        Draf AI Batak Blessing
                      </button>
                    </div>

                    <textarea 
                      id="guest-message-input"
                      required
                      rows={5}
                      value={rsvpMessage}
                      onChange={(e) => setRsvpMessage(e.target.value)}
                      placeholder="Tuliskan harapan luhur Amang/Inang di sini, atau gunakan asisten AI kami di atas untuk merancang Umpasa berkah Kudus..." 
                      className="w-full bg-neutral-950 border border-neutral-800 focus:border-gold-500/50 rounded-xl py-3 px-4 text-xs text-stone-100 focus:outline-none transition-all placeholder:text-stone-700 font-serif leading-relaxed"
                    />
                  </div>

                  <button 
                    id="submit-rsvp-btn"
                    type="submit"
                    disabled={isSubmittingRsvp}
                    className="w-full bg-gold-500 hover:bg-gold-600 text-neutral-950 py-3.5 rounded-full text-xs tracking-[0.25em] font-sans font-bold flex items-center justify-center gap-2 transition-transform hover:scale-[1.01] cursor-pointer"
                  >
                    {isSubmittingRsvp ? (
                      <span>MENYIMPAN BERKAT ...</span>
                    ) : (
                      <>
                        <Send className="w-3.5 h-3.5" />
                        KIRIM DOA SELAMAT
                      </>
                    )}
                  </button>

                </form>
              )}

            </div>

            {/* Sidebar explanation explaining custom Batak Protestant elements */}
            <div className="md:col-span-5 space-y-6">
              <div className="bg-neutral-900/10 border border-neutral-900 rounded-2xl p-6 relative overflow-hidden">
                <Bookmark className="absolute right-4 top-4 w-10 h-10 text-neutral-900 pointer-events-none" />
                
                <h4 className="font-serif text-lg text-stone-200 block mb-3">Peserta Pemberkatan Adat</h4>
                <p className="text-xs text-stone-400 leading-relaxed font-serif italic mb-4">
                  “Denggan panaili, denggan do parange. Sopo Toba margorga pir, dipasubasuhon Amang di HKBP Balige.”
                </p>
                
                <div className="text-xs text-stone-300 space-y-3.5">
                  <div className="flex gap-2.5 items-start">
                    <span className="w-1.5 h-1.5 bg-gold-400 rounded-full mt-1.5 shrink-0" />
                    <p><strong>Umpasa Adat Batak:</strong> Setiap ucapan di dinding doa akan dikumpulkan untuk dipersembahkan sebagai pembacaan berkah marga di malam kekeluargaan pesta tugu.</p>
                  </div>
                  <div className="flex gap-2.5 items-start">
                    <span className="w-1.5 h-1.5 bg-gold-400 rounded-full mt-1.5 shrink-0" />
                    <p><strong>Asisten AI Blessing:</strong> Gunakan teknologi AI di formulir untuk membuat ucapan kustom adat Kristiani jika Amang/Inang ingin merangkai kiasan Batak yang formal dan luhur.</p>
                  </div>
                </div>
              </div>

              {/* Batak spiritual symbol vector design */}
              <div className="h-28 border border-neutral-900/60 rounded-2xl flex items-center justify-center p-6 bg-gradient-to-r from-neutral-950 via-neutral-900/20 to-neutral-950">
                <span className="font-mono text-[9px] text-neutral-600 tracking-[0.35em] uppercase text-center">
                  * AMPANG PARBUE NA GOK - HORAS *
                </span>
              </div>
            </div>

          </div>
        </section>


        {/* AI GENERATOR FLOATING CHAT CARD (AS AN ELEGANT ACCORDION/DIALOG OVERLAY) */}
        <AnimatePresence>
          {showAiModal && (
            <motion.div 
              id="ai-generator-modal"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4"
            >
              <motion.div 
                initial={{ scale: 0.95, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.95, y: 20 }}
                className="bg-neutral-900 border border-gold-500/20 w-full max-w-lg rounded-2xl p-6 shadow-2xl overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="flex justify-between items-center border-b border-neutral-800 pb-4 mb-4">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-gold-400 animate-pulse-slow" />
                      <h4 className="font-serif text-lg text-amber-100 font-light">Asisten Berkat AI Batak</h4>
                    </div>
                    <button 
                      onClick={() => setShowAiModal(false)}
                      className="text-stone-500 hover:text-stone-300 text-xs font-mono uppercase focus:outline-none"
                    >
                      [ Keluar ]
                    </button>
                  </div>

                  <p className="text-xs text-stone-400 font-serif leading-relaxed italic mb-5">
                    {"\"AI akan membantu merancang proklamasi doa Protestan dengan struktur sastra Batak kustom sesuai dengan panggilan silsilah Anda.\""}
                  </p>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-[9px] font-mono tracking-widest text-neutral-500 uppercase mb-1.5">
                        Pilihan Nuansa Ucapan
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        {[
                          "Warm & Deeply Spiritual",
                          "Traditional Poetic Umpasa",
                          "Modern Joyful & Concise",
                          "Formal Family Blessing"
                        ].map((tone) => (
                          <button
                            key={tone}
                            type="button"
                            onClick={() => setAiTone(tone)}
                            className={`py-2 text-[10px] font-mono border rounded-lg transition-all ${aiTone === tone ? "bg-amber-500/10 border-gold-400 text-gold-300" : "bg-neutral-950 border-neutral-800 text-stone-500"}`}
                          >
                            {tone}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="border border-neutral-800 rounded-xl p-4 bg-neutral-950/60 min-h-[140px] max-h-[220px] overflow-y-auto flex flex-col justify-center">
                      {isGeneratingAi ? (
                        <div className="text-center py-6 space-y-3">
                          <Music className="w-5 h-5 mx-auto animate-spin text-gold-400" />
                          <p className="font-mono text-[10px] text-amber-500/60 tracking-widest">
                            MERAMULKAN PROVERBS COVENANT ...
                          </p>
                        </div>
                      ) : generatedDraft ? (
                        <p className="font-serif text-xs text-stone-200 leading-relaxed italic whitespace-pre-line">
                          {generatedDraft}
                        </p>
                      ) : (
                        <p className="text-[10px] text-stone-600 font-mono tracking-widest text-center uppercase">
                          Klik tombol di bawah untuk menghasilkan teks kustom.
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-neutral-800 flex gap-3">
                  <button
                    onClick={handleGenerateAiBlessing}
                    disabled={isGeneratingAi}
                    className="flex-1 bg-neutral-800 hover:bg-neutral-700 border border-neutral-700 text-gold-300 text-[10px] tracking-widest font-mono py-3 rounded-full uppercase"
                  >
                    {generatedDraft ? "RE-GENERATE AI" : "GENERATIVE DRAFTER"}
                  </button>
                  
                  {generatedDraft && (
                    <button
                      onClick={applyAiDraftToForm}
                      className="flex-1 bg-gold-500 hover:bg-gold-600 text-neutral-950 text-[10px] tracking-widest font-sans font-bold py-3 rounded-full"
                    >
                      GUNAKAN DOA INI
                    </button>
                  )}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>


        {/* SECTION 8: WEDDING WISHES WALL */}
        <section id="wishes-wall-scene" className="relative py-28 border-t border-neutral-900 bg-stone-950">
          <div className="max-w-5xl mx-auto px-6">
            
            <div className="text-center mb-16">
              <span className="text-[10px] tracking-[0.4em] text-neutral-500 font-mono block mb-2 uppercase">
                - SACRED COVENANT WALL -
              </span>
              <h3 className="font-serif text-3xl md:text-4xl text-stone-200 font-light tracking-wide">
                Laman Doa &amp; Restu Kudus
              </h3>
              <p className="text-xs text-stone-400 font-serif max-w-lg mx-auto italic mt-3">
                Rangkaian kawat doa kebaikan, tulus terucap di bawah sakramen Kristiani yang abadi.
              </p>
            </div>

            {/* Masonry-grid list of wishes */}
            <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6">
              {wishes.map((item) => (
                <div 
                  key={item.id}
                  className="bg-neutral-900/20 rounded-2xl p-6 border border-neutral-800 relative group text-left hover:border-gold-500/10 transition-colors"
                >
                  {/* Small gold anchor detailing */}
                  <div className="absolute top-4 right-4 text-gold-500/20 group-hover:text-gold-500/40 transition-colors">
                    <Heart className="w-3.5 h-3.5" />
                  </div>

                  <span className="text-[9px] font-mono tracking-widest text-neutral-500 uppercase block mb-1">
                    {item.relation}
                  </span>
                  
                  <h4 className="font-serif text-stone-100 font-semibold text-sm">
                    {item.name}
                  </h4>
                  
                  <div className="w-6 h-[1px] bg-gold-500/30 my-3" />
                  
                  <p className="text-stone-300 font-serif text-xs italic leading-relaxed">
                    &ldquo;{item.message}&rdquo;
                  </p>

                  <div className="mt-4 pt-3 border-t border-neutral-900/60 text-[9px] text-neutral-600 font-mono flex items-center justify-between">
                    <span>SENDER VERIFIED</span>
                    <span>{item.date}</span>
                  </div>
                </div>
              ))}
            </div>

          </div>
        </section>


        {/* SECTION 9: CLOSING BLESSING ENDING SCENE */}
        <footer 
          id="closing-scene" 
          className="relative py-32 overflow-hidden text-center z-10"
          style={{
            backgroundImage: `linear-gradient(to top, rgba(0,0,0,1) 40%, rgba(10,10,10,0.8) 100%), url(${coupleSunset.src})`,
            backgroundSize: "cover",
            backgroundPosition: "center"
          }}
        >
          <div className="max-w-2xl mx-auto px-6 relative z-10 space-y-8">
            
            <span className="text-xs tracking-[0.35em] text-gold-500 block uppercase font-mono">
              - PASUPASU PARTONDA -
            </span>

            {/* Final beautiful traditional Batak proverb */}
            <h3 className="font-serif text-3xl md:text-4xl text-amber-100 font-light italic tracking-wide leading-relaxed">
              “Sada ma hamu gabe songon togu ni rante, mardomu mardongan na uli, dipasupasu Tuhan parasi roha i.”
            </h3>

            <p className="text-xs text-stone-400 font-serif leading-relaxed italic max-w-md mx-auto">
              Selesailah babak pembuka perjalanan kudus kami. Merupakan karunia agung bila Amang, Inang, serta dongan sahuta sekalian sudi meringankan langkah kaki membagi bahagia bersama kami di HKBP Balige.
            </p>

            <div className="pt-6">
              <span className="text-stone-500 font-mono text-[10px] tracking-widest block uppercase">
                KASIH DAN SUKA CITA KAMI
              </span>
              <span className="font-serif text-xl tracking-widest text-stone-300 block italic mt-1.5">
                Samuel Tambunan &amp; Agnes Simanjuntak
              </span>
              <span className="text-neutral-500 text-[9px] font-mono tracking-widest mt-1 block">
                #SAMUELAGNESWEDDING2026
              </span>
            </div>

            <div className="pt-10 flex flex-col items-center justify-center gap-4">
              <button
                id="back-to-top"
                onClick={() => {
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="text-stone-500 hover:text-stone-300 text-[10px] tracking-widest font-mono hover:scale-[1.02] transition-transform flex items-center gap-1.5 border border-neutral-800 px-4 py-2 rounded-full cursor-pointer bg-neutral-950/40"
              >
                <Compass className="w-3.5 h-3.5" />
                DOKUMENTASI KEMBALI KE ATAS
              </button>
            </div>

          </div>
        </footer>

      </div>
    </div>
  );
}
