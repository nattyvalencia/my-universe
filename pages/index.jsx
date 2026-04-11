import { useState, useEffect, useRef, useCallback } from "react";
import Head from "next/head";

const PROJECTS = [
  { id: "releases", name: "Releases", desc: "Tracks, remixes, vocals, mixing, mastering", x: 0.22, y: 0.18 },
  { id: "content", name: "Content & visibility", desc: "Social media, video, reels, being seen", x: 0.82, y: 0.15 },
  { id: "brand", name: "Brand infrastructure", desc: "Website, press kit, photos, visual identity", x: 0.08, y: 0.62 },
  { id: "industry", name: "Industry relationships", desc: "Labels, festivals, curators, press, agents", x: 0.92, y: 0.58 },
  { id: "income", name: "Income & livelihood", desc: "DJ work, residencies, funding the dream", x: 0.6, y: 0.85 },
  { id: "move", name: "The move", desc: "Selling, packing, visa, leaving London", x: 0.35, y: 0.52 },
];

const CONSTELLATIONS = [
  [0, 5], [5, 4], [4, 3], [3, 1], [1, 0], [0, 2], [2, 5],
];

const STAGES = [
  { name: "dust", min: 0, max: 0 },
  { name: "forming", min: 1, max: 5 },
  { name: "young world", min: 6, max: 15 },
  { name: "living world", min: 16, max: 35 },
  { name: "thriving", min: 36, max: 50 },
  { name: "ancient", min: 51, max: Infinity },
];

function getStage(count) {
  return STAGES.find(s => count >= s.min && count <= s.max) || STAGES[0];
}

function getToday() {
  return new Date().toISOString().split("T")[0];
}

