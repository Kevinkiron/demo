"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard, Truck, Users, PackagePlus, Radar, Wrench, Sparkles,
  MapPin, Star, ShieldCheck, Clock, ChevronRight, X, PenLine, FileDown,
  CheckCircle2, Circle, Zap, Gauge, ArrowRight, Warehouse, Building2,
  BrainCircuit, Signal, BadgeCheck, RotateCcw,
} from "lucide-react";
import {
  AreaChart, Area, ResponsiveContainer, XAxis, Tooltip, CartesianGrid,
} from "recharts";
import {
  STATUSES, TRUCKS, DRIVERS, INSTALL_TEAMS, INSTALL_CHECKLIST,
  MACHINES, HOSPITALS, SEED_JOBS,
} from "./data";

/* ────────────────────────── small helpers ────────────────────────── */

const statusColor = {
  Created: "text-slate-300 bg-slate-500/10 border-slate-500/30",
  "AI Assigned": "text-violet-300 bg-violet-500/10 border-violet-500/30",
  Loading: "text-amber-300 bg-amber-500/10 border-amber-500/30",
  "In Transit": "text-cyan-300 bg-cyan-500/10 border-cyan-500/30",
  Delivered: "text-emerald-300 bg-emerald-500/10 border-emerald-500/30",
  Installation: "text-orange-300 bg-orange-500/10 border-orange-500/30",
  Completed: "text-emerald-300 bg-emerald-500/10 border-emerald-500/30",
  Available: "text-emerald-300 bg-emerald-500/10 border-emerald-500/30",
  "On Job": "text-cyan-300 bg-cyan-500/10 border-cyan-500/30",
  Returning: "text-amber-300 bg-amber-500/10 border-amber-500/30",
  Maintenance: "text-rose-300 bg-rose-500/10 border-rose-500/30",
  "On Leave": "text-slate-300 bg-slate-500/10 border-slate-500/30",
};

