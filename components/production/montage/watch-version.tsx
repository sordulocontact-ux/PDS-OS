"use client";

import { IconXmark } from "nucleo-sharp-essential";
import { useRef, useState } from "react";

import { FieldError } from "@/components/auth/form-message";
import { FileTile, hostOf } from "@/components/production/montage/file-tile";
import { Button } from "@/components/ui/button";
import { IconAction } from "@/components/ui/icon-action";
import { Input } from "@/components/ui/input";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { productionMontage } from "@/lib/i18n/fr/production-montage";
import { playable } from "@/lib/production/post/montage";
import {
  approveMontage,
  askCorrections,
} from "@/lib/production/post/montage-actions";
import {
  addPostComment,
  deletePostComment,
} from "@/lib/production/post/review-actions";
import { formatTimecode, parseTimecode } from "@/lib/production/post/timecode";
import type { PostComment, PostVersion } from "@/lib/production/post/types";

const t = productionMontage.watch;

/**
 * A version watched (proto « La page Montage »): its video, a feedback
 * written at the moment it is stopped (or on the whole video), then
 * « Valider » and « Demander des corrections », which sends every feedback;
 * the feedback beside it, each moment a button that takes the video there. A
 * link opens where it is: its moment is typed. `decide` false: read only.
 */
