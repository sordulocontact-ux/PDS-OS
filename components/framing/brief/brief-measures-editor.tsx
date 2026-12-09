"use client";

import { IconPlus, IconXmark } from "nucleo-sharp-essential";
import { useState } from "react";

import {
  EditorActions,
  fieldId,
  useEditorSave,
  type EditorProps,
} from "@/components/framing/brief/brief-editors";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { answerMeasures } from "@/lib/framing/actions/answers";
import type { BriefMeasure } from "@/lib/framing/brief-form";
import { MAX_MEASURES } from "@/lib/framing/dimensions";
import { framingBrief } from "@/lib/i18n/fr/framing-brief";
import { cn } from "@/lib/utils";

const t = framingBrief.edit;

type Row = { target: string; metric: string; period: string };
type RowErrors = Partial<Record<keyof Row, true>>;
const rowOf = (m: BriefMeasure): Row => ({
  target: String(m.target),
  metric: m.metric,
  period: m.period,
});

/** The success criterion: one measure or several (Ibé 01/11/2026), each a
 * target, what is measured and over when; all three said. */
export function MeasuresEditor({
  projectId,
  field,
  onDone,
  onCancel,
}: EditorProps) {
  const initial =
    field.editor.kind === "measures" && field.editor.measures.length
      ? field.editor.measures.map(rowOf)
      : [{ target: "", metric: "", period: "" }];
  const [rows, setRows] = useState<Row[]>(initial);
  const [errors, setErrors] = useState<RowErrors[]>([]);
  const { pending, error, save } = useEditorSave(onDone);
  const set = (i: number, key: keyof Row, v: string) =>
    setRows((all) => all.map((r, j) => (j === i ? { ...r, [key]: v } : r)));
  const submit = () => {
    const filled = rows.filter((r) => r.target || r.metric || r.period);
    const found = rows.map((r): RowErrors => {
      if (!(r.target || r.metric || r.period)) return {};
      const target = Number(r.target.replace(/\s/g, "").replace(",", "."));
      return {
        ...(target > 0 ? {} : { target: true }),
        ...(r.metric.trim() ? {} : { metric: true }),
        ...(r.period.trim() ? {} : { period: true }),
      };
    });
    setErrors(found);
    const first = found.findIndex((e) => Object.keys(e).length > 0);
    if (first >= 0) {
      const key = Object.keys(found[first])[0];
      document.getElementById(`${fieldId("m")}-${first}-${key}`)?.focus();
      return;
    }
    if (filled.length === 0) return;
    save(() =>
      answerMeasures(
        projectId,
        "success_criteria",
        filled.map((r) => ({
          metric: r.metric.trim(),
          target: Math.round(
            Number(r.target.replace(/\s/g, "").replace(",", ".")),
          ),
          period: r.period.trim(),
          source: "",
        })),
      ),
    );
  };
  return (
    <div className="flex flex-col gap-3">
      <span className="text-body-sm font-semibold">{field.label}</span>
      {rows.map((r, i) => (
        <div
          key={i}
          className="grid grid-cols-1 gap-2 sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1fr)_minmax(0,1.4fr)_auto] sm:items-end"
        >
          {(["target", "metric", "period"] as const).map((key) => {
            const id = `${fieldId("m")}-${i}-${key}`;
            const bad = errors[i]?.[key];
            return (
              <span key={key} className="flex min-w-0 flex-col gap-1">
                <Label htmlFor={id}>{t.measure[key]}</Label>
                <Input
                  id={id}
                  value={r[key]}
                  inputMode={key === "target" ? "numeric" : undefined}
                  autoFocus={i === 0 && key === "target"}
                  aria-invalid={bad || undefined}
                  className={cn(key === "target" && "tabular-nums")}
                  onChange={(e) => set(i, key, e.target.value)}
                />
                {bad && (
                  <span className="text-caption text-[color:var(--error)]">
                    {t.measureErrors[key]}
                  </span>
                )}
              </span>
            );
          })}
          {rows.length > 1 ? (
            <Button
              size="icon-sm"
              variant="outline"
              aria-label={t.remove}
              onClick={() => setRows((all) => all.filter((_, j) => j !== i))}
            >
              <IconXmark />
            </Button>
          ) : (
            <span aria-hidden className="hidden sm:block sm:w-8" />
          )}
        </div>
      ))}
      <EditorActions
        pending={pending}
        error={error}
        onSave={submit}
        onCancel={onCancel}
        extra={
          rows.length < MAX_MEASURES && (
            <Button
              size="sm"
              variant="outline"
              onClick={() =>
                setRows((all) => [
                  ...all,
                  { target: "", metric: "", period: "" },
                ])
              }
            >
              <IconPlus />
              {t.addMeasure}
            </Button>
          )
        }
      />
    </div>
  );
}
