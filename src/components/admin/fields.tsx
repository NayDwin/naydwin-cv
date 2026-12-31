import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { useId, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { moveItem, removeAt, replaceAt } from "@/lib/list-ops";
import { cn } from "@/lib/utils";

const FIELD = "rounded-xl bg-background";

export function EditorSection({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-3xl border border-border bg-card p-6 sm:p-8">
      <h2 className="font-display text-3xl leading-tight">{title}</h2>
      {hint && <p className="mt-2 text-sm text-muted-foreground">{hint}</p>}
      <div className="mt-6 space-y-5">{children}</div>
    </section>
  );
}

export function TextField({
  label,
  value,
  onChange,
  multiline = false,
  className,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  multiline?: boolean;
  className?: string;
}) {
  const id = useId();
  return (
    <div className={cn("space-y-2", className)}>
      <Label htmlFor={id}>{label}</Label>
      {multiline ? (
        <Textarea
          id={id}
          rows={3}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className={FIELD}
        />
      ) : (
        <Input
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className={cn("h-11", FIELD)}
        />
      )}
    </div>
  );
}

/** Edits a list of short texts as one text box, one entry per line. */
export function LinesField({
  label,
  value,
  onChange,
  rows = 4,
  className,
}: {
  label: string;
  value: string[];
  onChange: (value: string[]) => void;
  rows?: number;
  className?: string;
}) {
  const id = useId();
  return (
    <div className={cn("space-y-2", className)}>
      <Label htmlFor={id}>{label}</Label>
      <Textarea
        id={id}
        rows={rows}
        value={value.join("\n")}
        onChange={(event) => onChange(event.target.value.split("\n"))}
        className={FIELD}
      />
      <p className="text-xs text-muted-foreground">
        One per line. Move a line up or down to change the order.
      </p>
    </div>
  );
}

const ICON_BUTTON = "size-9 rounded-lg border-border bg-transparent";

/** A list of items with add, remove and move up / down controls. */
export function ListEditor<T>({
  title,
  itemName,
  items,
  onChange,
  makeEmpty,
  getLabel,
  children,
}: {
  title?: string;
  itemName: string;
  items: T[];
  onChange: (items: T[]) => void;
  makeEmpty: () => T;
  getLabel: (item: T) => string;
  children: (item: T, update: (item: T) => void) => ReactNode;
}) {
  return (
    <div className="space-y-4">
      {title && (
        <h3 className="font-mono text-[11px] tracking-[0.18em] text-primary uppercase">{title}</h3>
      )}
      {items.length === 0 && (
        <p className="rounded-2xl border border-dashed border-border px-4 py-5 text-sm text-muted-foreground">
          Nothing here yet.
        </p>
      )}
      <ol className="space-y-4">
        {items.map((item, i) => (
          <li
            // Items have no stable id; their values live in the parent, so position is the key.
            key={i}
            data-testid={`${itemName}-item`}
            className="rounded-2xl border border-border bg-background/40 p-4 sm:p-5"
          >
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
              <p className="truncate text-sm font-medium">
                <span className="mr-2 font-mono text-xs text-primary">
                  {String(i + 1).padStart(2, "0")}
                </span>
                {getLabel(item) || `New ${itemName}`}
              </p>
              <div className="flex shrink-0 gap-1.5">
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className={ICON_BUTTON}
                  disabled={i === 0}
                  aria-label={`Move ${itemName} ${i + 1} up`}
                  onClick={() => onChange(moveItem(items, i, i - 1))}
                >
                  <ArrowUp className="size-4" />
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className={ICON_BUTTON}
                  disabled={i === items.length - 1}
                  aria-label={`Move ${itemName} ${i + 1} down`}
                  onClick={() => onChange(moveItem(items, i, i + 1))}
                >
                  <ArrowDown className="size-4" />
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className={cn(ICON_BUTTON, "hover:border-destructive hover:text-destructive")}
                  aria-label={`Remove ${itemName} ${i + 1}`}
                  onClick={() => onChange(removeAt(items, i))}
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {children(item, (next) => onChange(replaceAt(items, i, next)))}
            </div>
          </li>
        ))}
      </ol>
      <Button
        type="button"
        variant="outline"
        className="h-10 rounded-full border-dashed border-primary/50 bg-transparent px-5 text-primary hover:bg-primary/10 hover:text-primary"
        onClick={() => onChange([...items, makeEmpty()])}
      >
        <Plus className="size-4" />
        Add {itemName}
      </Button>
    </div>
  );
}
