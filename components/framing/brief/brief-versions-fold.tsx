import { Fold } from "@/components/ui/fold";
import { framingBrief } from "@/lib/i18n/fr/framing-brief";
import { framingIntel } from "@/lib/i18n/fr/framing-intel";
import type { BriefVersion } from "@/lib/framing/knowledge";

/** Every version of the Brief de cadrage but the one shown, folded, each
 * with the direction's return. */
export function BriefVersionsFold({ versions }: { versions: BriefVersion[] }) {
  const t = framingBrief;
  const ti = framingIntel;
  const older = versions;
  if (older.length === 0) return null;
  return (
    <Fold summary={t.previous(older.length)}>
      <ul className="flex flex-col gap-2">
        {older.map((b) => (
          <li
            key={b.id}
            className="flex flex-col gap-1 rounded-lg border border-[color:var(--border-hairline)] bg-card px-3 py-3 text-body-sm"
          >
            <span>
              <span className="font-semibold">{t.versionTitle(b.version)}</span>
              <span className="text-[color:var(--text-secondary)]">
                {" · "}
                {(ti.brief.states as Record<string, string>)[b.state] ??
                  b.state}
              </span>
            </span>
            {b.change_comment && (
              <span className="text-caption text-[color:var(--text-secondary)]">
                {t.note(b.decidedByName ?? "—", b.change_comment)}
              </span>
            )}
          </li>
        ))}
      </ul>
    </Fold>
  );
}
