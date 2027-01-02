"use client";

import { IconMicrophone, IconPlus, IconScale } from "nucleo-sharp-essential";

import { IconUserPlus } from "@/components/icons";
import { AddGuestButton } from "@/components/projects/titles/add-guest-button";
import {
  AddTitleForm,
  MainArtistForm,
  type ArtistChoices,
} from "@/components/projects/titles/title-forms";
import { buttonVariants, ButtonRoll } from "@/components/ui/button";
import { DialogButton } from "@/components/ui/dialog-button";
import { RowActions, type RowAction } from "@/components/ui/row-actions";
import { ViewLink } from "@/components/ui/view-link";
import { legalParticipations } from "@/lib/i18n/fr/legal-participations";
import { projectTitles } from "@/lib/i18n/fr/project-titles";

const fr = { legalParticipations, projectTitles };

/**
 * The gestures at the head of « Titres » (lot 6 of docs/pds-mic-plan.md):
 * « Ajouter un invité » (PDS Mic) or « Ajouter un titre » (musical collective)
 * for whoever writes the project, the other one in « ⋯ » (Sacha 27/11/2026: never three text buttons side by side):
 * « Changer l'artiste principal » in its modal, « Participations et
 * contrats » for whoever reads the Juridique; a single one left stays a
 * button (a reader: « Participations et contrats »). Before the launch the main
 * artist is changed in the project's form: `mainArtist` false.
 */
export function TitlesActions({
  projectId,
  masterOptions,
  artists,
  mainArtist = true,
  canManage = true,
  legalHref = null,
  invited = [],
  guestFirst,
}: {
  projectId: string;
  // The Catalogue's titles not in the project yet: id → « Titre · Artistes ».
  masterOptions: Record<string, string>;
  artists: ArtistChoices;
  mainArtist?: boolean;
  // Writes the titles (« Ajouter un titre », the main artist).
  canManage?: boolean;
  // Each participation's contract, deal and waivers, in the Juridique.
  legalHref?: string | null;
  // Artists already on a title: not offered by « Ajouter un invité ».
  invited?: string[];
  // A PDS Mic starts from its artists (Ibé 09/12/2026): « Ajouter un invité »
  // leads; a musical collective starts from its titles.
  guestFirst: boolean;
}) {
  const t = fr.projectTitles;
  const current = artists.mainArtistId
    ? (artists.options[artists.mainArtistId] ?? null)
    : null;
  // Who may be invited: the Catalogue's artists not on a title yet.
  const guests = Object.fromEntries(
    Object.entries(artists.options).filter(
      ([artist]) =>
        artist !== artists.mainArtistId && !invited.includes(artist),
    ),
  );
  // The one of the two gestures that does not lead, in « ⋯ ».
  const addTitle = (close: () => void) => (
    <AddTitleForm
      projectId={projectId}
      masterOptions={masterOptions}
      onDone={close}
    />
  );
  const other: RowAction = guestFirst
    ? {
        key: "add-title",
        label: t.add.button,
        icon: IconPlus,
        dialog: {
          title: t.add.title,
          description: t.add.description,
          body: addTitle,
        },
      }
    : {
        key: "add-guest",
        label: t.guest.add,
        icon: IconUserPlus,
        dialog: {
          title: t.guest.add,
          body: (close: () => void) => (
            <AddGuestButton
              projectId={projectId}
              options={guests}
              onDone={close}
            />
          ),
        },
      };
  const more: RowAction[] = [
    ...(canManage ? [other] : []),
    ...(canManage && mainArtist
      ? [
          {
            key: "main-artist",
            label: t.mainArtist.action,
            icon: IconMicrophone,
            dialog: {
              title: t.mainArtist.title,
              description: t.mainArtist.description(current),
              body: (close: () => void) => (
                <MainArtistForm
                  projectId={projectId}
                  artists={artists}
                  onDone={close}
                />
              ),
            },
          },
        ]
      : []),
    ...(legalHref
      ? [
          {
            key: "legal",
            label: fr.legalParticipations.link,
            icon: IconScale,
            href: legalHref,
          },
        ]
      : []),
  ];
  return (
    <div className="flex flex-wrap items-center gap-2">
      {/* The page's main gesture (PDS MIC, 02/01/2027). */}
      {canManage &&
        (guestFirst ? (
          <AddGuestButton projectId={projectId} options={guests} />
        ) : (
          <DialogButton
            label={t.add.button}
            icon={IconPlus}
            variant="default"
            size="default"
            title={t.add.title}
            description={t.add.description}
          >
            {addTitle}
          </DialogButton>
        ))}
      {/* One gesture left: a button, never a menu of one. */}
      {more.length === 1 && more[0].href ? (
        <ViewLink
          href={more[0].href}
          className={buttonVariants({
            variant: canManage ? "ghost" : "outline",
            size: "sm",
          })}
        >
          <ButtonRoll>{more[0].label}</ButtonRoll>
        </ViewLink>
      ) : more.length === 1 && more[0].dialog && more[0].key !== "add-guest" ? (
        <DialogButton
          label={more[0].label}
          variant="ghost"
          title={more[0].dialog.title}
          description={more[0].dialog.description ?? ""}
        >
          {more[0].dialog.body}
        </DialogButton>
      ) : (
        <RowActions label={t.board.more} actions={more} />
      )}
    </div>
  );
}
