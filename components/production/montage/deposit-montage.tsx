"use client";

import { useRef, useState } from "react";

import { FieldError } from "@/components/auth/form-message";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { productionMontage } from "@/lib/i18n/fr/production-montage";
import { MAX_PRODUCTION_FILE_BYTES } from "@/lib/production/files/rules";
import { uploadProductionFile } from "@/lib/production/files/upload";
import type { PostScope } from "@/lib/production/post/types";
import { savePostVersion } from "@/lib/production/post/version-actions";

const t = productionMontage.deposit;
const HTTPS = /^https:\/\/\S+\.\S+$/;

/** One link and its button, or a file: the deposit of a version, on the
 * project's page and on the editor's. `deposit`: what sends it. */
export function DepositFields({
  number,
  main,
  pending,
  error,
  onError,
  onDeposit,
}: {
  number: number;
  // The page's own gesture, else second to the editor's link.
  main: boolean;
  pending: boolean;
  error: string | null;
  onError: (error: string | null) => void;
  onDeposit: (media: { url: string } | { file: File }) => void;
}) {
  const [url, setUrl] = useState("");
  const picker = useRef<HTMLInputElement>(null);
  const deposit = () => {
    const link = url.trim();
    if (!HTTPS.test(link)) {
      onError(t.missing);
      return document.getElementById("montage-url")?.focus();
    }
    onDeposit({ url: link });
  };
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor="montage-url">
        {number === 1 ? t.url : t.urlOf(number)}
      </Label>
      <div className="flex flex-wrap gap-2">
        <Input
          id="montage-url"
          type="url"
          autoComplete="off"
          value={url}
          placeholder={t.placeholder}
          maxLength={2000}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "montage-url-error" : undefined}
          className="h-10 min-w-48 flex-1"
          onChange={(e) => {
            onError(null);
            setUrl(e.target.value);
          }}
          onKeyDown={(e) => {
            if (e.key !== "Enter") return;
            e.preventDefault();
            deposit();
          }}
        />
        <Button
          variant={main ? "default" : "outline"}
          className="h-10"
          disabled={pending}
          onClick={deposit}
        >
          {pending ? t.sending : t.submit}
        </Button>
        <Button
          variant="outline"
          className="h-10"
          disabled={pending}
          onClick={() => picker.current?.click()}
        >
          {t.file}
        </Button>
        <input
          ref={picker}
          type="file"
          accept="video/*"
          hidden
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (!file) return;
            if (file.size > MAX_PRODUCTION_FILE_BYTES)
              return onError(t.tooLarge);
            onError(null);
            onDeposit({ file });
          }}
        />
      </div>
      <FieldError id="montage-url-error">{error ?? undefined}</FieldError>
    </div>
  );
}

/** The video deposited by whoever organises, the editor staying its author;
 * submitted at once, whoever decides is told. */
export function DepositMontage({
  scope,
  number,
  author,
  draftId,
  main,
}: {
  scope: PostScope;
  number: number;
  // "contact:<id>", "person:<id>" or "": the editor.
  author: string;
  // A draft left by the former screen takes the video, never a second one.
  draftId: string | null;
  main: boolean;
}) {
  const { pending, error, setError, run } = useWriteSubmit(
    undefined,
    t.done(number),
  );
  return (
    <section className="flex flex-col gap-3 border-t border-[color:var(--border-hairline)] pt-5 first:border-t-0 first:pt-0">
      <h4 className="font-medium">
        {main ? (number === 1 ? t.first : t.next(number)) : t.self}
      </h4>
      <DepositFields
        number={number}
        main={main}
        pending={pending}
        error={error}
        onError={setError}
        onDeposit={(media) =>
          run(async () => {
            let fileId: string | null = null;
            if ("file" in media) {
              const uploaded = await uploadProductionFile({
                ...scope,
                kind: "version",
                note: "",
                file: media.file,
              });
              if (!uploaded.ok) return uploaded;
              fileId = uploaded.fileId;
            }
            return savePostVersion({
              projectId: scope.projectId,
              sheetId: scope.sheetId,
              versionId: draftId ?? undefined,
              holder: author,
              fileId,
              url: "url" in media ? media.url : "",
              notes: "",
              target: "review",
            });
          })
        }
      />
    </section>
  );
}