export function WatchVersion({
  projectId,
  version: v,
  decide,
  viewer,
}: {
  projectId: string;
  version: PostVersion;
  decide: boolean;
  // Who reads it: their own feedback may be removed.
  viewer: string | null;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const [time, setTime] = useState(0);
  const src = playable(v);
  const href = v.file?.href ?? v.url;
  const seek = (ms: number) => {
    if (!video.current) return;
    video.current.currentTime = ms / 1000;
    video.current.scrollIntoView({ block: "nearest" });
  };
  return (
    <div className="@container">
      <div className="grid gap-5 @2xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-3">
          {src ? (
            <video
              ref={video}
              src={src}
              controls
              playsInline
              preload="metadata"
              className="aspect-video w-full rounded-lg bg-black"
              onTimeUpdate={(e) => setTime(e.currentTarget.currentTime * 1000)}
            />
          ) : (
            href && (
              <ul className="flex flex-col">
                <FileTile
                  kind="link"
                  name={t.openVersion(v.number)}
                  detail={v.file?.fileName ?? hostOf(href)}
                  href={href}
                />
              </ul>
            )
          )}
          {decide && (
            <Decide
              projectId={projectId}
              version={v}
              time={src ? time : null}
            />
          )}
        </div>
        <Comments
          projectId={projectId}
          version={v}
          onSeek={src ? seek : null}
          viewer={decide ? viewer : null}
        />
      </div>
    </div>
  );
}

function Decide({
  projectId,
  version: v,
  time,
}: {
  projectId: string;
  version: PostVersion;
  // Where the video is; null: a link, the moment is typed.
  time: number | null;
}) {
  const [text, setText] = useState("");
  const [whole, setWhole] = useState(false);
  const [moment, setMoment] = useState("");
  const [fault, setFault] = useState<{ field: string; text: string } | null>(
    null,
  );
  const comment = useWriteSubmit(() => {
    setText("");
    setMoment("");
    setWhole(false);
    document.getElementById("montage-comment")?.focus();
  }, t.added);
  const decision = useWriteSubmit(undefined, t.asked);
  const fail = (field: string, message: string) => {
    setFault({ field, text: message });
    document.getElementById(field)?.focus();
  };
  const error = fault?.text ?? comment.error ?? decision.error;
  const timecode =
    time === null ? moment.trim() : whole ? "" : formatTimecode(time);
  const write = () =>
    addPostComment({
      projectId,
      versionId: v.id,
      timecode,
      category: "edit",
      body: text,
      fileId: null,
    });
  // Said in red when the feedback cannot be written.
  const ready = () => {
    if (!text.trim()) {
      fail("montage-comment", t.commentMissing);
      return false;
    }
    if (!parseTimecode(timecode).ok) {
      fail("montage-moment", t.timeInvalid);
      return false;
    }
    return true;
  };
  return (
    <>
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center gap-2">
          {time === null ? (
            <Input
              id="montage-moment"
              aria-label={t.time}
              value={moment}
              placeholder={t.timePlaceholder}
              inputMode="numeric"
              maxLength={8}
              autoComplete="off"
              aria-invalid={fault?.field === "montage-moment" || undefined}
              className="h-10 w-20 text-center"
              onChange={(e) => {
                setFault(null);
                setMoment(e.target.value);
              }}
            />
          ) : (
            <Button
              variant="outline"
              className="h-10 tabular-nums"
              aria-label={whole ? t.wholeHint : t.atHint}
              title={whole ? t.wholeHint : t.atHint}
              onClick={() => setWhole(!whole)}
            >
              {whole ? t.whole : t.at(formatTimecode(time))}
            </Button>
          )}
          <Input
            id="montage-comment"
            aria-label={t.comment}
            value={text}
            placeholder={t.comment}
            maxLength={2000}
            autoComplete="off"
            aria-invalid={fault?.field === "montage-comment" || undefined}
            aria-describedby={error ? "montage-comment-error" : undefined}
            className="h-10 min-w-0 flex-1"
            onChange={(e) => {
              setFault(null);
              setText(e.target.value);
            }}
            onKeyDown={(e) => {
              if (e.key !== "Enter" || e.nativeEvent.isComposing) return;
              e.preventDefault();
              if (!comment.pending && ready()) comment.run(write);
            }}
          />
        </div>
        <FieldError id="montage-comment-error">{error ?? undefined}</FieldError>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button
          disabled={decision.pending}
          onClick={() =>
            decision.run(
              () => approveMontage({ projectId, versionId: v.id }),
              t.approved(v.number),
            )
          }
        >
          {t.approve}
        </Button>
        <Button
          variant="outline"
          disabled={decision.pending}
          onClick={() => {
            // What is being written goes with the others.
            const writing = text.trim() !== "";
            if ((writing || v.comments.length === 0) && !ready()) return;
            decision.run(async () => {
              if (writing) {
                const added = await write();
                if (!added.ok) return added;
              }
              return askCorrections({ projectId, versionId: v.id });
            });
          }}
        >
          {t.corrections}
        </Button>
      </div>
    </>
  );
}

function Comments({
  projectId,
  version: v,
  onSeek,
  viewer,
}: {
  projectId: string;
  version: PostVersion;
  onSeek: ((ms: number) => void) | null;
  viewer: string | null;
}) {
  const { pending, error, run } = useWriteSubmit(undefined, t.removed);
  if (v.comments.length === 0 && !v.decisionNote) return <div />;
  return (
    <div className="flex min-w-0 flex-col">
      {v.decisionNote && (
        <p className="pb-3 whitespace-pre-line">{v.decisionNote}</p>
      )}
      <ul
        aria-label={t.comments(v.number)}
        className="flex flex-col [&>li+li]:border-t [&>li+li]:border-[color:var(--border-hairline)]"
      >
        {v.comments.map((c) => (
          <li key={c.id} className="flex items-start gap-3 py-2.5 first:pt-0">
            <Moment comment={c} onSeek={onSeek} />
            <span className="flex min-w-0 flex-1 flex-col pt-1">
              <span className="break-words whitespace-pre-line">{c.body}</span>
              <span className="text-body-sm text-[color:var(--text-secondary)]">
                {c.authorName}
              </span>
            </span>
            {viewer === c.authorName && c.requestId === null && (
              <IconAction
                label={t.remove(c.body)}
                icon={IconXmark}
                variant="ghost"
                size="icon-sm"
                disabled={pending}
                onClick={() =>
                  run(() => deletePostComment({ projectId, commentId: c.id }))
                }
              />
            )}
          </li>
        ))}
      </ul>
      <FieldError id="montage-comments-error">{error ?? undefined}</FieldError>
    </div>
  );
}

function Moment({
  comment: c,
  onSeek,
}: {
  comment: PostComment;
  onSeek: ((ms: number) => void) | null;
}) {
  const ms = c.timecodeMs;
  if (ms === null)
    return (
      <span className="w-14 shrink-0 pt-1 text-center text-body-sm text-[color:var(--text-secondary)]">
        {t.general}
      </span>
    );
  const label = formatTimecode(ms);
  return onSeek ? (
    <Button
      variant="outline"
      size="sm"
      className="w-14 shrink-0 px-0 tabular-nums"
      aria-label={t.goTo(label)}
      onClick={() => onSeek(ms)}
    >
      {label}
    </Button>
  ) : (
    <span className="w-14 shrink-0 pt-1 text-center text-body-sm font-medium tabular-nums">
      {label}
    </span>
  );
}
