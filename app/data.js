// ─── Seed data for the MedLogix ERP demo ────────────────────────────────────

export const STATUSES = [
  "Created",
  "AI Assigned",
  "Loading",
  "In Transit",
  "Delivered",
  "Installation",
  "Completed",
];

export const TRUCKS = [
  {
    id: "TRK-01",
    plate: "MH-04-AK-9012",
    model: "Volvo FH16 · Air-Ride Trailer",
    capacity: "18 t",
    climate: true,
    status: "Available",
    location: "Warehouse A · Pune",
    health: 96,
  },
  {
    id: "TRK-02",
    plate: "MH-12-CV-3341",
    model: "Scania R500 · Hydraulic Lift",
    capacity: "22 t",
    climate: true,
    status: "Available",
    location: "Warehouse A · Pune",
    health: 91,
  },
  {
    id: "TRK-03",
    plate: "KA-01-MX-7788",
    model: "MAN TGX · Shock-Dampened Bed",
    capacity: "16 t",
    climate: false,
    status: "Available",
    location: "Warehouse B · Bengaluru",
    health: 88,
  },
  {
    id: "TRK-04",
    plate: "MH-14-QP-5620",
    model: "Volvo FM · Air-Ride Trailer",
    capacity: "20 t",
    climate: true,
    status: "Maintenance",
    location: "Service Bay 2",
    health: 54,
  },
];

export const DRIVERS = [
  {
    id: "DRV-01",
    name: "Rajesh Kumar",
    rating: 4.9,
    trips: 342,
    cert: ["MRI Handling", "Hazmat", "Crane Ops"],
    status: "Available",
    phone: "+91 98220 11223",
  },
  {
    id: "DRV-02",
    name: "Amit Sharma",
    rating: 4.7,
    trips: 289,
    cert: ["MRI Handling", "Heavy Cargo"],
    status: "Available",
    phone: "+91 98450 44556",
  },
  {
    id: "DRV-03",
    name: "Suresh Patil",
    rating: 4.5,
    trips: 198,
    cert: ["Heavy Cargo"],
    status: "Available",
    phone: "+91 99230 77889",
  },
  {
    id: "DRV-04",
    name: "Vikram Singh",
    rating: 4.8,
    trips: 415,
    cert: ["MRI Handling", "Hazmat"],
    status: "On Leave",
    phone: "+91 98670 33445",
  },
];

export const INSTALL_TEAMS = [
  { id: "INST-A", name: "Team Alpha", lead: "Dr. Neha Joshi", members: 4, status: "Available" },
  { id: "INST-B", name: "Team Bravo", lead: "Karan Mehta", members: 3, status: "Available" },
];

export const INSTALL_CHECKLIST = [
  "Site power & shielding verified",
  "Machine unpacked & inspected",
  "Cryogen levels checked",
  "Magnet positioned & anchored",
  "Calibration & QA scan complete",
  "Hospital staff training done",
];

export const MACHINES = [
  "Siemens MAGNETOM Vida 3T",
  "GE SIGNA Hero 3T",
  "Philips Ingenia Ambition 1.5T",
  "Canon Vantage Orian 1.5T",
];

export const HOSPITALS = [
  { name: "Apollo Hospital, Mumbai", km: 148 },
  { name: "Fortis Hospital, Bengaluru", km: 62 },
  { name: "AIIMS, Delhi", km: 1430 },
  { name: "Manipal Hospital, Pune", km: 18 },
];

export const SEED_JOBS = [
  {
    id: "JOB-1042",
    machine: "Philips Ingenia Ambition 1.5T",
    hospital: "Manipal Hospital, Pune",
    km: 18,
    priority: "Standard",
    status: "Completed",
    truck: "TRK-02",
    driver: "DRV-02",
    installTeam: "INST-B",
    createdAt: "Aug 08, 09:14",
    signature: null,
    signedBy: "Dr. A. Deshmukh",
    checklist: [true, true, true, true, true, true],
    progress: 100,
    timeline: [
      { label: "Job created", time: "Aug 08 · 09:14", by: "Ops Console" },
      { label: "AI assigned TRK-02 + Amit Sharma", time: "Aug 08 · 09:14", by: "Dispatch AI" },
      { label: "Loading complete", time: "Aug 08 · 11:02", by: "Warehouse A" },
      { label: "Delivered · e-signature captured", time: "Aug 08 · 14:37", by: "Driver App" },
      { label: "Installation completed · QA passed", time: "Aug 10 · 17:20", by: "Team Bravo" },
    ],
  },
];
