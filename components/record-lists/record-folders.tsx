import {
  IconFolderOpen,
  IconMicrophone,
  IconScale,
  IconSliders,
} from "nucleo-sharp-essential";

import { NewRecordListTile } from "@/components/record-lists/new-record-list-tile";
import {
  AvatarStack,
  FolderTile,
  FolderTileGrid,
  RoundFolderRow,
  RoundFolderTile,
} from "@/components/ui/folder-tile";
import { recordLists as t } from "@/lib/i18n/fr/record-lists";
import type {
  RecordList,
  RecordListKind,
  RecordOption,
} from "@/lib/record-lists/types";
import { folderHref, listHref } from "@/lib/record-lists/view";

const ICONS = {
  artist: IconMicrophone,
  session: IconSliders,
  deal: IconScale,
} as const;

/** A folder the page fills by itself (a project, an engineer). */
export type OwnFolder = {
  value: string;
  name: string;
  meta: string;
  // « 2 en retard ».
  alert?: string;
};

const heading = "text-body-md font-semibold text-[color:var(--text-primary)]";

/**
 * The entry of Artistes, Sessions studio and Deals (Sacha, 31/12/2026, « comme
 * dans le Réseau »): the lists made by hand, then the folders that fill by
 * themselves (`own`). Shown while the search is empty (SearchableList).
 */
export function RecordFolders({
  kind,
  lists,
  options,
  own,
}: {
  kind: RecordListKind;
  lists: RecordList[];
  // The records the viewer reads: the faces, and « Nouvelle liste ».
  options: RecordOption[];
  own: OwnFolder[];
}) {
  const byId = new Map(options.map((o) => [o.id, o]));
  return (
    <div className="flex flex-col gap-8">
      <section aria-labelledby="record-lists" className="flex flex-col gap-3">
        <h2 id="record-lists" className={heading}>
          {t.title}
        </h2>
        <FolderTileGrid>
          {lists.map((list) => {
            const held = list.recordIds.flatMap((id) => byId.get(id) ?? []);
            return (
              <FolderTile
                key={list.id}
                href={listHref(kind, list.id)}
                icon={ICONS[kind]}
                name={list.name}
                meta={t.count(kind, held.length)}
                faces={
                  <AvatarStack
                    people={held.map((o) => ({
                      id: o.id,
                      name: o.face ?? o.label,
                      pictureUrl: o.pictureUrl ?? null,
                    }))}
                  />
                }
              />
            );
          })}
          <NewRecordListTile kind={kind} options={options} />
        </FolderTileGrid>
      </section>
      {own.length > 0 && (
        <section aria-labelledby="own-folders" className="flex flex-col gap-3">
          <h2 id="own-folders" className={heading}>
            {t.folders[kind]}
          </h2>
          <RoundFolderRow>
            {own.map((folder) => (
              <RoundFolderTile
                key={folder.value}
                href={folderHref(kind, folder.value)}
                icon={IconFolderOpen}
                person={kind === "session"}
                name={folder.name}
                meta={folder.meta}
                alert={folder.alert}
              />
            ))}
          </RoundFolderRow>
        </section>
      )}
    </div>
  );
}
