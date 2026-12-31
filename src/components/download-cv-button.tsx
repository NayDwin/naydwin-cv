import { useQuery } from "@tanstack/react-query";
import { Download } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { DEFAULT_CONTENT, type CvContent } from "@/lib/cv-content";
import { cvContentQueryOptions } from "@/lib/cv-query";
import { cn } from "@/lib/utils";

async function generatePdf(content: CvContent) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const W = 210, M = 18, CW = W - M * 2;
  let y = 20;
  const ensure = (h: number) => { if (y + h > 282) { doc.addPage(); y = 18; } };
  const text = (s: string, size: number, style: "normal" | "bold" | "italic" = "normal", gap = 2) => {
    if (!s) return;
    doc.setFont("helvetica", style); doc.setFontSize(size);
    for (const line of doc.splitTextToSize(s, CW) as string[]) { ensure(size * 0.55); doc.text(line, M, y); y += size * 0.55; }
    y += gap;
  };
  const heading = (s: string) => { y += 4; ensure(10); doc.setDrawColor(180); doc.line(M, y - 4, W - M, y - 4); text(s.toUpperCase(), 10, "bold", 3); };
  if (content.photoUrl) {
    try {
      const res = await fetch(content.photoUrl); const blob = await res.blob();
      const data = await new Promise<string>((resolve, reject) => { const r = new FileReader(); r.onload = () => resolve(String(r.result)); r.onerror = reject; r.readAsDataURL(blob); });
      doc.addImage(data, blob.type.includes("png") ? "PNG" : "JPEG", W - M - 28, 14, 28, 28);
    } catch { /* photo optional */ }
  }
  text(content.name, 26, "bold", 1);
  text(content.headline, 13, "italic", 1);
  text(`${content.role}, ${content.area}`, 10, "normal", 0);
  text(content.email, 10, "normal", 2);
  heading("Summary"); content.summary.forEach((p) => text(p, 10));
  heading("Experience");
  for (const e of content.experience) { text(`${e.role}${e.org ? ` — ${e.org}` : ""}`, 11, "bold", 0); text(e.period, 9, "italic", 0); if (e.points.length) text(e.points.join(" · "), 10); y += 2; }
  heading("Projects");
  for (const p of content.projects) { text(`${p.title} (${p.kind}) — ${p.status}`, 11, "bold", 0); text(p.description, 10); }
  heading("Skills");
  for (const s of content.skills) text(`${s.title}: ${s.items.join(", ")}`, 10);
  heading("Education");
  for (const e of content.education) text(`${e.title} — ${e.org} (${e.period})`, 10);
  heading("Certificates");
  for (const c of content.certificates) text(`${c.title}${c.org ? ` — ${c.org}` : ""} (${c.year})`, 10);
  heading("Languages & Software");
  text(content.languages.map((l) => `${l.name} (${l.level})`).join(" · "), 10);
  text(`${content.software.name}: ${content.software.items.join(", ")}`, 10);
  doc.save(`${content.name.replace(/\s+/g, "-")}-CV.pdf`);
}

/** Directly downloads a clean PDF file — no print dialog, no browser header/footer. */
export function DownloadCvButton({ className }: { className?: string }) {
  const { data } = useQuery(cvContentQueryOptions());
  const [busy, setBusy] = useState(false);
  return (
    <Button type="button" variant="outline" disabled={busy}
      onClick={async () => { setBusy(true); try { await generatePdf(data ?? DEFAULT_CONTENT); } catch { toast.error("Could not generate the PDF. Please try again."); } finally { setBusy(false); } }}
      className={cn("rounded-full border-border bg-transparent text-foreground hover:border-primary/60 hover:bg-transparent hover:text-primary", className)}>
      <Download className="size-4" /> {busy ? "Preparing…" : "Download CV (PDF)"}
    </Button>
  );
}
