// ─────────────────────────────────────────────────────────────────────────────
// ALL TEXT ON THE SITE LIVES IN THIS FILE.
// Edit the words between the quotes; the layout picks the changes up by itself.
//   - `profile`  : name, intro, about text, facts and contact details
//   - `timeline` : experiences and projects, newest first
//   - `labels`   : small interface words (menu, section titles, hints)
// Entries with `sample: true` are placeholders; set it to `false` once the text is real.
// ─────────────────────────────────────────────────────────────────────────────

// ── 3D BOARD MODELS ──────────────────────────────────────────────────────────
// Each PCB project has its own model file in GLB format (KiCad: File > Export > GLB).
//   1. Add the file to the project (uploading it in the Lovable chat is the easy way)
//      and import it below, next to `sampleBoard`.
//   2. Set the project's `pcb.model` to it. Any web address of a GLB file works too.
//   3. In `pcb.parts`, add one item per part that should have a description. `node` is
//      the name that part has inside the model file (for a KiCad export, usually its
//      reference such as "U1"). In the Lovable preview, hovering a part that has no
//      description yet shows its name in the corner of the viewer, ready to copy here.
//      Parts you do not list simply have no description.
import sampleBoard from "@/assets/models/sample-motor-controller.glb.asset.json";

export interface PcbPart {
  /** Name of the part inside the 3D model file. */
  node: string;
  name: string;
  description: string;
}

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
  pcb?: {
    /** Address of this board's GLB model file. */
    model: string;
    caption: string;
    specs: { label: string; value: string }[];
    /** Parts that show a description when hovered. */
    parts: PcbPart[];
  };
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
      model: sampleBoard.url,
      caption: "Sample board model — drag to rotate, hover a part",
      specs: [
        { label: "Layers", value: "4" },
        { label: "Size", value: "60 × 40 mm" },
        { label: "Supply", value: "12–24 V" },
      ],
      parts: [
        {
          node: "mcu",
          name: "Microcontroller",
          description:
            "Runs the control loop: reads the phase currents and decides when each transistor switches.",
        },
        {
          node: "drivers",
          name: "Power transistors",
          description: "Six MOSFETs forming three half-bridges, one per motor phase.",
        },
        {
          node: "capacitors",
          name: "Bulk capacitors",
          description:
            "Smooth the supply voltage and absorb the current spikes from switching the motor.",
        },
        {
          node: "terminal",
          name: "Motor terminal",
          description: "Screw terminal for the three motor phase wires.",
        },
        {
          node: "usb",
          name: "USB-C port",
          description: "Used to configure the controller and update its firmware.",
        },
        {
          node: "header",
          name: "Debug header",
          description: "Programming and debug pins, plus a spare serial port.",
        },
        {
          node: "crystal",
          name: "Crystal",
          description: "Gives the microcontroller a precise clock.",
        },
        {
          node: "led",
          name: "Status LED",
          description: "Shows that the board is powered and running.",
        },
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
    summary: "A short description of what you did here and what you were responsible for.",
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

export const labels = {
  nav: { about: "About", timeline: "Timeline", contact: "Contact" },
  sections: { about: "About", timeline: "Experience & projects", contact: "Contact" },
  kinds: {
    experience: "Experience",
    project: "Project",
    education: "Education",
    pcb: "PCB project",
  },
  sampleTag: "sample",
  viewer: {
    loading: "Loading board…",
    hoverHint: "Hover a part to see what it does",
    unlabelled: "No description yet. Name in the model:",
    zoomIn: "Zoom in",
    zoomOut: "Zoom out",
    reset: "Reset view",
  },
  site: {
    description:
      "Portfolio of electronics and robotics work: circuit boards, embedded systems and robots.",
  },
};
