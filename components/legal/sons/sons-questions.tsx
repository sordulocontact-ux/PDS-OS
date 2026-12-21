"use client";

import { useRouter } from "next/navigation";
import {
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  useTransition,
} from "react";

import { FormMessage } from "@/components/auth/form-message";
import {
  cardId,
  focusCard,
  focusFirstMissing,
} from "@/components/legal/sons/focus";
import { addSlotId, SonCard } from "@/components/legal/sons/son-card";
import type { SonLineId } from "@/lib/legal/intake/son-questions";
import { SonsDictate } from "@/components/legal/sons/sons-dictate";
import { mergeRead } from "@/components/legal/sons/sons-merge";
import { SonsYesNo } from "@/components/legal/sons/sons-yes-no";
import { usePickerLoad } from "@/components/network/use-picker-load";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { routes } from "@/lib/auth/redirects";
import { legalCollective } from "@/lib/i18n/fr/legal-collective";
import { saveSonsAnswers } from "@/lib/legal/intake/sons-actions";
import {
  needsRole,
  roleErrorKey,
  sonsErrors,
  type SonPerson,
  type SonsForm,
} from "@/lib/legal/intake/sons";
import { listNetworkPeople } from "@/lib/network/people-actions";

const fr = { legalCollective };

// `before`: the person as they were when opened, restored by « Annuler »;
// null for a person just added (not on the line until « Enregistrer »).
type Open = {
  masterId: string;
  key: string;
  line: SonLineId;
  before: SonPerson | null;
};
const personId = (open: Omit<Open, "before">) =>
  cardId("sons-person", open.masterId, open.key);

/**
 * The Dossier's questions, « Questions sur les sons » of a collective or
 * « Questions » of a project of its own (proto « Cartes », Sacha 04/12/2026:
 * « pour le juridique je veux des cards sauf pour les questions sur le
 * projet qui seront des lignes »; one model for both): a form, no AI by
 * default. Each son with its cover
 * and a card per person, one card open at a time (Échap closes it); the
 * project's questions in lines, once for every son; « Dicter ou coller »
 * fills the same cards. The errors (a person without role, a question
 * without answer) show at the first try on their card or line, never
 * before, never by a button disabled; the first one takes the focus. Saved:
 * the Confirmation.
 */