/* ─── Universe sphere canvas ─── */
function UniverseCanvas({ projects, counts, onTapProject }) {
  const canvasRef = useRef(null);
  const animRef = useRef(null);
  const phaseRef = useRef(0);
  const projectPositions = useRef([]);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);
    const w = rect.width;
    const h = rect.height;
    ctx.clearRect(0, 0, w, h);
    const time = phaseRef.current;

    const cx = w / 2;
    const cy = h * 0.46;
    const R = Math.min(w, h) * 0.4;

    /* Main sphere */
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.clip();

    /* Base gradient - warm sunset */
    const base = ctx.createLinearGradient(cx - R, cy - R, cx + R * 0.6, cy + R);
    base.addColorStop(0, "#8eaec4");
    base.addColorStop(0.2, "#c8a882");
    base.addColorStop(0.45, "#e8a050");
    base.addColorStop(0.65, "#f09040");
    base.addColorStop(0.85, "#e87830");
    base.addColorStop(1, "#f0a050");
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);

    /* Iridescent color blobs that drift slowly */
    const blobs = [
      { x: 0.35, y: 0.35, r: 0.45, color: [220, 140, 180], a: 0.2 },
      { x: 0.6, y: 0.55, r: 0.4, color: [240, 180, 120], a: 0.15 },
      { x: 0.45, y: 0.65, r: 0.35, color: [100, 200, 180], a: 0.1 },
      { x: 0.3, y: 0.5, r: 0.3, color: [200, 100, 160], a: 0.12 },
      { x: 0.7, y: 0.35, r: 0.25, color: [180, 220, 200], a: 0.08 },
    ];
    blobs.forEach((b, i) => {
      const bx = cx + (b.x - 0.5) * R * 2 + Math.sin(time * 0.08 + i * 2) * R * 0.08;
      const by = cy + (b.y - 0.5) * R * 2 + Math.cos(time * 0.06 + i * 1.5) * R * 0.06;
      const br = b.r * R;
      const g = ctx.createRadialGradient(bx, by, 0, bx, by, br);
      g.addColorStop(0, `rgba(${b.color[0]},${b.color[1]},${b.color[2]},${b.a})`);
      g.addColorStop(1, "transparent");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    });

    /* Specular highlights */
    const spec = ctx.createRadialGradient(cx - R * 0.25, cy - R * 0.3, 0, cx - R * 0.1, cy - R * 0.15, R * 0.7);
    spec.addColorStop(0, "rgba(255,255,255,0.18)");
    spec.addColorStop(0.3, "rgba(255,255,255,0.05)");
    spec.addColorStop(1, "transparent");
    ctx.fillStyle = spec;
    ctx.fillRect(0, 0, w, h);

    /* Edge darkening for 3D depth */
    const edge = ctx.createRadialGradient(cx, cy, R * 0.6, cx, cy, R);
    edge.addColorStop(0, "transparent");
    edge.addColorStop(0.7, "transparent");
    edge.addColorStop(1, "rgba(40,15,10,0.35)");
    ctx.fillStyle = edge;
    ctx.fillRect(0, 0, w, h);

    ctx.restore();

    /* Thin iridescent rim */
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(255,220,200,0.12)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    /* Constellation lines */
    const positions = projects.map(p => ({
      x: cx + (p.x - 0.5) * R * 1.55,
      y: cy + (p.y - 0.5) * R * 1.55,
    }));
    projectPositions.current = positions;

    ctx.strokeStyle = "rgba(255,255,255,0.07)";
    ctx.lineWidth = 0.5;
    CONSTELLATIONS.forEach(([a, b]) => {
      ctx.beginPath();
      ctx.moveTo(positions[a].x, positions[a].y);
      ctx.lineTo(positions[b].x, positions[b].y);
      ctx.stroke();
    });

    /* Project stars */
    projects.forEach((p, i) => {
      const pos = positions[i];
      const count = counts[p.id] || 0;
      const starR = 3 + Math.min(count * 0.5, 5);
      const pulseR = starR + Math.sin(time * 0.3 + i * 1.2) * 1.5;
      const glowAlpha = 0.15 + Math.min(count * 0.02, 0.2);

      /* Glow */
      const glow = ctx.createRadialGradient(pos.x, pos.y, 0, pos.x, pos.y, starR * 6);
      glow.addColorStop(0, `rgba(255,220,180,${glowAlpha})`);
      glow.addColorStop(0.4, `rgba(255,180,140,${glowAlpha * 0.4})`);
      glow.addColorStop(1, "transparent");
      ctx.fillStyle = glow;
      ctx.fillRect(pos.x - starR * 6, pos.y - starR * 6, starR * 12, starR * 12);

      /* Core */
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, pulseR, 0, Math.PI * 2);
      ctx.fillStyle = count === 0 ? "rgba(255,230,210,0.35)" : "rgba(255,240,220,0.8)";
      ctx.fill();

      /* Label */
      ctx.font = "11px 'JetBrains Mono', monospace";
      ctx.fillStyle = "rgba(255,255,255,0.45)";
      ctx.textAlign = "center";
      ctx.fillText(p.name, pos.x, pos.y + starR + 14);
    });

    phaseRef.current += 0.016;
    animRef.current = requestAnimationFrame(draw);
  }, [projects, counts]);

  useEffect(() => {
    animRef.current = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(animRef.current);
  }, [draw]);

  const handleClick = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const positions = projectPositions.current;
    for (let i = 0; i < positions.length; i++) {
      const dx = x - positions[i].x;
      const dy = y - positions[i].y;
      if (Math.sqrt(dx * dx + dy * dy) < 30) {
        onTapProject(PROJECTS[i].id);
        return;
      }
    }
  };

  return <canvas ref={canvasRef} onClick={handleClick} style={{ width: "100%", height: "100%", display: "block", cursor: "pointer" }} />;
}

