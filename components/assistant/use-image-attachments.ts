"use client";

import type { FileUIPart } from "ai";
import { useEffect, useRef, useState } from "react";

import {
  ASSISTANT_IMAGE_ROUTE,
  assistantFileProblem,
  assistantFileTypeOf,
  cleanAttachmentName,
  isAssistantSheetType,
  MAX_IMAGES_PER_MESSAGE,
  MAX_SHEETS_PER_MESSAGE,
} from "@/lib/assistant/image-rules";
import { assistant } from "@/lib/i18n/fr/assistant";
import { shrinkImage } from "@/lib/images/shrink-image";

const fr = { assistant };

export type AttachedImage = {
  id: string;
  // An image shows as a square, a table (.xlsx, .csv) as a chip with its name.
  kind: "image" | "sheet";
  name: string;
  // Shown at once, from the file itself, while it is sent (an image only).
  preview: string;
  status: "uploading" | "ready" | "failed";
  part?: FileUIPart;
};

async function upload(file: File, sheet: boolean): Promise<FileUIPart | null> {
  const body = new FormData();
  // A table is sent as it is: only an image is shrunk.
  body.set("file", sheet ? file : await shrinkImage(file));
  const response = await fetch(ASSISTANT_IMAGE_ROUTE, {
    method: "POST",
    body,
  }).catch(() => null);
  if (!response?.ok) return null;
  const data = (await response.json()) as {
    url: string;
    mediaType: string;
    filename?: string;
  };
  return {
    type: "file",
    url: data.url,
    mediaType: data.mediaType,
    ...(data.filename ? { filename: data.filename } : {}),
  };
}

/**
 * The images and tables joined to the question being written
 * (docs/ASSISTANT.md § 2 quinquies): each one is sent as soon as it is
 * added (an image shrunk first), so the question leaves without waiting.
 * `error` says why one was refused, until the next gesture.
 */
export function useImageAttachments() {
  const t = fr.assistant.images;
  const [images, setImages] = useState<AttachedImage[]>([]);
  const [error, setError] = useState<string | null>(null);
  // Read when the composer goes away: previews still shown are released.
  const shown = useRef<AttachedImage[]>([]);
  useEffect(() => {
    shown.current = images;
  });
  useEffect(
    () => () =>
      shown.current.forEach((i) => i.preview && URL.revokeObjectURL(i.preview)),
    [],
  );

  const update = (id: string, change: Partial<AttachedImage>) =>
    setImages((list) =>
      list.map((i) => (i.id === id ? { ...i, ...change } : i)),
    );

  function add(files: File[]) {
    setError(null);
    let room = MAX_IMAGES_PER_MESSAGE - shown.current.length;
    let sheetRoom =
      MAX_SHEETS_PER_MESSAGE -
      shown.current.filter((i) => i.kind === "sheet").length;
    const problems = files.map(assistantFileProblem);
    if (problems.includes("type")) setError(t.problem.type);
    else if (problems.includes("size")) setError(t.problem.size);

    for (const [index, file] of files.entries()) {
      if (problems[index] !== null) continue;
      const sheet = isAssistantSheetType(assistantFileTypeOf(file) ?? "");
      if (room <= 0) {
        setError(t.problem.count(MAX_IMAGES_PER_MESSAGE));
        break;
      }
      if (sheet && sheetRoom <= 0) {
        setError(t.problem.sheetCount(MAX_SHEETS_PER_MESSAGE));
        continue;
      }
      room--;
      if (sheet) sheetRoom--;
      const image: AttachedImage = {
        id: crypto.randomUUID(),
        kind: sheet ? "sheet" : "image",
        name: cleanAttachmentName(file.name),
        preview: sheet ? "" : URL.createObjectURL(file),
        status: "uploading",
      };
      setImages((list) => [...list, image]);
      void upload(file, sheet).then((part) => {
        update(
          image.id,
          part ? { status: "ready", part } : { status: "failed" },
        );
        if (!part) setError(t.problem.failed);
      });
    }
  }

  function remove(id: string) {
    setError(null);
    const image = shown.current.find((i) => i.id === id);
    if (!image) return;
    if (image.preview) URL.revokeObjectURL(image.preview);
    setImages((list) => list.filter((i) => i.id !== id));
    // Taken back before sending: nothing keeps it.
    if (image.part)
      void fetch(
        `${ASSISTANT_IMAGE_ROUTE}?url=${encodeURIComponent(image.part.url)}`,
        { method: "DELETE" },
      ).catch(() => undefined);
  }

  /** Sent with the question: the bubble shows them from their address now. */
  function clear() {
    shown.current.forEach((i) => i.preview && URL.revokeObjectURL(i.preview));
    setImages([]);
    setError(null);
  }

  return {
    images,
    error,
    setError,
    add,
    remove,
    clear,
    uploading: images.some((i) => i.status === "uploading"),
    failed: images.some((i) => i.status === "failed"),
    parts: images.flatMap((i) => (i.part ? [i.part] : [])),
  };
}
