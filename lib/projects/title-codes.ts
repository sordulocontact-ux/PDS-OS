import "server-only";

import { joinArtistNames } from "@/lib/projects/participation-rules";
import {
  masterNameOf,
  projectTitleLabel,
  titleGuestNames,
  type ProjectTitle,
} from "@/lib/projects/title-rules";
import { createClient } from "@/lib/supabase/server";

/** A title of a collective in « ISRC et ISWC »: its name, its guests and the
 * codes of its master (none: nothing to write them on yet). */
export type TitleCodesRow = {
  titleId: string;
  label: string;
  artists: string | null;
  masterId: string | null;
  isrc: string | null;
  iswc: string | null;
};

/** The titles still in the project, named ones first, with their codes. */
export async function loadTitleCodes(
  titles: ProjectTitle[],
): Promise<TitleCodesRow[]> {
  const live = titles.filter((title) => title.status !== "abandoned");
  const ids = live.flatMap((title) => (title.master ? [title.master.id] : []));
  const supabase = await createClient();
  const { data, error } = ids.length
    ? await supabase.from("masters").select("id, isrc, iswc").in("id", ids)
    : { data: [], error: null };
  if (error) throw new Error(`loadTitleCodes: ${error.message}`);
  const codes = new Map((data ?? []).map((m) => [m.id, m]));
  const rows = live.map((title) => {
    const guests = titleGuestNames(title.participations);
    const name = title.workingTitle ?? masterNameOf(title.master);
    const master = title.master ? codes.get(title.master.id) : undefined;
    return {
      named: name !== null,
      row: {
        titleId: title.id,
        label: projectTitleLabel({
          position: title.position,
          workingTitle: title.workingTitle,
          masterTitle: masterNameOf(title.master),
          artists: guests,
        }),
        // An unnamed title's label already names its guests.
        artists: name && guests.length > 0 ? joinArtistNames(guests) : null,
        masterId: title.master?.id ?? null,
        isrc: master?.isrc ?? null,
        iswc: master?.iswc ?? null,
      },
    };
  });
  return [...rows.filter((r) => r.named), ...rows.filter((r) => !r.named)].map(
    (r) => r.row,
  );
}