/* ─── Planet canvas ─── */
function PlanetCanvas({ count }) {
  const canvasRef = useRef(null);
  const animRef = useRef(null);
  const phaseRef = useRef(0);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);
    const w = rect.width;
    const h = rect.height;
    ctx.clearRect(0, 0, w, h);
    const time = phaseRef.current;

    const cx = w / 2;
    const cy = h * 0.45;
    const baseR = Math.min(w, h) * 0.18;
    const growth = Math.min(count * 0.005, 0.35);
    const R = baseR * (1 + growth);
    const stage = getStage(count);

    /* Atmosphere glow - grows with stage */
    if (count > 0) {
      const atmosR = R * (1.3 + Math.min(count * 0.008, 0.5));
      const atmosAlpha = 0.05 + Math.min(count * 0.002, 0.12);
      const atmos = ctx.createRadialGradient(cx, cy, R * 0.8, cx, cy, atmosR);
      atmos.addColorStop(0, `rgba(100,180,255,${atmosAlpha})`);
      atmos.addColorStop(0.5, `rgba(140,200,255,${atmosAlpha * 0.5})`);
      atmos.addColorStop(1, "transparent");
      ctx.fillStyle = atmos;
      ctx.fillRect(0, 0, w, h);
    }

    /* Rings (stage: thriving+, count >= 36) */
    if (count >= 36) {
      const ringAlpha = Math.min((count - 36) * 0.02, 0.35);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, 0.25);
      for (let r = 0; r < 3; r++) {
        ctx.beginPath();
        const ringR = R * (1.5 + r * 0.2);
        ctx.arc(0, 0, ringR, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(220,190,160,${ringAlpha * (1 - r * 0.25)})`;
        ctx.lineWidth = 2 - r * 0.5;
        ctx.stroke();
      }
      ctx.restore();
    }

    /* Main planet body */
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.clip();

    /* Planet base color - evolves from dusty gray to living world */
    if (count === 0) {
      /* Dust - barren gray-brown */
      const dust = ctx.createRadialGradient(cx - R * 0.2, cy - R * 0.2, 0, cx, cy, R);
      dust.addColorStop(0, "#8a8078");
      dust.addColorStop(0.5, "#6a5e55");
      dust.addColorStop(1, "#4a403a");
      ctx.fillStyle = dust;
      ctx.fillRect(0, 0, w, h);
    } else if (count <= 5) {
      /* Forming - warming up, some orange */
      const forming = ctx.createRadialGradient(cx - R * 0.2, cy - R * 0.2, 0, cx, cy, R);
      forming.addColorStop(0, "#a08060");
      forming.addColorStop(0.4, "#8a6848");
      forming.addColorStop(0.8, "#6a5040");
      forming.addColorStop(1, "#4a3830");
      ctx.fillStyle = forming;
      ctx.fillRect(0, 0, w, h);
      /* Lava veins */
      for (let v = 0; v < 3; v++) {
        ctx.beginPath();
        const vx = cx + Math.cos(v * 2.1 + time * 0.05) * R * 0.3;
        const vy = cy + Math.sin(v * 1.7 + time * 0.04) * R * 0.3;
        const vg = ctx.createRadialGradient(vx, vy, 0, vx, vy, R * 0.25);
        vg.addColorStop(0, "rgba(220,100,30,0.15)");
        vg.addColorStop(1, "transparent");
        ctx.fillStyle = vg;
        ctx.fillRect(0, 0, w, h);
      }
    } else if (count <= 15) {
      /* Young world - blue-green emerging */
      const young = ctx.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
      young.addColorStop(0, "#5a8a6a");
      young.addColorStop(0.3, "#4a7a80");
      young.addColorStop(0.6, "#6a9a70");
      young.addColorStop(1, "#4a6a58");
      ctx.fillStyle = young;
      ctx.fillRect(0, 0, w, h);
      /* Early oceans */
      const ocean = ctx.createRadialGradient(cx + R * 0.15, cy - R * 0.1, 0, cx, cy, R * 0.7);
      ocean.addColorStop(0, "rgba(60,120,160,0.3)");
      ocean.addColorStop(1, "transparent");
      ctx.fillStyle = ocean;
      ctx.fillRect(0, 0, w, h);
    } else if (count <= 35) {
      /* Living world - rich greens, blues, browns */
      const living = ctx.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
      living.addColorStop(0, "#3a7a5a");
      living.addColorStop(0.25, "#4a90a0");
      living.addColorStop(0.5, "#5aaa70");
      living.addColorStop(0.75, "#8aaa60");
      living.addColorStop(1, "#4a7a58");
      ctx.fillStyle = living;
      ctx.fillRect(0, 0, w, h);
      /* Oceans */
      const oc1 = ctx.createRadialGradient(cx + R * 0.2, cy - R * 0.15, 0, cx + R * 0.1, cy, R * 0.5);
      oc1.addColorStop(0, "rgba(40,100,160,0.35)");
      oc1.addColorStop(1, "transparent");
      ctx.fillStyle = oc1;
      ctx.fillRect(0, 0, w, h);
      const oc2 = ctx.createRadialGradient(cx - R * 0.3, cy + R * 0.25, 0, cx, cy, R * 0.4);
      oc2.addColorStop(0, "rgba(40,90,140,0.25)");
      oc2.addColorStop(1, "transparent");
      ctx.fillStyle = oc2;
      ctx.fillRect(0, 0, w, h);
    } else {
      /* Thriving / Ancient - lush, vibrant, complex */
      const thriving = ctx.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
      thriving.addColorStop(0, "#2a8a5a");
      thriving.addColorStop(0.2, "#3aa0b0");
      thriving.addColorStop(0.4, "#4aba70");
      thriving.addColorStop(0.6, "#3a90a8");
      thriving.addColorStop(0.8, "#6ac060");
      thriving.addColorStop(1, "#3a8868");
      ctx.fillStyle = thriving;
      ctx.fillRect(0, 0, w, h);
      /* Multiple oceans */
      [[0.25, -0.2, 0.45], [-0.3, 0.2, 0.35], [0.1, 0.35, 0.3]].forEach(([ox, oy, or]) => {
        const og = ctx.createRadialGradient(cx + R * ox, cy + R * oy, 0, cx + R * ox * 0.5, cy + R * oy * 0.5, R * or);
        og.addColorStop(0, "rgba(30,80,150,0.35)");
        og.addColorStop(1, "transparent");
        ctx.fillStyle = og;
        ctx.fillRect(0, 0, w, h);
      });
      /* Cloud wisps */
      for (let c = 0; c < 4; c++) {
        const cloudX = cx + Math.cos(time * 0.02 + c * 1.5) * R * 0.5;
        const cloudY = cy + Math.sin(c * 2.3) * R * 0.3;
        const cg = ctx.createRadialGradient(cloudX, cloudY, 0, cloudX, cloudY, R * 0.25);
        cg.addColorStop(0, "rgba(255,255,255,0.08)");
        cg.addColorStop(1, "transparent");
        ctx.fillStyle = cg;
        ctx.fillRect(0, 0, w, h);
      }
    }

    /* Trees (count >= 16, living world+) - small marks on surface */
    if (count >= 16) {
      const treeCount = Math.min(Math.floor((count - 15) * 1.5), 30);
      for (let t = 0; t < treeCount; t++) {
        const angle = (t / treeCount) * Math.PI * 2 + t * 0.618;
        const dist = 0.3 + (t % 5) * 0.12;
        const tx = cx + Math.cos(angle) * R * dist;
        const ty = cy + Math.sin(angle) * R * dist;
        /* Tree trunk */
        ctx.fillStyle = `rgba(60,40,20,${0.15 + Math.min(count * 0.01, 0.15)})`;
        ctx.fillRect(tx - 0.5, ty, 1, 3);
        /* Tree canopy */
        ctx.beginPath();
        ctx.arc(tx, ty - 0.5, 2 + (t % 3), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(40,${120 + (t % 4) * 20},60,${0.2 + Math.min(count * 0.01, 0.2)})`;
        ctx.fill();
      }
    }

    /* Specular highlight */
    const spec = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.3, 0, cx - R * 0.15, cy - R * 0.15, R * 0.8);
    spec.addColorStop(0, "rgba(255,255,255,0.15)");
    spec.addColorStop(0.3, "rgba(255,255,255,0.04)");
    spec.addColorStop(1, "transparent");
    ctx.fillStyle = spec;
    ctx.fillRect(0, 0, w, h);

    /* Edge shadow for 3D */
    const edgeSh = ctx.createRadialGradient(cx, cy, R * 0.5, cx, cy, R);
    edgeSh.addColorStop(0, "transparent");
    edgeSh.addColorStop(0.65, "transparent");
    edgeSh.addColorStop(1, "rgba(0,0,0,0.3)");
    ctx.fillStyle = edgeSh;
    ctx.fillRect(0, 0, w, h);

    ctx.restore();

    /* Outer rim glow */
    if (count >= 3) {
      ctx.beginPath();
      ctx.arc(cx, cy, R + 1, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(100,180,255,${0.05 + Math.min(count * 0.005, 0.1)})`;
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    phaseRef.current += 0.016;
    animRef.current = requestAnimationFrame(draw);
  }, [count]);

  useEffect(() => {
    animRef.current = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(animRef.current);
  }, [draw]);

  return <canvas ref={canvasRef} style={{ width: "100%", height: "100%", display: "block" }} />;
}

/* ─── Main App ─── */
export default function Universe() {
  const [entries, setEntries] = useState([]);
  const [nextSteps, setNextSteps] = useState({});
  const [activeProject, setActiveProject] = useState(null);
  const [view, setView] = useState("home");
  const [logText, setLogText] = useState("");
  const [logDate, setLogDate] = useState(getToday());
  const [loaded, setLoaded] = useState(false);
  const [showFlash, setShowFlash] = useState(false);
  const [time, setTime] = useState(null);
  const [editingNextStep, setEditingNextStep] = useState(false);
  const [nextStepDraft, setNextStepDraft] = useState("");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setTime(new Date());
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/data");
        if (res.ok) {
          const data = await res.json();
          if (data.entries) setEntries(data.entries);
          if (data.nextSteps) setNextSteps(data.nextSteps);
        }
      } catch (e) {}
      setLoaded(true);
    })();
  }, []);

  const saveToServer = useCallback(async (newEntries, newNextSteps) => {
    try {
      await fetch("/api/data", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ entries: newEntries, nextSteps: newNextSteps }),
      });
    } catch (e) {}
  }, []);

  useEffect(() => {
    if (!loaded) return;
    saveToServer(entries, nextSteps);
  }, [entries, nextSteps, loaded, saveToServer]);

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 60000);
    return () => clearInterval(t);
  }, []);

  const countFor = (id) => entries.filter(e => e.projectId === id).length;
  const counts = {};
  PROJECTS.forEach(p => { counts[p.id] = countFor(p.id); });
  const recentFor = (id) => entries.filter(e => e.projectId === id).slice(-8).reverse();
  const allSorted = [...entries].sort((a,b) => (b.date||"").localeCompare(a.date||"") || (b.ts||0) - (a.ts||0));
  const totalLogs = entries.length;
  const activeData = PROJECTS.find(p => p.id === activeProject);
  const dayName = time ? time.toLocaleDateString("en-GB", { weekday: "long" }).toLowerCase() : "";
  const timeStr = time ? time.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }) : "";

  const addEntry = () => {
    if (!logText.trim() || !activeProject) return;
    setEntries(prev => [...prev, { projectId: activeProject, text: logText.trim(), date: logDate || getToday(), ts: Date.now() }]);
    setLogText("");
    setShowFlash(true);
    setTimeout(() => { setShowFlash(false); setView("planet"); }, 900);
  };

  const font = "'Cormorant Garamond', Georgia, serif";
  const mono = "'JetBrains Mono', 'SF Mono', monospace";
  const textLight = "rgba(255,255,255,0.88)";
  const textMid = "rgba(255,255,255,0.55)";
  const textFaint = "rgba(255,255,255,0.3)";
  const textGhost = "rgba(255,255,255,0.15)";

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(180deg, #6a7a8a 0%, #a89070 18%, #d8a050 35%, #e89838 50%, #e08030 70%, #d07028 100%)",
      color: textLight, fontFamily: font, position: "relative", overflow: "hidden",
    }}>
      <Head>
        <title>my universe</title>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
        <meta name="theme-color" content="#d45820" />
        <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400&display=swap" rel="stylesheet" />
      </Head>

      {/* Grain */}
      <svg style={{ position: "fixed", inset: 0, width: "100%", height: "100%", pointerEvents: "none", zIndex: 2, opacity: 0.35, mixBlendMode: "overlay" }}>
        <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="3" stitchTiles="stitch" /><feColorMatrix type="saturate" values="0" /></filter>
        <rect width="100%" height="100%" filter="url(#grain)" opacity="0.15" />
      </svg>

      {showFlash && (
        <div style={{ position: "fixed", inset: 0, zIndex: 50, pointerEvents: "none", background: "radial-gradient(circle at 50% 40%, rgba(255,220,180,0.2), transparent 60%)", animation: "flashFade 0.9s ease-out forwards" }} />
      )}

      <style>{`
        @keyframes flashFade { from { opacity: 1; } to { opacity: 0; } }
        @keyframes fadeUp { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
        input, textarea {
          background: rgba(0,0,0,0.12); border: 1px solid rgba(255,255,255,0.12);
          border-radius: 10px; color: rgba(255,255,255,0.85); font-family: ${font};
          font-size: 16px; padding: 14px 16px; width: 100%; outline: none;
          transition: border-color 0.2s; box-sizing: border-box;
        }
        input:focus, textarea:focus { border-color: rgba(255,255,255,0.25); background: rgba(0,0,0,0.18); }
        textarea { resize: vertical; min-height: 90px; line-height: 1.6; }
        textarea::placeholder { color: rgba(255,255,255,0.3); }
        input[type="date"]::-webkit-calendar-picker-indicator { filter: invert(1) brightness(0.8); }
        ::-webkit-scrollbar { width: 0; }
      `}</style>

      <div style={{ position: "relative", zIndex: 3, maxWidth: 460, margin: "0 auto", padding: "0 20px" }}>

        {!mounted ? (
          <div style={{ paddingTop: 100, textAlign: "center", fontSize: 14, color: textGhost, fontStyle: "italic" }}>loading universe...</div>
        ) : (<>

        {/* ===== HOME ===== */}
        {view === "home" && (
          <div style={{ animation: "fadeUp 0.6s ease" }}>
            <div style={{ paddingTop: 40, marginBottom: 8, textAlign: "center" }}>
              <div style={{ fontSize: 12, letterSpacing: 4, textTransform: "lowercase", color: textGhost, fontFamily: mono }}>{dayName}</div>
              <div style={{ fontSize: 44, fontWeight: 300, color: "rgba(255,255,255,0.4)", letterSpacing: -1, marginTop: 2 }}>{timeStr}</div>
            </div>

            <div style={{ height: 380, margin: "0 -20px" }}>
              <UniverseCanvas
                projects={PROJECTS}
                counts={counts}
                onTapProject={(id) => { setActiveProject(id); setView("planet"); }}
              />
            </div>

            <div style={{ textAlign: "center", marginTop: -8, fontSize: 13, fontStyle: "italic", fontWeight: 300, color: textGhost }}>
              tap a star to enter its world
            </div>

            <div style={{ marginTop: 24, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ fontSize: 11, color: textGhost, fontFamily: mono }}>{totalLogs} total logs</div>
              <div onClick={() => setView("activity")} style={{ fontSize: 11, color: textFaint, cursor: "pointer", fontFamily: mono, letterSpacing: 1 }}>all activity →</div>
            </div>
            <div style={{ height: 40 }} />
          </div>
        )}

        {/* ===== PLANET ===== */}
        {view === "planet" && activeData && (
          <div style={{ animation: "fadeUp 0.5s ease" }}>
            <div onClick={() => { setActiveProject(null); setView("home"); setEditingNextStep(false); }} style={{ paddingTop: 24, cursor: "pointer", fontSize: 12, color: textFaint, fontFamily: mono, letterSpacing: 1 }}>← universe</div>

            <div style={{ height: 300, margin: "8px -20px 0" }}>
              <PlanetCanvas count={countFor(activeData.id)} />
            </div>

            <div style={{ textAlign: "center", marginBottom: 8 }}>
              <div style={{ fontSize: 28, fontWeight: 300, color: textLight, letterSpacing: 0.5 }}>{activeData.name}</div>
              <div style={{ fontSize: 14, color: textMid, marginTop: 6, fontStyle: "italic", fontWeight: 300 }}>{activeData.desc}</div>
              <div style={{ display: "inline-block", marginTop: 12, padding: "4px 18px", borderRadius: 24, fontSize: 11, fontFamily: mono, letterSpacing: 2, color: textMid, border: "1px solid rgba(255,255,255,0.12)" }}>
                {getStage(countFor(activeData.id)).name}
              </div>
            </div>

            {/* ── Next step sticky note ── */}
            <div style={{
              margin: "24px 0 0", padding: "16px 18px",
              background: "rgba(0,0,0,0.1)", borderRadius: 12,
              border: "1px solid rgba(255,255,255,0.08)",
              position: "relative",
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                <div style={{ fontSize: 11, fontFamily: mono, letterSpacing: 2, color: textFaint, textTransform: "lowercase" }}>next step</div>
                {!editingNextStep && (
                  <div onClick={() => { setEditingNextStep(true); setNextStepDraft(nextSteps[activeData.id] || ""); }}
                    style={{ fontSize: 11, fontFamily: mono, color: textGhost, cursor: "pointer", letterSpacing: 1 }}>
                    {nextSteps[activeData.id] ? "edit" : "set"}
                  </div>
                )}
              </div>
              {editingNextStep ? (
                <div>
                  <textarea
                    value={nextStepDraft}
                    onChange={e => setNextStepDraft(e.target.value)}
                    placeholder="What's the one next thing to do when you sit down here?"
                    autoFocus
                    style={{ minHeight: 60, fontSize: 14, marginBottom: 10 }}
                  />
                  <div style={{ display: "flex", gap: 8 }}>
                    <div onClick={() => {
                      setNextSteps(prev => ({ ...prev, [activeData.id]: nextStepDraft.trim() }));
                      setEditingNextStep(false);
                    }}
                      style={{ flex: 1, padding: "10px 0", textAlign: "center", borderRadius: 8, fontSize: 13, cursor: "pointer", background: "rgba(0,0,0,0.12)", border: "1px solid rgba(255,255,255,0.12)", color: textLight }}>
                      save
                    </div>
                    <div onClick={() => setEditingNextStep(false)}
                      style={{ padding: "10px 16px", textAlign: "center", borderRadius: 8, fontSize: 13, cursor: "pointer", color: textGhost }}>
                      cancel
                    </div>
                  </div>
                </div>
              ) : (
                <div style={{ fontSize: 15, lineHeight: 1.55, color: nextSteps[activeData.id] ? textMid : textGhost, fontStyle: nextSteps[activeData.id] ? "normal" : "italic" }}>
                  {nextSteps[activeData.id] || "no next step set yet"}
                </div>
              )}
            </div>

            <div onClick={() => { setLogDate(getToday()); setLogText(""); setView("log"); }}
              style={{ margin: "28px 0 24px", padding: "14px 0", textAlign: "center", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 12, cursor: "pointer", fontSize: 15, letterSpacing: 1, color: textLight, transition: "all 0.25s", background: "rgba(0,0,0,0.05)" }}
              onMouseEnter={e => { e.currentTarget.style.background = "rgba(0,0,0,0.15)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.22)"; }}
              onMouseLeave={e => { e.currentTarget.style.background = "rgba(0,0,0,0.05)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.12)"; }}
            >log work</div>

            <div style={{ marginBottom: 60 }}>
              {recentFor(activeData.id).length === 0 ? (
                <div style={{ textAlign: "center", fontSize: 14, color: textGhost, padding: "20px 0", fontStyle: "italic" }}>this world is waiting to be born</div>
              ) : recentFor(activeData.id).map((e, i) => {
                const d = new Date(e.date + "T12:00:00");
                return (
                  <div key={e.ts||i} style={{ padding: "12px 0", borderBottom: "1px solid rgba(255,255,255,0.05)", animation: `fadeUp 0.3s ease ${i*0.04}s both` }}>
                    <div style={{ fontSize: 11, color: textGhost, fontFamily: mono }}>{d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })}</div>
                    <div style={{ fontSize: 15, color: textMid, marginTop: 3, lineHeight: 1.5 }}>{e.text}</div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ===== LOG ===== */}
        {view === "log" && activeData && (
          <div style={{ animation: "fadeUp 0.4s ease" }}>
            <div onClick={() => setView("planet")} style={{ paddingTop: 24, cursor: "pointer", fontSize: 12, color: textFaint, fontFamily: mono, letterSpacing: 1 }}>← back</div>
            <div style={{ marginTop: 44, marginBottom: 36, textAlign: "center" }}>
              <div style={{ fontSize: 24, fontWeight: 300, color: textLight }}>{activeData.name}</div>
              <div style={{ fontSize: 13, color: textFaint, marginTop: 8, fontStyle: "italic" }}>what did you do? even small things count.</div>
            </div>
            <div style={{ marginBottom: 18 }}>
              <textarea value={logText} onChange={e => setLogText(e.target.value)} placeholder="sent the email... finished the vocal chop... packed two boxes..." autoFocus />
            </div>
            <div style={{ marginBottom: 28 }}>
              <div style={{ fontSize: 11, color: textFaint, marginBottom: 8, fontFamily: mono }}>date</div>
              <input type="date" value={logDate} onChange={e => setLogDate(e.target.value)} />
            </div>
            <div onClick={addEntry}
              style={{ padding: "15px 0", textAlign: "center", borderRadius: 12, cursor: logText.trim() ? "pointer" : "default", fontSize: 15, letterSpacing: 1, background: logText.trim() ? "rgba(0,0,0,0.18)" : "rgba(0,0,0,0.05)", border: `1px solid ${logText.trim() ? "rgba(255,255,255,0.18)" : "rgba(255,255,255,0.06)"}`, color: logText.trim() ? textLight : textGhost, transition: "all 0.3s" }}>
              log it
            </div>
            <div style={{ height: 60 }} />
          </div>
        )}

        {/* ===== ACTIVITY ===== */}
        {view === "activity" && (
          <div style={{ animation: "fadeUp 0.5s ease" }}>
            <div onClick={() => setView("home")} style={{ paddingTop: 24, cursor: "pointer", fontSize: 12, color: textFaint, fontFamily: mono, letterSpacing: 1 }}>← universe</div>
            <div style={{ fontSize: 22, fontWeight: 300, marginTop: 32, marginBottom: 28, color: textMid }}>all activity</div>
            {allSorted.length === 0 ? (
              <div style={{ textAlign: "center", fontSize: 14, color: textGhost, padding: "48px 0", fontStyle: "italic" }}>nothing yet. the universe is waiting.</div>
            ) : allSorted.map((e, i) => {
              const sp = PROJECTS.find(s => s.id === e.projectId);
              const d = new Date(e.date + "T12:00:00");
              return (
                <div key={e.ts||i} style={{ padding: "12px 0", borderBottom: "1px solid rgba(255,255,255,0.05)", animation: `fadeUp 0.3s ease ${Math.min(i*0.03,0.4)}s both` }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div style={{ fontSize: 11, color: textGhost, fontFamily: mono }}>{d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })}</div>
                    <div style={{ fontSize: 11, color: textFaint, fontFamily: mono }}>{sp.name}</div>
                  </div>
                  <div style={{ fontSize: 15, color: textMid, marginTop: 3, lineHeight: 1.5 }}>{e.text}</div>
                </div>
              );
            })}
            <div style={{ height: 60 }} />
          </div>
        )}
        </>)}
      </div>
    </div>
  );
}