function Badge({ children, tone }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide ${
        statusColor[tone] || statusColor.Created
      }`}
    >
      {children}
    </span>
  );
}

function nowStamp() {
  return new Date().toLocaleString("en-US", {
    month: "short", day: "2-digit", hour: "2-digit", minute: "2-digit",
  });
}

function useCountUp(target, duration = 1200) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    let start;
    let raf;
    const step = (t) => {
      if (start === undefined) start = t;
      const p = Math.min((t - start) / duration, 1);
      setVal(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return val;
}

const chartData = [
  { m: "Mar", v: 6 }, { m: "Apr", v: 9 }, { m: "May", v: 7 },
  { m: "Jun", v: 12 }, { m: "Jul", v: 15 }, { m: "Aug", v: 11 },
];

/* ────────────────────────── signature pad ────────────────────────── */

function SignaturePad({ onSave, onCancel }) {
  const canvasRef = useRef(null);
  const drawing = useRef(false);
  const [hasInk, setHasInk] = useState(false);
  const [name, setName] = useState("");

  useEffect(() => {
    const c = canvasRef.current;
    const ctx = c.getContext("2d");
    ctx.strokeStyle = "#22d3ee";
    ctx.lineWidth = 2.4;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
  }, []);

  const pos = (e) => {
    const r = canvasRef.current.getBoundingClientRect();
    const p = e.touches ? e.touches[0] : e;
    return { x: p.clientX - r.left, y: p.clientY - r.top };
  };
  const start = (e) => {
    drawing.current = true;
    const ctx = canvasRef.current.getContext("2d");
    const { x, y } = pos(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
  };
  const move = (e) => {
    if (!drawing.current) return;
    e.preventDefault();
    const ctx = canvasRef.current.getContext("2d");
    const { x, y } = pos(e);
    ctx.lineTo(x, y);
    ctx.stroke();
    setHasInk(true);
  };
  const end = () => (drawing.current = false);
  const clear = () => {
    const c = canvasRef.current;
    c.getContext("2d").clearRect(0, 0, c.width, c.height);
    setHasInk(false);
  };

  return (
    <div className="space-y-4">
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Receiver name & designation"
        className="w-full rounded-lg border border-line bg-black/30 px-3 py-2.5 text-sm placeholder:text-slate-500 focus:border-neon/60"
      />
      <div className="rounded-xl border border-dashed border-cyan-500/40 bg-black/40 p-1">
        <canvas
          ref={canvasRef}
          width={430}
          height={160}
          className="w-full cursor-crosshair touch-none rounded-lg"
          onMouseDown={start}
          onMouseMove={move}
          onMouseUp={end}
          onMouseLeave={end}
          onTouchStart={start}
          onTouchMove={move}
          onTouchEnd={end}
        />
      </div>
      <div className="flex items-center justify-between">
        <button onClick={clear} className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white">
          <RotateCcw size={13} /> Clear
        </button>
        <div className="flex gap-2">
          <button onClick={onCancel} className="rounded-lg border border-line px-4 py-2 text-sm text-slate-300 hover:bg-white/5">
            Cancel
          </button>
          <button
            disabled={!hasInk || !name.trim()}
            onClick={() => onSave(canvasRef.current.toDataURL("image/png"), name.trim())}
            className="rounded-lg bg-gradient-to-r from-cyan-500 to-violet-500 px-4 py-2 text-sm font-semibold text-white shadow-glow disabled:opacity-40"
          >
            Confirm Delivery
          </button>
        </div>
      </div>
    </div>
  );
}

/* ────────────────────────── modal shell ────────────────────────── */

function Modal({ open, onClose, title, icon, children, wide }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            onClick={(e) => e.stopPropagation()}
            className={`glass w-full ${wide ? "max-w-2xl" : "max-w-lg"} rounded-2xl p-6`}
            initial={{ scale: 0.92, y: 24, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.95, y: 12, opacity: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 24 }}
          >
            <div className="mb-5 flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-base font-bold text-white">
                {icon} {title}
              </h3>
              <button onClick={onClose} className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white">
                <X size={18} />
              </button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ────────────────────────── main app ────────────────────────── */

export default function Page() {
  const [tab, setTab] = useState("overview");
  const [trucks, setTrucks] = useState(TRUCKS);
  const [drivers, setDrivers] = useState(DRIVERS);
  const [teams, setTeams] = useState(INSTALL_TEAMS);
  const [jobs, setJobs] = useState(SEED_JOBS);
  const [jobCounter, setJobCounter] = useState(1043);

  const [newJobOpen, setNewJobOpen] = useState(false);
  const [aiModal, setAiModal] = useState(null); // { job, phase, picks }
  const [detailJob, setDetailJob] = useState(null);
  const [signJob, setSignJob] = useState(null);
  const [clock, setClock] = useState("");

  useEffect(() => {
    const t = setInterval(
      () => setClock(new Date().toLocaleTimeString("en-US", { hour12: false })),
      1000
    );
    return () => clearInterval(t);
  }, []);

  /* live progress ticker for in-transit jobs */
  useEffect(() => {
    const t = setInterval(() => {
      setJobs((js) =>
        js.map((j) =>
          j.status === "In Transit" && j.progress < 92
            ? { ...j, progress: Math.min(92, j.progress + Math.random() * 4) }
            : j
        )
      );
    }, 1800);
    return () => clearInterval(t);
  }, []);

  const activeJobs = jobs.filter((j) => j.status !== "Completed");
  const availableTrucks = trucks.filter((t) => t.status === "Available").length;
  const availableDrivers = drivers.filter((d) => d.status === "Available").length;

  /* ── AI auto-assignment engine ── */
  function scoreCandidates() {
    const truckPicks = trucks
      .filter((t) => t.status === "Available")
      .map((t) => ({
        ...t,
        score: Math.round((t.climate ? 30 : 0) + t.health * 0.5 + parseInt(t.capacity) * 1.2),
      }))
      .sort((a, b) => b.score - a.score);
    const driverPicks = drivers
      .filter((d) => d.status === "Available")
      .map((d) => ({
        ...d,
        score: Math.round(
          (d.cert.includes("MRI Handling") ? 35 : 0) + d.rating * 10 + Math.min(d.trips / 20, 15)
        ),
      }))
      .sort((a, b) => b.score - a.score);
    return { truckPicks, driverPicks };
  }

  function createJob(form) {
    const hospital = HOSPITALS.find((h) => h.name === form.hospital);
    const job = {
      id: `JOB-${jobCounter}`,
      machine: form.machine,
      hospital: form.hospital,
      km: hospital ? hospital.km : 100,
      priority: form.priority,
      status: "Created",
      truck: null,
      driver: null,
      installTeam: null,
      createdAt: nowStamp(),
      signature: null,
      signedBy: null,
      checklist: INSTALL_CHECKLIST.map(() => false),
      progress: 0,
      timeline: [{ label: "Job created", time: nowStamp(), by: "Ops Console" }],
    };
    setJobCounter((c) => c + 1);
    setJobs((js) => [job, ...js]);
    setNewJobOpen(false);

    const picks = scoreCandidates();
    setAiModal({ job, phase: 0, picks });
    [1, 2, 3, 4].forEach((p, i) =>
      setTimeout(() => setAiModal((m) => (m ? { ...m, phase: p } : m)), 900 * (i + 1))
    );
  }

  function confirmAssignment() {
    const { job, picks } = aiModal;
    const truck = picks.truckPicks[0];
    const driver = picks.driverPicks[0];
    if (!truck || !driver) {
      setAiModal(null);
      return;
    }
    setTrucks((ts) => ts.map((t) => (t.id === truck.id ? { ...t, status: "On Job" } : t)));
    setDrivers((ds) => ds.map((d) => (d.id === driver.id ? { ...d, status: "On Job" } : d)));
    setJobs((js) =>
      js.map((j) =>
        j.id === job.id
          ? {
              ...j,
              status: "AI Assigned",
              truck: truck.id,
              driver: driver.id,
              timeline: [
                ...j.timeline,
                {
                  label: `AI assigned ${truck.id} + ${driver.name} (match ${truck.score + driver.score}%)`,
                  time: nowStamp(),
                  by: "Dispatch AI",
                },
              ],
            }
          : j
      )
    );
    setAiModal(null);
  }

  /* ── status pipeline ── */
  function advance(job) {
    const idx = STATUSES.indexOf(job.status);
    const next = STATUSES[idx + 1];
    if (!next) return;

    if (next === "Delivered") {
      setSignJob(job);
      return;
    }
    if (next === "Installation") return; // handled by handoff button
    applyStatus(job.id, next, `${next} phase started`);
  }

  function applyStatus(jobId, next, label, extra = {}) {
    setJobs((js) =>
      js.map((j) =>
        j.id === jobId
          ? {
              ...j,
              ...extra,
              status: next,
              progress: next === "Delivered" ? 100 : j.progress,
              timeline: [...j.timeline, { label, time: nowStamp(), by: extra.by || "Driver App" }],
            }
          : j
      )
    );
  }

  function completeSignature(dataUrl, name) {
    const job = signJob;
    applyStatus(job.id, "Delivered", `Delivered · e-signature captured (${name})`, {
      signature: dataUrl,
      signedBy: name,
    });
    setSignJob(null);
    /* driver + truck return to warehouse automatically */
    setTrucks((ts) => ts.map((t) => (t.id === job.truck ? { ...t, status: "Returning" } : t)));
    setDrivers((ds) => ds.map((d) => (d.id === job.driver ? { ...d, status: "Returning" } : d)));
    setTimeout(() => {
      setTrucks((ts) =>
        ts.map((t) =>
          t.id === job.truck ? { ...t, status: "Available", location: "Warehouse A · Pune" } : t
        )
      );
      setDrivers((ds) => ds.map((d) => (d.id === job.driver ? { ...d, status: "Available" } : d)));
      setJobs((js) =>
        js.map((j) =>
          j.id === job.id
            ? {
                ...j,
                timeline: [
                  ...j.timeline,
                  { label: "Truck & driver returned to warehouse", time: nowStamp(), by: "Telematics" },
                ],
              }
            : j
        )
      );
    }, 6000);
  }

  function handoffToInstall(job) {
    const team = teams.find((t) => t.status === "Available") || teams[0];
    setTeams((ts) => ts.map((t) => (t.id === team.id ? { ...t, status: "On Site" } : t)));
    applyStatus(job.id, "Installation", `Handed over to ${team.name} for installation`, {
      installTeam: team.id,
      by: "Dispatch AI",
    });
  }

  function toggleCheck(jobId, i) {
    setJobs((js) =>
      js.map((j) =>
        j.id === jobId
          ? { ...j, checklist: j.checklist.map((c, k) => (k === i ? !c : c)) }
          : j
      )
    );
  }

  function completeInstall(job) {
    setTeams((ts) => ts.map((t) => (t.id === job.installTeam ? { ...t, status: "Available" } : t)));
    applyStatus(job.id, "Completed", "Installation completed · QA passed · Job closed", {
      by: teams.find((t) => t.id === job.installTeam)?.name || "Install Team",
    });
  }

  /* ── PDF generation ── */
  async function generatePDF(job) {
    const { jsPDF } = await import("jspdf");
    const doc = new jsPDF();
    const truck = trucks.find((t) => t.id === job.truck);
    const driver = drivers.find((d) => d.id === job.driver);

    doc.setFillColor(6, 9, 19);
    doc.rect(0, 0, 210, 40, "F");
    doc.setTextColor(34, 211, 238);
    doc.setFontSize(20);
    doc.setFont("helvetica", "bold");
    doc.text("MedLogix ERP", 14, 18);
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(11);
    doc.setFont("helvetica", "normal");
    doc.text("Proof of Delivery & Job Report", 14, 27);
    doc.setFontSize(9);
    doc.setTextColor(148, 163, 184);
    doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 34);

    doc.setTextColor(15, 23, 42);
    let y = 54;
    const row = (k, v) => {
      doc.setFont("helvetica", "bold");
      doc.text(k, 14, y);
      doc.setFont("helvetica", "normal");
      doc.text(String(v ?? "—"), 70, y);
      y += 8;
    };
    doc.setFontSize(11);
    row("Job ID", job.id);
    row("Equipment", job.machine);
    row("Destination", job.hospital);
    row("Distance", `${job.km} km`);
    row("Priority", job.priority);
    row("Status", job.status);
    row("Truck", truck ? `${truck.id} · ${truck.plate}` : job.truck);
    row("Driver", driver ? `${driver.name} (${driver.id})` : job.driver);
    row("Created", job.createdAt);

    y += 4;
    doc.setFont("helvetica", "bold");
    doc.text("Timeline", 14, y);
    y += 7;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.5);
    job.timeline.forEach((t) => {
      doc.text(`•  ${t.time}  —  ${t.label}  [${t.by}]`, 16, y);
      y += 6;
    });

    if (job.signature) {
      y += 6;
      doc.setFontSize(11);
      doc.setFont("helvetica", "bold");
      doc.text("Customer e-Signature", 14, y);
      y += 4;
      doc.setDrawColor(34, 211, 238);
      doc.roundedRect(14, y, 90, 34, 2, 2);
      doc.addImage(job.signature, "PNG", 16, y + 2, 86, 30);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.text(`Signed by: ${job.signedBy}`, 110, y + 18);
    }

    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text("Auto-generated by MedLogix AI Dispatch Engine — demo document", 14, 288);
    doc.save(`${job.id}-delivery-report.pdf`);
  }

  /* ────────────── render helpers ────────────── */

  const nav = [
    { id: "overview", label: "Command Center", icon: LayoutDashboard },
    { id: "jobs", label: "Jobs & Dispatch", icon: PackagePlus },
    { id: "tracking", label: "Live Tracking", icon: Radar },
    { id: "fleet", label: "Fleet", icon: Truck },
    { id: "drivers", label: "Drivers", icon: Users },
    { id: "install", label: "Installation", icon: Wrench },
  ];

  const kTrucks = useCountUp(availableTrucks);
  const kDrivers = useCountUp(availableDrivers);
  const kActive = useCountUp(activeJobs.length);
  const kDone = useCountUp(jobs.filter((j) => j.status === "Completed").length + 26);

  return (
    <div className="bg-grid relative min-h-screen">
      {/* ambient glows */}
      <div className="pointer-events-none fixed -top-40 left-1/4 h-96 w-96 rounded-full bg-cyan-500/10 blur-[120px]" />
      <div className="pointer-events-none fixed bottom-0 right-0 h-96 w-96 rounded-full bg-violet-500/10 blur-[120px]" />

      <div className="relative z-10 flex min-h-screen">
        {/* ── sidebar ── */}
        <aside className="glass sticky top-0 flex h-screen w-60 flex-col border-r border-line p-4">
          <div className="mb-8 flex items-center gap-2.5 px-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 to-violet-600 shadow-glow">
              <Zap size={18} className="text-white" />
            </div>
            <div>
              <div className="text-sm font-extrabold tracking-tight text-white">MedLogix</div>
              <div className="text-[10px] font-medium uppercase tracking-widest text-cyan-400">
                Autonomous ERP
              </div>
            </div>
          </div>

          <nav className="flex-1 space-y-1">
            {nav.map((n) => (
              <button
                key={n.id}
                onClick={() => setTab(n.id)}
                className={`group relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                  tab === n.id
                    ? "bg-gradient-to-r from-cyan-500/15 to-violet-500/10 text-white"
                    : "text-slate-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                {tab === n.id && (
                  <motion.div
                    layoutId="nav-glow"
                    className="absolute inset-y-1 left-0 w-0.5 rounded-full bg-gradient-to-b from-cyan-400 to-violet-500"
                  />
                )}
                <n.icon size={17} className={tab === n.id ? "text-cyan-400" : ""} />
                {n.label}
              </button>
            ))}
          </nav>

          <div className="glass rounded-xl p-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-white">
              <BrainCircuit size={14} className="text-violet-400" />
              AI Dispatch Engine
            </div>
            <div className="mt-2 h-0.5 w-full rounded-full bg-white/5">
              <div className="shimmer-line h-full w-full rounded-full" />
            </div>
            <div className="mt-2 flex items-center gap-1.5 text-[10px] text-emerald-400">
              <span className="relative flex h-1.5 w-1.5">
                <span className="ping-dot absolute inline-flex h-full w-full rounded-full bg-emerald-400" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
              </span>
              ONLINE · auto-assigning
            </div>
          </div>
        </aside>

        {/* ── main ── */}
        <main className="flex-1 overflow-x-hidden p-6 lg:p-8">
          {/* topbar */}
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-white">
                {nav.find((n) => n.id === tab)?.label}
              </h1>
              <p className="text-xs text-slate-400">
                MRI logistics · warehouse → hospital · fully automated pipeline
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="glass flex items-center gap-2 rounded-xl px-3 py-2 text-xs text-slate-300">
                <Signal size={13} className="text-emerald-400" />
                All systems nominal
              </div>
              <div className="glass rounded-xl px-3 py-2 font-mono text-xs text-cyan-300">
                {clock || "--:--:--"}
              </div>
              <button
                onClick={() => setNewJobOpen(true)}
                className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-600 px-4 py-2 text-sm font-bold text-white shadow-glow transition-transform hover:scale-[1.03] active:scale-95"
              >
                <PackagePlus size={16} /> New Job
              </button>
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={tab}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              {/* ═══════════ OVERVIEW ═══════════ */}
              {tab === "overview" && (
                <div className="space-y-6">
                  <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
                    {[
                      { label: "Trucks Ready", value: kTrucks, icon: Truck, tone: "from-cyan-500/20", accent: "text-cyan-400" },
                      { label: "Drivers Ready", value: kDrivers, icon: Users, tone: "from-violet-500/20", accent: "text-violet-400" },
                      { label: "Active Jobs", value: kActive, icon: Gauge, tone: "from-amber-500/20", accent: "text-amber-400" },
                      { label: "Deliveries YTD", value: kDone, icon: BadgeCheck, tone: "from-emerald-500/20", accent: "text-emerald-400" },
                    ].map((s, i) => (
                      <motion.div
                        key={s.label}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.08 }}
                        className={`glass glass-hover rounded-2xl bg-gradient-to-br ${s.tone} to-transparent p-5`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
                            {s.label}
                          </span>
                          <s.icon size={18} className={s.accent} />
                        </div>
                        <div className="mt-2 text-3xl font-extrabold text-white">{s.value}</div>
                      </motion.div>
                    ))}
                  </div>

                  <div className="grid gap-6 xl:grid-cols-5">
                    <div className="glass rounded-2xl p-5 xl:col-span-3">
                      <div className="mb-4 flex items-center justify-between">
                        <h3 className="text-sm font-bold text-white">MRI Deliveries — 6 months</h3>
                        <Badge tone="In Transit">+31% vs last period</Badge>
                      </div>
                      <div className="h-56">
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={chartData}>
                            <defs>
                              <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#22d3ee" stopOpacity={0.5} />
                                <stop offset="100%" stopColor="#22d3ee" stopOpacity={0} />
                              </linearGradient>
                            </defs>
                            <CartesianGrid stroke="rgba(148,163,184,0.08)" vertical={false} />
                            <XAxis dataKey="m" stroke="#475569" fontSize={11} tickLine={false} axisLine={false} />
                            <Tooltip
                              contentStyle={{
                                background: "#0b1120", border: "1px solid rgba(148,163,184,0.2)",
                                borderRadius: 12, fontSize: 12,
                              }}
                            />
                            <Area type="monotone" dataKey="v" stroke="#22d3ee" strokeWidth={2.5} fill="url(#g1)" />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    <div className="glass rounded-2xl p-5 xl:col-span-2">
                      <h3 className="mb-4 text-sm font-bold text-white">Live Pipeline</h3>
                      <div className="space-y-3">
                        {activeJobs.length === 0 && (
                          <p className="text-sm text-slate-500">No active jobs — create one to watch the AI dispatch.</p>
                        )}
                        {activeJobs.slice(0, 5).map((j) => (
                          <button
                            key={j.id}
                            onClick={() => setDetailJob(j.id)}
                            className="glass-hover flex w-full items-center justify-between rounded-xl border border-line bg-black/20 p-3 text-left"
                          >
                            <div>
                              <div className="text-sm font-semibold text-white">{j.id}</div>
                              <div className="text-xs text-slate-400">{j.hospital}</div>
                            </div>
                            <Badge tone={j.status}>{j.status}</Badge>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* ═══════════ JOBS ═══════════ */}
              {tab === "jobs" && (
                <div className="space-y-3">
                  {jobs.map((j, i) => {
                    const driver = drivers.find((d) => d.id === j.driver);
                    return (
                      <motion.div
                        key={j.id}
                        initial={{ opacity: 0, x: -16 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.05 }}
                        className="glass glass-hover rounded-2xl p-5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-4">
                          <div className="min-w-52">
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-sm font-bold text-cyan-300">{j.id}</span>
                              <Badge tone={j.status}>{j.status}</Badge>
                              {j.priority === "Urgent" && <Badge tone="Maintenance">URGENT</Badge>}
                            </div>
                            <div className="mt-1 text-sm font-semibold text-white">{j.machine}</div>
                            <div className="flex items-center gap-1 text-xs text-slate-400">
                              <Building2 size={12} /> {j.hospital} · {j.km} km
                            </div>
                          </div>

                          <div className="flex items-center gap-6 text-xs">
                            <div>
                              <div className="text-slate-500">Truck</div>
                              <div className="font-semibold text-white">{j.truck || "—"}</div>
                            </div>
                            <div>
                              <div className="text-slate-500">Driver</div>
                              <div className="font-semibold text-white">{driver?.name || "—"}</div>
                            </div>
                            <div>
                              <div className="text-slate-500">Created</div>
                              <div className="font-semibold text-white">{j.createdAt}</div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            {j.signature && (
                              <button
                                onClick={() => generatePDF(j)}
                                className="flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20"
                              >
                                <FileDown size={14} /> POD PDF
                              </button>
                            )}
                            <button
                              onClick={() => setDetailJob(j.id)}
                              className="flex items-center gap-1 rounded-lg border border-line px-3 py-2 text-xs font-semibold text-slate-200 hover:border-cyan-500/50 hover:text-cyan-300"
                            >
                              Details <ChevronRight size={14} />
                            </button>
                          </div>
                        </div>

                        {/* pipeline stepper */}
                        <div className="mt-4 flex items-center gap-1">
                          {STATUSES.map((s, si) => {
                            const done = STATUSES.indexOf(j.status) >= si;
                            return (
                              <div key={s} className="flex flex-1 items-center gap-1">
                                <div
                                  className={`h-1.5 flex-1 rounded-full transition-all duration-700 ${
                                    done ? "bg-gradient-to-r from-cyan-500 to-violet-500" : "bg-white/5"
                                  }`}
                                />
                              </div>
                            );
                          })}
                        </div>
                        <div className="mt-1 flex justify-between text-[9px] uppercase tracking-wider text-slate-500">
                          <span>Created</span><span>Transit</span><span>Delivered</span><span>Completed</span>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}

              {/* ═══════════ TRACKING ═══════════ */}
              {tab === "tracking" && (
                <div className="glass rounded-2xl p-6">
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="text-sm font-bold text-white">Fleet Telemetry — live routes</h3>
                    <Badge tone="Available">GPS uplink · 2s refresh</Badge>
                  </div>
                  <div className="relative overflow-hidden rounded-xl border border-line bg-black/40">
                    <svg viewBox="0 0 800 380" className="w-full">
                      <defs>
                        <linearGradient id="route" x1="0" y1="0" x2="1" y2="0">
                          <stop offset="0%" stopColor="#22d3ee" />
                          <stop offset="100%" stopColor="#8b5cf6" />
                        </linearGradient>
                      </defs>
                      {/* grid */}
                      {Array.from({ length: 19 }).map((_, i) => (
                        <line key={`v${i}`} x1={i * 44} y1="0" x2={i * 44} y2="380" stroke="rgba(148,163,184,0.06)" />
                      ))}
                      {Array.from({ length: 9 }).map((_, i) => (
                        <line key={`h${i}`} x1="0" y1={i * 44} x2="800" y2={i * 44} stroke="rgba(148,163,184,0.06)" />
                      ))}

                      {/* warehouse */}
                      <g transform="translate(70,300)">
                        <circle r="26" fill="rgba(34,211,238,0.08)" />
                        <circle r="8" fill="#22d3ee" />
                        <text x="0" y="46" textAnchor="middle" fill="#94a3b8" fontSize="11" fontFamily="monospace">
                          WAREHOUSE A
                        </text>
                      </g>
                      {/* hospital */}
                      <g transform="translate(710,80)">
                        <circle r="26" fill="rgba(139,92,246,0.1)" />
                        <circle r="8" fill="#8b5cf6" />
                        <text x="0" y="46" textAnchor="middle" fill="#94a3b8" fontSize="11" fontFamily="monospace">
                          HOSPITAL
                        </text>
                      </g>

                      {/* route */}
                      <path
                        id="mainRoute"
                        d="M 70 300 C 220 300, 260 190, 400 190 S 590 80, 710 80"
                        fill="none"
                        stroke="url(#route)"
                        strokeWidth="2.5"
                        className="route-dash"
                        opacity="0.85"
                      />

                      {/* moving trucks for in-transit jobs */}
                      {jobs.filter((j) => j.status === "In Transit").map((j, i) => (
                        <g key={j.id}>
                          <circle r={10 + i * 2} fill="rgba(34,211,238,0.15)">
                            <animateMotion
                              dur={`${9 + i * 3}s`}
                              repeatCount="indefinite"
                              path="M 70 300 C 220 300, 260 190, 400 190 S 590 80, 710 80"
                            />
                          </circle>
                          <circle r="5" fill="#22d3ee">
                            <animateMotion
                              dur={`${9 + i * 3}s`}
                              repeatCount="indefinite"
                              path="M 70 300 C 220 300, 260 190, 400 190 S 590 80, 710 80"
                            />
                          </circle>
                        </g>
                      ))}
                      {jobs.filter((j) => j.status === "In Transit").length === 0 && (
                        <text x="400" y="200" textAnchor="middle" fill="#475569" fontSize="13">
                          No trucks in transit — dispatch a job to see live movement
                        </text>
                      )}
                    </svg>
                  </div>

                  <div className="mt-4 grid gap-3 md:grid-cols-3">
                    {jobs
                      .filter((j) => ["Loading", "In Transit", "Delivered"].includes(j.status))
                      .slice(0, 3)
                      .map((j) => (
                        <div key={j.id} className="glass rounded-xl p-4">
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-xs font-bold text-cyan-300">{j.id}</span>
                            <Badge tone={j.status}>{j.status}</Badge>
                          </div>
                          <div className="mt-2 text-xs text-slate-400">{j.hospital}</div>
                          <div className="mt-3 h-1.5 w-full rounded-full bg-white/5">
                            <motion.div
                              className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-violet-500"
                              animate={{ width: `${j.progress}%` }}
                              transition={{ duration: 0.8 }}
                            />
                          </div>
                          <div className="mt-1.5 flex justify-between text-[10px] text-slate-500">
                            <span>{Math.round(j.progress)}% of route</span>
                            <span>ETA {Math.max(1, Math.round((100 - j.progress) / 12))}h</span>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              )}

              {/* ═══════════ FLEET ═══════════ */}
              {tab === "fleet" && (
                <div className="grid gap-4 md:grid-cols-2">
                  {trucks.map((t, i) => (
                    <motion.div
                      key={t.id}
                      initial={{ opacity: 0, scale: 0.96 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: i * 0.06 }}
                      className="glass glass-hover rounded-2xl p-5"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-500/10">
                            <Truck size={20} className="text-cyan-400" />
                          </div>
                          <div>
                            <div className="font-mono text-sm font-bold text-white">{t.id}</div>
                            <div className="text-xs text-slate-400">{t.plate}</div>
                          </div>
                        </div>
                        <Badge tone={t.status}>{t.status}</Badge>
                      </div>
                      <div className="mt-3 text-sm text-slate-300">{t.model}</div>
                      <div className="mt-2 flex items-center gap-4 text-xs text-slate-400">
                        <span>Capacity {t.capacity}</span>
                        {t.climate && (
                          <span className="flex items-center gap-1 text-cyan-300">
                            <ShieldCheck size={12} /> Climate controlled
                          </span>
                        )}
                      </div>
                      <div className="mt-3 flex items-center gap-1 text-xs text-slate-400">
                        <MapPin size={12} /> {t.location}
                      </div>
                      <div className="mt-3">
                        <div className="mb-1 flex justify-between text-[10px] text-slate-500">
                          <span>Vehicle health</span><span>{t.health}%</span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-white/5">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${t.health}%` }}
                            transition={{ duration: 1, delay: 0.3 }}
                            className={`h-full rounded-full ${
                              t.health > 80 ? "bg-emerald-500" : t.health > 60 ? "bg-amber-500" : "bg-rose-500"
                            }`}
                          />
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}

              {/* ═══════════ DRIVERS ═══════════ */}
              {tab === "drivers" && (
                <div className="grid gap-4 md:grid-cols-2">
                  {drivers.map((d, i) => (
                    <motion.div
                      key={d.id}
                      initial={{ opacity: 0, scale: 0.96 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: i * 0.06 }}
                      className="glass glass-hover rounded-2xl p-5"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-cyan-500/30 to-violet-500/30 text-sm font-bold text-white">
                            {d.name.split(" ").map((x) => x[0]).join("")}
                          </div>
                          <div>
                            <div className="text-sm font-bold text-white">{d.name}</div>
                            <div className="font-mono text-xs text-slate-400">{d.id} · {d.phone}</div>
                          </div>
                        </div>
                        <Badge tone={d.status}>{d.status}</Badge>
                      </div>
                      <div className="mt-3 flex items-center gap-4 text-xs">
                        <span className="flex items-center gap-1 text-amber-300">
                          <Star size={13} fill="currentColor" /> {d.rating}
                        </span>
                        <span className="text-slate-400">{d.trips} trips completed</span>
                      </div>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {d.cert.map((c) => (
                          <span
                            key={c}
                            className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                              c === "MRI Handling"
                                ? "border-violet-500/40 bg-violet-500/10 text-violet-300"
                                : "border-line bg-white/5 text-slate-300"
                            }`}
                          >
                            {c}
                          </span>
                        ))}
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}

              {/* ═══════════ INSTALLATION ═══════════ */}
              {tab === "install" && (
                <div className="space-y-6">
                  <div className="grid gap-4 md:grid-cols-2">
                    {teams.map((t) => (
                      <div key={t.id} className="glass rounded-2xl p-5">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500/10">
                              <Wrench size={18} className="text-orange-400" />
                            </div>
                            <div>
                              <div className="text-sm font-bold text-white">{t.name}</div>
                              <div className="text-xs text-slate-400">Lead: {t.lead} · {t.members} engineers</div>
                            </div>
                          </div>
                          <Badge tone={t.status === "On Site" ? "In Transit" : t.status}>{t.status}</Badge>
                        </div>
                      </div>
                    ))}
                  </div>

                  {jobs.filter((j) => j.status === "Installation").length === 0 ? (
                    <div className="glass rounded-2xl p-10 text-center text-sm text-slate-500">
                      No installations in progress. Once a delivery is signed, hand the job over to the
                      installation team from the job detail panel.
                    </div>
                  ) : (
                    jobs
                      .filter((j) => j.status === "Installation")
                      .map((j) => {
                        const doneCount = j.checklist.filter(Boolean).length;
                        const allDone = doneCount === INSTALL_CHECKLIST.length;
                        return (
                          <div key={j.id} className="glass rounded-2xl p-6">
                            <div className="mb-4 flex items-center justify-between">
                              <div>
                                <span className="font-mono text-sm font-bold text-cyan-300">{j.id}</span>
                                <span className="ml-3 text-sm font-semibold text-white">{j.machine}</span>
                                <div className="mt-1 text-xs text-slate-400">{j.hospital} · {teams.find((t) => t.id === j.installTeam)?.name}</div>
                              </div>
                              <div className="text-right">
                                <div className="text-2xl font-extrabold text-white">
                                  {Math.round((doneCount / INSTALL_CHECKLIST.length) * 100)}%
                                </div>
                                <div className="text-[10px] uppercase tracking-wider text-slate-500">complete</div>
                              </div>
                            </div>
                            <div className="grid gap-2 md:grid-cols-2">
                              {INSTALL_CHECKLIST.map((item, ci) => (
                                <button
                                  key={item}
                                  onClick={() => toggleCheck(j.id, ci)}
                                  className={`flex items-center gap-2.5 rounded-xl border p-3 text-left text-sm transition-all ${
                                    j.checklist[ci]
                                      ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-200"
                                      : "border-line bg-black/20 text-slate-300 hover:border-cyan-500/40"
                                  }`}
                                >
                                  {j.checklist[ci] ? (
                                    <CheckCircle2 size={17} className="shrink-0 text-emerald-400" />
                                  ) : (
                                    <Circle size={17} className="shrink-0 text-slate-600" />
                                  )}
                                  {item}
                                </button>
                              ))}
                            </div>
                            <div className="mt-4 flex justify-end">
                              <button
                                disabled={!allDone}
                                onClick={() => completeInstall(j)}
                                className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 px-5 py-2.5 text-sm font-bold text-white shadow-glow disabled:opacity-30"
                              >
                                <BadgeCheck size={16} /> Close Job — Installation Complete
                              </button>
                            </div>
                          </div>
                        );
                      })
                  )}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* ══════════ NEW JOB MODAL ══════════ */}
      <NewJobModal open={newJobOpen} onClose={() => setNewJobOpen(false)} onCreate={createJob} />

      {/* ══════════ AI ASSIGNMENT MODAL ══════════ */}
      <Modal
        open={!!aiModal}
        onClose={() => {}}
        title="AI Dispatch Engine"
        icon={<BrainCircuit size={18} className="text-violet-400" />}
        wide
      >
        {aiModal && (
          <div className="space-y-4">
            {[
              "Scanning fleet availability & vehicle health…",
              "Matching driver certifications (MRI Handling required)…",
              "Optimizing route, load & climate requirements…",
              "Optimal assignment found",
            ].map((step, i) => (
              <motion.div
                key={step}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: aiModal.phase > i ? 1 : 0.25, x: 0 }}
                className="flex items-center gap-3 text-sm"
              >
                {aiModal.phase > i ? (
                  <CheckCircle2 size={16} className="text-emerald-400" />
                ) : aiModal.phase === i ? (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                    className="h-4 w-4 rounded-full border-2 border-cyan-400 border-t-transparent"
                  />
                ) : (
                  <Circle size={16} className="text-slate-600" />
                )}
                <span className={aiModal.phase > i ? "text-white" : "text-slate-400"}>{step}</span>
              </motion.div>
            ))}

            <AnimatePresence>
              {aiModal.phase >= 4 && (
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-3"
                >
                  <div className="grid gap-3 md:grid-cols-2">
                    <div className="rounded-xl border border-cyan-500/40 bg-cyan-500/5 p-4">
                      <div className="text-[10px] uppercase tracking-widest text-cyan-400">Selected Truck</div>
                      {aiModal.picks.truckPicks[0] ? (
                        <>
                          <div className="mt-1 font-mono text-lg font-bold text-white">
                            {aiModal.picks.truckPicks[0].id}
                          </div>
                          <div className="text-xs text-slate-400">{aiModal.picks.truckPicks[0].model}</div>
                          <div className="mt-2 text-xs text-cyan-300">
                            Match score: {aiModal.picks.truckPicks[0].score}/100
                          </div>
                        </>
                      ) : (
                        <div className="mt-2 text-sm text-rose-300">No trucks available</div>
                      )}
                    </div>
                    <div className="rounded-xl border border-violet-500/40 bg-violet-500/5 p-4">
                      <div className="text-[10px] uppercase tracking-widest text-violet-400">Selected Driver</div>
                      {aiModal.picks.driverPicks[0] ? (
                        <>
                          <div className="mt-1 text-lg font-bold text-white">
                            {aiModal.picks.driverPicks[0].name}
                          </div>
                          <div className="text-xs text-slate-400">
                            ★ {aiModal.picks.driverPicks[0].rating} · MRI certified
                          </div>
                          <div className="mt-2 text-xs text-violet-300">
                            Match score: {aiModal.picks.driverPicks[0].score}/100
                          </div>
                        </>
                      ) : (
                        <div className="mt-2 text-sm text-rose-300">No drivers available</div>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={confirmAssignment}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-600 py-3 text-sm font-bold text-white shadow-glow"
                  >
                    <Sparkles size={16} /> Confirm & Dispatch
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </Modal>

      {/* ══════════ SIGNATURE MODAL ══════════ */}
      <Modal
        open={!!signJob}
        onClose={() => setSignJob(null)}
        title={`Customer e-Signature · ${signJob?.id || ""}`}
        icon={<PenLine size={18} className="text-cyan-400" />}
      >
        {signJob && (
          <SignaturePad
            onCancel={() => setSignJob(null)}
            onSave={completeSignature}
          />
        )}
      </Modal>

      {/* ══════════ JOB DETAIL DRAWER ══════════ */}
      <AnimatePresence>
        {detailJob && (() => {
          const j = jobs.find((x) => x.id === detailJob);
          if (!j) return null;
          const idx = STATUSES.indexOf(j.status);
          const driver = drivers.find((d) => d.id === j.driver);
          const truck = trucks.find((t) => t.id === j.truck);
          return (
            <motion.div
              className="fixed inset-0 z-40 flex justify-end bg-black/60 backdrop-blur-sm"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setDetailJob(null)}
            >
              <motion.div
                onClick={(e) => e.stopPropagation()}
                className="glass h-full w-full max-w-md overflow-y-auto border-l border-line p-6"
                initial={{ x: 420 }} animate={{ x: 0 }} exit={{ x: 420 }}
                transition={{ type: "spring", stiffness: 260, damping: 28 }}
              >
                <div className="mb-5 flex items-center justify-between">
                  <div>
                    <div className="font-mono text-lg font-bold text-cyan-300">{j.id}</div>
                    <Badge tone={j.status}>{j.status}</Badge>
                  </div>
                  <button onClick={() => setDetailJob(null)} className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white">
                    <X size={18} />
                  </button>
                </div>

                <div className="glass mb-4 rounded-xl p-4 text-sm">
                  <div className="font-semibold text-white">{j.machine}</div>
                  <div className="mt-1 flex items-center gap-1 text-xs text-slate-400">
                    <Warehouse size={12} /> Warehouse A <ArrowRight size={11} /> <Building2 size={12} /> {j.hospital}
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <div className="text-slate-500">Truck</div>
                      <div className="font-semibold text-white">{truck ? `${truck.id} · ${truck.plate}` : "—"}</div>
                    </div>
                    <div>
                      <div className="text-slate-500">Driver</div>
                      <div className="font-semibold text-white">{driver?.name || "—"}</div>
                    </div>
                    <div>
                      <div className="text-slate-500">Distance</div>
                      <div className="font-semibold text-white">{j.km} km</div>
                    </div>
                    <div>
                      <div className="text-slate-500">Priority</div>
                      <div className="font-semibold text-white">{j.priority}</div>
                    </div>
                  </div>
                </div>

                {/* actions */}
                <div className="mb-5 space-y-2">
                  {["AI Assigned", "Loading", "In Transit"].includes(j.status) && (
                    <button
                      onClick={() => advance(j)}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-600 py-2.5 text-sm font-bold text-white shadow-glow"
                    >
                      {j.status === "In Transit" ? (
                        <><PenLine size={15} /> Arrived — Capture e-Signature</>
                      ) : (
                        <><ChevronRight size={15} /> Advance to {STATUSES[idx + 1]}</>
                      )}
                    </button>
                  )}
                  {j.status === "Delivered" && (
                    <button
                      onClick={() => handoffToInstall(j)}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 py-2.5 text-sm font-bold text-white"
                    >
                      <Wrench size={15} /> Hand over to Installation Team
                    </button>
                  )}
                  {j.signature && (
                    <button
                      onClick={() => generatePDF(j)}
                      className="flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 py-2.5 text-sm font-semibold text-emerald-300 hover:bg-emerald-500/20"
                    >
                      <FileDown size={15} /> Download Proof-of-Delivery PDF
                    </button>
                  )}
                </div>

                {/* signature preview */}
                {j.signature && (
                  <div className="mb-5 rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-3">
                    <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
                      <BadgeCheck size={14} /> Signed by {j.signedBy}
                    </div>
                    <img src={j.signature} alt="signature" className="h-20 rounded-lg bg-black/40" />
                  </div>
                )}

                {/* timeline */}
                <h4 className="mb-3 text-xs font-bold uppercase tracking-widest text-slate-400">
                  Automated Timeline
                </h4>
                <div className="space-y-0">
                  {j.timeline.map((t, ti) => (
                    <motion.div
                      key={ti}
                      initial={{ opacity: 0, x: 12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: ti * 0.06 }}
                      className="relative flex gap-3 pb-5 pl-1"
                    >
                      <div className="flex flex-col items-center">
                        <div className="mt-1 h-2.5 w-2.5 rounded-full bg-gradient-to-br from-cyan-400 to-violet-500 shadow-glow" />
                        {ti < j.timeline.length - 1 && <div className="w-px flex-1 bg-line" />}
                      </div>
                      <div>
                        <div className="text-sm text-white">{t.label}</div>
                        <div className="flex items-center gap-2 text-[11px] text-slate-500">
                          <Clock size={10} /> {t.time} · {t.by}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            </motion.div>
          );
        })()}
      </AnimatePresence>
    </div>
  );
}

/* ────────────────────────── new job modal ────────────────────────── */

function NewJobModal({ open, onClose, onCreate }) {
  const [machine, setMachine] = useState(MACHINES[0]);
  const [hospital, setHospital] = useState(HOSPITALS[0].name);
  const [priority, setPriority] = useState("Standard");

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Create Delivery Job"
      icon={<PackagePlus size={18} className="text-cyan-400" />}
    >
      <div className="space-y-4">
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">
            MRI Machine
          </label>
          <select
            value={machine}
            onChange={(e) => setMachine(e.target.value)}
            className="w-full rounded-lg border border-line bg-black/40 px-3 py-2.5 text-sm text-white focus:border-neon/60"
          >
            {MACHINES.map((m) => <option key={m}>{m}</option>)}
          </select>
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">
            Destination Hospital
          </label>
          <select
            value={hospital}
            onChange={(e) => setHospital(e.target.value)}
            className="w-full rounded-lg border border-line bg-black/40 px-3 py-2.5 text-sm text-white focus:border-neon/60"
          >
            {HOSPITALS.map((h) => (
              <option key={h.name} value={h.name}>{h.name} — {h.km} km</option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">
            Priority
          </label>
          <div className="flex gap-2">
            {["Standard", "Urgent"].map((p) => (
              <button
                key={p}
                onClick={() => setPriority(p)}
                className={`flex-1 rounded-lg border py-2.5 text-sm font-semibold transition-all ${
                  priority === p
                    ? p === "Urgent"
                      ? "border-rose-500/60 bg-rose-500/15 text-rose-300"
                      : "border-cyan-500/60 bg-cyan-500/15 text-cyan-300"
                    : "border-line bg-black/20 text-slate-400 hover:text-white"
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>
        <button
          onClick={() => onCreate({ machine, hospital, priority })}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-600 py-3 text-sm font-bold text-white shadow-glow transition-transform hover:scale-[1.01] active:scale-95"
        >
          <Sparkles size={16} /> Create & Auto-Assign with AI
        </button>
        <p className="text-center text-[11px] text-slate-500">
          The AI engine will instantly match the best available truck & certified driver.
        </p>
      </div>
    </Modal>
  );
}
