import { z } from "zod";

import { isPhotoUrl } from "./photo";

const text = z.string().max(2000);
const lines = z.array(text).max(40);
const list = <T extends z.ZodType>(item: T) => z.array(item).max(40);

/** Names the owner never wants on the site or the CV. */
const BANNED_PATTERNS = [
  /\bSIFAN\b/,
  /\bSIF\b/,
  /\bSDG\b/,
  /spring institute/i,
  /spring development bank/i,
];

export function findBannedTerm(value: string): string | null {
  for (const pattern of BANNED_PATTERNS) {
    const match = pattern.exec(value);
    if (match) return match[0];
  }
  return null;
}

export const cvContentSchema = z
  .object({
    name: text,
    headline: text,
    intro: text,
    role: text,
    area: text,
    currently: text,
    email: text,
    /** Address of the uploaded profile photo; empty when there is none. */
    photoUrl: z
      .string()
      .refine(isPhotoUrl, { message: "The photo must be uploaded from the admin page." })
      .default(""),
    summary: lines,
    facts: list(z.object({ label: text, value: text })),
    projects: list(
      z.object({ title: text, kind: text, description: text, status: text, tags: lines }),
    ),
    skills: list(z.object({ title: text, note: text, items: lines })),
    experience: list(z.object({ period: text, role: text, org: text, points: lines })),
    education: list(z.object({ title: text, org: text, period: text })),
    certificates: list(z.object({ title: text, org: text, year: text })),
    languages: list(z.object({ name: text, level: text })),
    software: z.object({ name: text, items: lines }),
  })
  .superRefine((value, ctx) => {
    const term = findBannedTerm(JSON.stringify(value));
    if (term) ctx.addIssue({ code: "custom", message: `"${term}" is not allowed on this site.` });
  });

export type CvContent = z.infer<typeof cvContentSchema>;

function deepClean(value: unknown): unknown {
  if (typeof value === "string") return value.trim();
  if (Array.isArray(value)) return value.map(deepClean).filter((item) => item !== "");
  if (value !== null && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, deepClean(item)]));
  }
  return value;
}

/** Trims every text, drops blank lines and checks the result. Throws when it is not valid CV content. */
export function applyContentCorrections(content: CvContent): CvContent {
  const experience = content.experience.filter((e) => e.role !== "F&B Accountant");
  if (!experience.some((e) => e.role === "Finance Assistant")) {
    const i = experience.findIndex((e) => e.role === "F&B Waiter");
    const entry = { period: "2 years", role: "Finance Assistant", org: "", points: [] as string[] };
    if (i >= 0) experience.splice(i, 0, entry); else experience.push(entry);
  }
  return { ...content, headline: "Operations & Finance Professional | AI-Assisted Product Builder", experience };
}
export function parseCvContent(value: unknown): CvContent {
  return applyContentCorrections(cvContentSchema.parse(deepClean(value)));
}