export function SonsQuestions({
  projectId,
  form,
  covers,
}: {
  projectId: string;
  form: SonsForm;
  // Each son's cover, by master (display only).
  covers: Record<string, string | null>;
}) {
  const t = fr.legalCollective;
  const router = useRouter();
  const [sons, setSons] = useState(form.sons);
  const [answers, setAnswers] = useState(form.answers);
  const [open, setOpen] = useState<Open | null>(null);
  const [tried, setTried] = useState(false);
  // The card whose « Enregistrer » was tried: only its error shows before
  // the whole form is sent.
  const [checked, setChecked] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [dictating, setDictating] = useState(false);
  const [pending, startSaving] = useTransition();
  const load = usePickerLoad(() => listNetworkPeople());
  // The key of a person added here.
  const seq = useRef(0);
  const found = sonsErrors(sons, form.ask, answers);
  const errors = tried
    ? found
    : checked && found[checked]
      ? { [checked]: found[checked] }
      : {};

  const personOf = (at: Omit<Open, "before"> | null) =>
    sons
      .find((s) => s.masterId === at?.masterId)
      ?.people.find((p) => p.key === at?.key);
  // Closing a card just added without anyone in it drops it; the focus
  // goes back to the card, else to its son's « Ajouter une personne ».
  const close = () => {
    if (!open) return;
    const person = personOf(open);
    const dropped = person?.kind === "added" && !person.name.trim();
    if (dropped)
      setSons((all) =>
        all.map((s) =>
          s.masterId === open.masterId
            ? { ...s, people: s.people.filter((p) => p.key !== open.key) }
            : s,
        ),
      );
    setOpen(null);
    focusCard(personId(open), false, addSlotId(open.masterId, open.line));
  };
  // « Annuler » (and Échap): a person just added leaves, one already there
  // gets back what they had (Sacha, 17/12/2026).
  const cancel = () => {
    if (!open) return;
    const { masterId, key, before } = open;
    setSons((all) =>
      all.map((s) =>
        s.masterId !== masterId
          ? s
          : {
              ...s,
              people: before
                ? s.people.map((p) => (p.key === key ? before : p))
                : s.people.filter((p) => p.key !== key),
            },
      ),
    );
    setChecked(null);
    setOpen(null);
    focusCard(personId(open), false, addSlotId(masterId, open.line));
  };
  // Échap cancels the card open, wherever the focus is.
  const onEscape = useEffectEvent(cancel);
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onEscape();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const openCard = (next: Omit<Open, "before">) => {
    close();
    setOpen({ ...next, before: personOf(next) ?? null });
    focusCard(personId(next), true);
  };
  const add = (masterId: string, line: SonLineId) => {
    close();
    seq.current += 1;
    const person: SonPerson = {
      key: `added:new-${seq.current}`,
      kind: "added",
      name: "",
      contactId: null,
      roles: [],
      itemIds: [],
    };
    setSons((all) =>
      all.map((s) =>
        s.masterId === masterId ? { ...s, people: [...s.people, person] } : s,
      ),
    );
    const opened = { masterId, key: person.key, line, before: null };
    setOpen(opened);
    focusCard(personId(opened), true);
  };
  // « Enregistrer » of a card: closed when it has its person and a role,
  // else its error shows at once.
  const save = () => {
    const person = personOf(open);
    if (open && person && (!person.name.trim() || needsRole(person)))
      return setChecked(roleErrorKey(open.masterId, open.key));
    if (open) focusCard(personId(open));
    setOpen(null);
  };

  const submit = () => {
    setTried(true);
    setMessage(null);
    const missing = Object.keys(found);
    if (missing.length > 0) {
      setMessage(t.missing(missing.length));
      focusFirstMissing();
      return;
    }
    startSaving(async () => {
      const result = await saveSonsAnswers({ projectId, sons, answers });
      if (!result.ok) return setMessage(result.error);
      toast.success(t.saved);
      router.push(routes.projectLegalStep(projectId, "confirmation"));
    });
  };

  return (
    <div className="flex min-w-0 flex-col gap-8">
      {form.editable && (
        <div className="-mb-4 flex justify-end">
          <Button
            type="button"
            variant="outline"
            size="sm"
            aria-expanded={dictating}
            onClick={() => setDictating((d) => !d)}
          >
            {t.dictate.open}
          </Button>
        </div>
      )}
      {dictating && (
        <SonsDictate
          projectId={projectId}
          noun={form.noun}
          onClose={() => setDictating(false)}
          onRead={(read) => {
            const merged = mergeRead(sons, read);
            setSons(merged.sons);
            setDictating(false);
            toast(
              merged.filled > 0
                ? t.dictate.filled(merged.filled)
                : t.dictate.nothing,
            );
          }}
        />
      )}
      {sons.map((son) => (
        <SonCard
          key={son.masterId}
          son={son}
          coverUrl={covers[son.masterId] ?? null}
          editable={form.editable}
          open={
            open?.masterId === son.masterId
              ? { key: open.key, line: open.line, fresh: !open.before }
              : null
          }
          onCancel={cancel}
          errors={errors}
          onOpen={(key, line) =>
            openCard({ masterId: son.masterId, key, line })
          }
          onClose={close}
          onSave={save}
          onChange={(people) =>
            setSons((all) =>
              all.map((s) =>
                s.masterId === son.masterId ? { ...s, people } : s,
              ),
            )
          }
          onAdd={(line) => add(son.masterId, line)}
          load={load}
          noun={form.noun}
        />
      ))}
      <SonsYesNo
        form={form}
        sons={sons}
        answers={answers}
        errors={errors}
        editable={form.editable}
        onChange={setAnswers}
      />
      {form.editable && (
        <div className="flex flex-col gap-2">
          <FormMessage kind="error">{message}</FormMessage>
          <Button
            type="button"
            className="self-start"
            disabled={pending}
            aria-busy={pending || undefined}
            onClick={submit}
          >
            {pending ? t.saving : form.answered ? t.submitAgain : t.submit}
          </Button>
        </div>
      )}
    </div>
  );
}
