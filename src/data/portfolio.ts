// All portfolio content lives here. Entries marked `sample: true` are placeholders.

export type TimelineKind = "experience" | "project" | "education";

export interface TimelineEntry {
  id: string;
  period: string;
  kind: TimelineKind;
  title: string;
  place?: string;
  summary: string;
  tags: string[];
  /** Set for PCB projects: shows the interactive 3D board viewer. */
  pcb?: { caption: string; specs: { label: string; value: string }[] };
  sample: boolean;
}

export const profile = {
  name: "Wiktor Wołos",
  role: "Hobbyist maker — electronics & robotics",
  intro:
    "In my free time I design circuit boards and build the robots they end up in — from schematic and layout to firmware and the first power-on.",
  about: [
    "I enjoy the whole path from an idea on paper to hardware that moves: picking parts, routing boards, bringing them up on the bench and writing the code that makes them useful.",
    "Most of my projects sit where electronics meets motion — motor control, sensing and embedded software.",
  ],
  facts: [
    { label: "Focus", value: "PCB design, embedded systems, robotics" },
    { label: "Tools", value: "KiCad, C / C++, Python, ROS 2" },
    { label: "Based in", value: "Your city" },
  ],
  contact: [
    { label: "Email", value: "your.email@example.com" },
    { label: "GitHub", value: "github.com/your-handle" },
    { label: "LinkedIn", value: "linkedin.com/in/your-handle" },
  ],
};

export const timeline: TimelineEntry[] = [
  {
    id: "motor-controller",
    period: "2026",
    kind: "project",
    title: "Brushless motor controller",
    summary:
      "A compact three-phase driver board for small robot joints, with current sensing on every phase and a USB-C port for configuration.",
    tags: ["PCB", "KiCad", "Motor control", "Firmware"],
    pcb: {
      caption: "Sample board model — drag to rotate",
      specs: [
        { label: "Layers", value: "4" },
        { label: "Size", value: "60 × 40 mm" },
        { label: "Supply", value: "12–24 V" },
      ],
    },
    sample: true,
  },
  {
    id: "embedded-role",
    period: "2025 — now",
    kind: "experience",
    title: "Role or activity",
    place: "Company or organisation",
    summary:
      "A short description of what you did here and what you were responsible for.",
    tags: ["Skill one", "Skill two"],
    sample: true,
  },
  {
    id: "line-follower",
    period: "2024",
    kind: "project",
    title: "Line-following robot",
    summary:
      "A small two-wheeled robot with a reflective sensor array and a tuned control loop, built for student competitions.",
    tags: ["Robotics", "Control", "C++"],
    sample: true,
  },
  {
    id: "robotics-club",
    period: "2023 — 2024",
    kind: "experience",
    title: "Electronics lead",
    place: "University robotics club",
    summary:
      "Designed power distribution and sensor boards for the team's mobile robot and mentored new members in soldering and layout.",
    tags: ["Teamwork", "Power electronics"],
    sample: true,
  },
  {
    id: "studies",
    period: "2021 — 2025",
    kind: "education",
    title: "Automation and robotics",
    place: "University name",
    summary: "Engineering studies with a focus on embedded systems and control.",
    tags: ["Education"],
    sample: true,
  },
];
