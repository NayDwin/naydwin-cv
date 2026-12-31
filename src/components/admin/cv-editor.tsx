import { Save } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { z } from "zod";

import { EditorSection, LinesField, ListEditor, TextField } from "@/components/admin/fields";
import { PhotoField } from "@/components/admin/photo-field";
import { Button } from "@/components/ui/button";
import { parseCvContent, type CvContent } from "@/lib/cv-content";

function describeProblem(error: unknown): string {
  if (error instanceof z.ZodError) {
    const issue = error.issues[0];
    if (issue) {
      const where = issue.path.map(String).join(" › ");
      return where ? `${where}: ${issue.message}` : issue.message;
    }
  }
  return "Some of the content is not valid.";
}

const WIDE = "sm:col-span-2";

/** Forms for every part of the CV. Checks the content, then hands the cleaned version to `onSave`. */
export function CvEditor({
  initial,
  saving,
  onSave,
}: {
  initial: CvContent;
  saving: boolean;
  onSave: (content: CvContent) => void;
}) {
  const [draft, setDraft] = useState(initial);
  const set = <K extends keyof CvContent>(key: K, value: CvContent[K]) =>
    setDraft((current) => ({ ...current, [key]: value }));

  function handleSave() {
    let cleaned: CvContent;
    try {
      cleaned = parseCvContent(draft);
    } catch (error) {
      toast.error("Please fix this before saving", { description: describeProblem(error) });
      return;
    }
    setDraft(cleaned);
    onSave(cleaned);
  }

  return (
    <form
      className="space-y-6"
      onSubmit={(event) => {
        event.preventDefault();
        handleSave();
      }}
    >
      <EditorSection
        title="Profile photo"
        hint="Shown in a circle at the top of the page and of the CV. Press Save changes to publish a new photo."
      >
        <PhotoField name={draft.name} value={draft.photoUrl} onChange={(v) => set("photoUrl", v)} />
      </EditorSection>

      <EditorSection title="Name and headline" hint="Shown at the top of the page and of the CV.">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Name" value={draft.name} onChange={(v) => set("name", v)} />
          <TextField label="Headline" value={draft.headline} onChange={(v) => set("headline", v)} />
          <TextField
            label="Short introduction"
            multiline
            className={WIDE}
            value={draft.intro}
            onChange={(v) => set("intro", v)}
          />
          <TextField label="Role" value={draft.role} onChange={(v) => set("role", v)} />
          <TextField label="Area" value={draft.area} onChange={(v) => set("area", v)} />
          <TextField
            label="Currently (small badge on the photo)"
            value={draft.currently}
            onChange={(v) => set("currently", v)}
          />
          <TextField label="Email" value={draft.email} onChange={(v) => set("email", v)} />
        </div>
      </EditorSection>

      <EditorSection title="About" hint="The summary paragraphs and the quick facts beside them.">
        <LinesField
          label="Summary paragraphs"
          rows={9}
          value={draft.summary}
          onChange={(v) => set("summary", v)}
        />
        <ListEditor
          title="Quick facts (shown after Role and Area)"
          itemName="fact"
          items={draft.facts}
          onChange={(v) => set("facts", v)}
          makeEmpty={() => ({ label: "", value: "" })}
          getLabel={(item) => item.label}
        >
          {(item, update) => (
            <>
              <TextField
                label="Label"
                value={item.label}
                onChange={(v) => update({ ...item, label: v })}
              />
              <TextField
                label="Value"
                value={item.value}
                onChange={(v) => update({ ...item, value: v })}
              />
            </>
          )}
        </ListEditor>
      </EditorSection>

      <EditorSection title="Projects">
        <ListEditor
          itemName="project"
          items={draft.projects}
          onChange={(v) => set("projects", v)}
          makeEmpty={() => ({ title: "", kind: "", description: "", status: "", tags: [] })}
          getLabel={(item) => item.title}
        >
          {(item, update) => (
            <>
              <TextField
                label="Title"
                value={item.title}
                onChange={(v) => update({ ...item, title: v })}
              />
              <TextField
                label="Type"
                value={item.kind}
                onChange={(v) => update({ ...item, kind: v })}
              />
              <TextField
                label="Description"
                multiline
                className={WIDE}
                value={item.description}
                onChange={(v) => update({ ...item, description: v })}
              />
              <TextField
                label="Status"
                value={item.status}
                onChange={(v) => update({ ...item, status: v })}
              />
              <LinesField
                label="Tags"
                rows={3}
                value={item.tags}
                onChange={(v) => update({ ...item, tags: v })}
              />
            </>
          )}
        </ListEditor>
      </EditorSection>

      <EditorSection title="Skills">
        <ListEditor
          itemName="skill group"
          items={draft.skills}
          onChange={(v) => set("skills", v)}
          makeEmpty={() => ({ title: "", note: "", items: [] })}
          getLabel={(item) => item.title}
        >
          {(item, update) => (
            <>
              <TextField
                label="Title"
                value={item.title}
                onChange={(v) => update({ ...item, title: v })}
              />
              <TextField
                label="Short note"
                value={item.note}
                onChange={(v) => update({ ...item, note: v })}
              />
              <LinesField
                label="Skills"
                className={WIDE}
                value={item.items}
                onChange={(v) => update({ ...item, items: v })}
              />
            </>
          )}
        </ListEditor>
      </EditorSection>

      <EditorSection title="Experience" hint="Current and earlier jobs, newest first.">
        <ListEditor
          itemName="job"
          items={draft.experience}
          onChange={(v) => set("experience", v)}
          makeEmpty={() => ({ period: "", role: "", org: "", points: [] })}
          getLabel={(item) => item.role}
        >
          {(item, update) => (
            <>
              <TextField
                label="Job title"
                value={item.role}
                onChange={(v) => update({ ...item, role: v })}
              />
              <TextField
                label="Period"
                value={item.period}
                onChange={(v) => update({ ...item, period: v })}
              />
              <TextField
                label="Organisation"
                className={WIDE}
                value={item.org}
                onChange={(v) => update({ ...item, org: v })}
              />
              <LinesField
                label="Points"
                rows={5}
                className={WIDE}
                value={item.points}
                onChange={(v) => update({ ...item, points: v })}
              />
            </>
          )}
        </ListEditor>
      </EditorSection>

      <EditorSection title="Education">
        <ListEditor
          itemName="education entry"
          items={draft.education}
          onChange={(v) => set("education", v)}
          makeEmpty={() => ({ title: "", org: "", period: "" })}
          getLabel={(item) => item.title}
        >
          {(item, update) => (
            <>
              <TextField
                label="Title"
                className={WIDE}
                value={item.title}
                onChange={(v) => update({ ...item, title: v })}
              />
              <TextField
                label="School"
                value={item.org}
                onChange={(v) => update({ ...item, org: v })}
              />
              <TextField
                label="Period"
                value={item.period}
                onChange={(v) => update({ ...item, period: v })}
              />
            </>
          )}
        </ListEditor>
      </EditorSection>

      <EditorSection title="Certificates">
        <ListEditor
          itemName="certificate"
          items={draft.certificates}
          onChange={(v) => set("certificates", v)}
          makeEmpty={() => ({ title: "", org: "", year: "" })}
          getLabel={(item) => item.title}
        >
          {(item, update) => (
            <>
              <TextField
                label="Title"
                className={WIDE}
                value={item.title}
                onChange={(v) => update({ ...item, title: v })}
              />
              <TextField
                label="Issued by (optional)"
                value={item.org}
                onChange={(v) => update({ ...item, org: v })}
              />
              <TextField
                label="Year"
                value={item.year}
                onChange={(v) => update({ ...item, year: v })}
              />
            </>
          )}
        </ListEditor>
      </EditorSection>

      <EditorSection title="Languages">
        <ListEditor
          itemName="language"
          items={draft.languages}
          onChange={(v) => set("languages", v)}
          makeEmpty={() => ({ name: "", level: "" })}
          getLabel={(item) => item.name}
        >
          {(item, update) => (
            <>
              <TextField
                label="Language"
                value={item.name}
                onChange={(v) => update({ ...item, name: v })}
              />
              <TextField
                label="Level"
                value={item.level}
                onChange={(v) => update({ ...item, level: v })}
              />
            </>
          )}
        </ListEditor>
      </EditorSection>

      <EditorSection title="Software">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            label="Name"
            value={draft.software.name}
            onChange={(v) => set("software", { ...draft.software, name: v })}
          />
          <LinesField
            label="Programs"
            value={draft.software.items}
            onChange={(v) => set("software", { ...draft.software, items: v })}
          />
        </div>
      </EditorSection>

      <div className="sticky bottom-4 z-10 flex justify-end">
        <Button
          type="submit"
          size="lg"
          disabled={saving}
          className="h-13 rounded-full px-10 text-base shadow-gold"
        >
          <Save className="size-4" />
          {saving ? "Saving…" : "Save changes"}
        </Button>
      </div>
    </form>
  );
}