/** Built-in content: seeds the database and is shown whenever the database cannot be read. */
export const DEFAULT_CONTENT: CvContent = {
  name: "Naung",
  headline: "Operations & Finance Professional | AI-Assisted Product Builder",
  intro:
    "I build web apps with AI that people actually use — directing AI tools end-to-end, from idea to build, QC and ship.",
  role: "Senior Associate, Student Admission and Affairs Officer",
  area: "Product Operations / Program Management",
  currently: "Senior Associate, Product Operations",
  email: "phyokhantnaungaung@gmail.com",
  photoUrl: "",
  summary: [
    "I'm a vibe coder and AI-assisted product builder. I've built several web apps with AI that people actually use, and I direct the AI tools end-to-end: idea, build, QC, ship.",
    "By day I'm a Senior Associate, Student Admission and Affairs Officer, working in product operations and program management. Alongside that, I run content brands and an AI studio workflow.",
    "I bring 11+ years of experience in administration across the hotel, banking, automotive and education industries. I work well under pressure, multitask to meet tight deadlines, and bring strong interpersonal skills and adaptability.",
  ],
  facts: [
    { label: "Focus", value: "AI-assisted product building" },
    { label: "Experience", value: "11+ years in administration" },
  ],
  projects: [
    {
      title: "Attendance Web App",
      kind: "Web app",
      description: "An attendance system in active use for a youth leadership program.",
      status: "In active use",
      tags: ["Attendance", "Youth leadership program"],
    },
    {
      title: "Lingualings",
      kind: "Kids learning platform",
      description:
        "A learning platform for children aged 4–12, in two languages. Live in production.",
      status: "Live in production",
      tags: ["Ages 4–12", "Bilingual"],
    },
    {
      title: "Phoenix Studio",
      kind: "Mac app",
      description: "An AI video-editing studio app on Mac, built and iterated with AI.",
      status: "Built with AI",
      tags: ["AI video editing", "Mac"],
    },
    {
      title: "Phoenix Insight",
      kind: "Content brand",
      description: "A Facebook content brand with daily news and documentary-style reels.",
      status: "Publishing daily",
      tags: ["Facebook", "News", "Reels"],
    },
    {
      title: "Student Ambassador Program",
      kind: "Program leadership",
      description: "Leading a 20-person student ambassador program.",
      status: "Program lead",
      tags: ["20 ambassadors", "Program management"],
    },
  ],
  skills: [
    {
      title: "AI-assisted web app building",
      note: "Directing AI tools from idea to a shipped product.",
      items: ["Lovable", "Replit", "Claude", "Gemini", "ChatGPT workflows"],
    },
    {
      title: "Product operations",
      note: "Keeping programs and student journeys running.",
      items: ["Admissions", "Enrollment verification", "LMS admin", "Program management"],
    },
    {
      title: "Content production",
      note: "From edit to publish across platforms.",
      items: ["Video editing workflows", "Thumbnail / KV design", "Facebook", "YouTube", "TikTok"],
    },
    {
      title: "Automation & SOP design",
      note: "Turning repeated work into clear, repeatable systems.",
      items: ["Automation", "SOP design"],
    },
  ],
  experience: [
    {
      period: "Dec 2025 — Present",
      role: "Senior Associate — Student Admission and Affairs Officer",
      org: "Product Operations / Program Management",
      points: [
        "Admissions and enrollment",
        "Scholarship coupons",
        "LMS and course administration",
        "Student Ambassador Program Lead",
        "Youth leadership program operations and tooling",
      ],
    },
    {
      period: "Independent",
      role: "AI Product Builder & Content Creator",
      org: "Self-directed",
      points: [
        "Web apps built with AI and used by real people",
        "Content brands",
        "AI studio workflow",
      ],
    },
    {
      period: "Nov 2019 — Feb 2023",
      role: "Facilities Management Supervisor",
      org: "Asia Strategic Holdings Co., Ltd",
      points: [
        "Office facilities management, renovation and maintenance projects",
        "Hotel arrangements and immigration process support for expat teachers and employees",
        "Purchase and payment requisitions, petty cash, asset and stationery control",
        "Cross-functional coordination and vendor / building management liaison",
      ],
    },
    {
      period: "Jan 2018 — Nov 2019",
      role: "General Affairs Officer",
      org: "CP Motor Myanmar Co., Ltd",
      points: [
        "Executive support: meetings, travel and expense reports",
        "Purchase and payment requisitions, fuel consumption records",
        "Documents and presentations, employee information and asset records",
        "Insurance for company cars",
      ],
    },
    {
      period: "Jun 2013 — Jan 2018",
      role: "Senior Assistant",
      org: "KBZ Bank, International Banking Division",
      points: [
        "Administration Dept: policies and HR records, employee concerns, salary and benefits, attendance and leave, taxes",
        "Loan & Overdraft Dept: loan applications and customer advice on loan and credit options",
        "Loan proposals and approvals within limits, loan contracts, credit analysis",
      ],
    },
    { period: "2 years", role: "Finance Assistant", org: "", points: [] },
    {
      period: "Sep 2012 — May 2013",
      role: "F&B Waiter",
      org: "Mercure Hotel",
      points: ["Guest service", "Menus and orders", "Table service"],
    },
  ],
  education: [
    { title: "Bachelor of Arts (English)", org: "Yadanapon University", period: "2009 — 2012" },
    {
      title: "Postgraduate Diploma in English",
      org: "Mandalay University of Foreign Languages",
      period: "2013 — 2015",
    },
    { title: "Diploma in Business Law", org: "Mandalay University", period: "2018" },
  ],
  certificates: [
    { title: "Certificate in Business Administration", org: "Y.E.C Learning Center", year: "2016" },
    {
      title: "Capacity Building on Customer Relationship Management",
      org: "KBZ Bank",
      year: "2017",
    },
    { title: "Certificate in Essentials of Human Resource Management", org: "", year: "2017" },
    { title: "Certificate of Personal Productivity", org: "Y.E.C Learning Center", year: "2017" },
    { title: "Basic Spoken Chinese Course", org: "", year: "2019" },
    { title: "Warehouse Management", org: "", year: "2019" },
  ],
  languages: [
    { name: "English", level: "Intermediate" },
    { name: "Myanmar", level: "Native" },
  ],
  software: { name: "Microsoft Office", items: ["Word", "Excel", "PowerPoint"] },
};

