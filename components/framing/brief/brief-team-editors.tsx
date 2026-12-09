"use client";

import { IconPlus } from "nucleo-sharp-essential";
import { useState } from "react";

import {
  EditorActions,
  useEditorSave,
  type EditorProps,
} from "@/components/framing/brief/brief-editors";
import { PersonPickerField } from "@/components/network/person-picker-field";
import { Button } from "@/components/ui/button";
import { FilterChip } from "@/components/ui/filter-chip";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { saveBriefNeeds } from "@/lib/framing/actions/brief-form";
import { assignRole, releaseRole } from "@/lib/framing/actions/team-roles";
import type { BriefHolder } from "@/lib/framing/brief-form";
import { ok, type ActionResult } from "@/lib/framing/result";
import { framingBrief } from "@/lib/i18n/fr/framing-brief";
import type { RankedPerson } from "@/lib/network/ranked-people";
import { listNetworkForRole } from "@/lib/network/role-people-actions";
import { normalizeSearch } from "@/lib/utils/search";

const fr = { framingBrief };
const t = fr.framingBrief.edit;

/** « Ce qu'il faut produire »: the usual needs as chips, plus « Autre ». */
export function NeedsEditor({
  projectId,
  field,
  onDone,
  onCancel,
}: EditorProps) {
  const editor = field.editor.kind === "needs" ? field.editor : null;
  const [chosen, setChosen] = useState<string[]>(
    editor?.chosen.map((c) => c.label) ?? [],
  );
  const [other, setOther] = useState("");
  const { pending, error, save } = useEditorSave(onDone);
  const has = (label: string) =>
    chosen.some((c) => normalizeSearch(c) === normalizeSearch(label));
  const toggle = (label: string) =>
    setChosen((all) =>
      has(label)
        ? all.filter((c) => normalizeSearch(c) !== normalizeSearch(label))
        : [...all, label],
    );
  // The presets, then what was chosen outside them.
  const options = [
    ...(editor?.presets ?? []),
    ...chosen.filter(
      (c) =>
        !(editor?.presets ?? []).some(
          (p) => normalizeSearch(p) === normalizeSearch(c),
        ),
    ),
  ];
  const addOther = () => {
    const label = other.trim();
    if (label && !has(label)) setChosen((all) => [...all, label]);
    setOther("");
  };
  return (
    <div className="flex flex-col gap-3">
      <span className="text-body-sm font-semibold">{field.label}</span>
      <div
        role="group"
        aria-label={field.label}
        className="flex flex-wrap gap-1.5"
      >
        {options.map((label) => (
          <FilterChip
            key={label}
            pressed={has(label)}
            onClick={() => toggle(label)}
          >
            {label}
          </FilterChip>
        ))}
      </div>
      <span className="flex items-center gap-2">
        <Label htmlFor="brief-need-other" className="sr-only">
          {t.other}
        </Label>
        <Input
          id="brief-need-other"
          value={other}
          placeholder={t.otherPlaceholder}
          maxLength={200}
          onChange={(e) => setOther(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addOther();
            }
          }}
        />
        <Button
          size="icon-sm"
          variant="outline"
          aria-label={t.other}
          onClick={addOther}
        >
          <IconPlus />
        </Button>
      </span>
      <EditorActions
        pending={pending}
        error={error}
        onCancel={onCancel}
        onSave={() => {
          const typed = other.trim();
          const labels = typed && !has(typed) ? [...chosen, typed] : chosen;
          save(() => saveBriefNeeds(projectId, labels));
        }}
      />
    </div>
  );
}

/** « Direction créative »: a member of the app, chosen in one click. */
export function MemberEditor({
  projectId,
  field,
  onDone,
  onCancel,
}: EditorProps) {
  const editor = field.editor.kind === "member" ? field.editor : null;
  const [picked, setPicked] = useState<string | null>(
    editor?.holder?.personId ?? null,
  );
  const { pending, error, setError, save } = useEditorSave(onDone);
  return (
    <div className="flex flex-col gap-3">
      <span className="text-body-sm font-semibold">{field.label}</span>
      <div
        role="group"
        aria-label={field.label}
        className="flex flex-wrap gap-1.5"
      >
        {(editor?.options ?? []).map((m) => (
          <FilterChip
            key={m.personId}
            pressed={picked === m.personId}
            onClick={() => setPicked(m.personId)}
          >
            {m.name}
          </FilterChip>
        ))}
      </div>
      <EditorActions
        pending={pending}
        error={error}
        onCancel={onCancel}
        onSave={() =>
          picked
            ? save(() =>
                assignRole(projectId, "creative_direction", {
                  personId: picked,
                }),
              )
            : setError(field.error)
        }
      />
    </div>
  );
}

type Pick = { contactId: string | null; name: string };
const pickOf = (h: BriefHolder | null): Pick => ({
  contactId: h?.contactId ?? null,
  name: h?.contactId ? "" : (h?.name ?? ""),
});
const loadEngineers = () => listNetworkForRole(["engineer"]);

/**
 * « Mix et mastering »: who mixes and who masters, each a contact of the
 * Réseau (PersonPickerField, the link the Brief Mix/Master starts from);
 * the mastering takes the mix's engineer when nobody else is said.
 */
export function EngineersEditor({
  projectId,
  field,
  onDone,
  onCancel,
}: EditorProps) {
  const editor = field.editor.kind === "engineers" ? field.editor : null;
  const [mix, setMix] = useState<Pick>(pickOf(editor?.mix ?? null));
  const [mastering, setMastering] = useState<Pick>(
    pickOf(editor?.mastering ?? null),
  );
  const { pending, error, save } = useEditorSave(onDone);
  const give = (role: "mix_engineer" | "mastering_engineer", p: Pick) =>
    p.contactId
      ? assignRole(projectId, role, { contactId: p.contactId })
      : p.name.trim()
        ? assignRole(projectId, role, { name: p.name.trim() })
        : Promise.resolve<ActionResult>(ok);
  const submit = () =>
    save(async () => {
      const first = await give("mix_engineer", mix);
      if (!first.ok) return first;
      const same = !mastering.contactId && !mastering.name.trim();
      return give("mastering_engineer", same ? mix : mastering);
    });
  const remove = () =>
    save(async () => {
      for (const h of [editor?.mix, editor?.mastering])
        if (h?.memberId) {
          const r = await releaseRole(projectId, h.memberId);
          if (!r.ok) return r;
        }
      return ok;
    });
  const picker = (
    key: "mix" | "mastering",
    value: Pick,
    set: (p: Pick) => void,
  ) => (
    <PersonPickerField<RankedPerson>
      refName={`brief-${key}-contact`}
      nameName={`brief-${key}-name`}
      legend={t[key]}
      load={loadEngineers}
      defaultRef={value.contactId}
      defaultName={value.contactId ? null : value.name || null}
      createRoles={["engineer"]}
      suggest={(option) => option.group !== "network"}
      refOfContact={(id) => id}
      onPick={(option, typed) =>
        set({ contactId: option?.id ?? null, name: typed })
      }
    />
  );
  return (
    <div className="flex flex-col gap-3">
      {picker("mix", mix, setMix)}
      {picker("mastering", mastering, setMastering)}
      <EditorActions
        pending={pending}
        error={error}
        onSave={submit}
        onCancel={onCancel}
        extra={
          (editor?.mix || editor?.mastering) && (
            <Button
              size="sm"
              variant="outline"
              disabled={pending}
              onClick={remove}
            >
              {t.remove}
            </Button>
          )
        }
      />
    </div>
  );
}
