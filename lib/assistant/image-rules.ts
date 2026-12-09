// Files joined to a question to PO (docs/ASSISTANT.md § 2 quinquies): images
// and tables (.xlsx, .csv), bucket, accepted files and the address a message
// keeps. Client-safe: the browser checks before uploading, the route and the
// bucket check the same.

export const ASSISTANT_IMAGE_BUCKET = "assistant-images";
export const MAX_ASSISTANT_IMAGE_BYTES = 5 * 1024 * 1024;
/** Joined to one question, images and tables together. */
export const MAX_IMAGES_PER_MESSAGE = 4;
/** Read by PO in one conversation, images and tables together: every
 * question resends the earlier ones. */
export const MAX_IMAGES_PER_CONVERSATION = 12;
/** Tables joined to one question (within the 4 files). */
export const MAX_SHEETS_PER_MESSAGE = 2;

/** What the models read (Claude, Ministral): PNG, JPEG, WebP, GIF. */
export const ASSISTANT_IMAGE_EXTENSIONS: Record<
  string,
  "jpg" | "png" | "webp" | "gif"
> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

const XLSX_TYPE =
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
const CSV_TYPE = "text/csv";

/** Tables read by the server as text (lib/assistant/sheets.ts), never sent
 * to the model as files. The old .xls format is not read. */
export const ASSISTANT_SHEET_EXTENSIONS: Record<string, "xlsx" | "csv"> = {
  [XLSX_TYPE]: "xlsx",
  [CSV_TYPE]: "csv",
};

const ASSISTANT_FILE_EXTENSIONS: Record<string, string> = {
  ...ASSISTANT_IMAGE_EXTENSIONS,
  ...ASSISTANT_SHEET_EXTENSIONS,
};

/** The file input's `accept`: the types, and the tables' extensions (a
 * browser may give a .csv no type, or Excel's). */
export const ASSISTANT_FILE_ACCEPT = [
  ...Object.keys(ASSISTANT_FILE_EXTENSIONS),
  ".xlsx",
  ".csv",
].join(",");

export function isAssistantSheetType(mediaType: string): boolean {
  return mediaType in ASSISTANT_SHEET_EXTENSIONS;
}

export function isAssistantFileType(mediaType: string): boolean {
  return mediaType in ASSISTANT_FILE_EXTENSIONS;
}

/** The type a file is kept under: its own when accepted, else a table's
 * read from its name (Windows gives a .csv Excel's type, some browsers
 * none). Null when PO does not read it. */
export function assistantFileTypeOf(file: {
  type: string;
  name: string;
}): string | null {
  if (isAssistantFileType(file.type)) return file.type;
  const extension = /\.([a-z0-9]+)$/i.exec(file.name)?.[1]?.toLowerCase();
  if (extension === "xlsx") return XLSX_TYPE;
  if (extension === "csv") return CSV_TYPE;
  return null;
}

/** The extension a stored file is named with. */
export function assistantFileExtension(mediaType: string): string | null {
  return ASSISTANT_FILE_EXTENSIONS[mediaType] ?? null;
}

const MAX_NAME_LENGTH = 80;

/** A table's name as shown (« Budgets 2027.xlsx »): no folder, no control
 * character, one line, bounded with its extension kept. */
export function cleanAttachmentName(name: string): string {
  const base = (name.split(/[\\/]/).pop() ?? "")
    .replace(/\p{Cc}/gu, "")
    .replace(/\s+/g, " ")
    .trim();
  if (base.length <= MAX_NAME_LENGTH) return base;
  const extension = /\.[a-z0-9]{1,5}$/i.exec(base)?.[0] ?? "";
  return `${base.slice(0, MAX_NAME_LENGTH - extension.length - 1).trimEnd()}…${extension}`;
}

/** A message keeps the file's address in the app, never its bytes: the
 * history stays light, and the file is read with the viewer's session. */
export const ASSISTANT_IMAGE_ROUTE = "/api/assistant/images";

const PATH = /^[0-9a-f-]{36}\/[0-9a-f-]{36}\.(jpg|png|webp|gif|xlsx|csv)$/;

/** "<person_id>/<uuid>.<ext>", as the bucket's policies read it. */
export function isAssistantImagePath(path: string): boolean {
  return PATH.test(path);
}

export function assistantImageUrl(path: string): string {
  return `${ASSISTANT_IMAGE_ROUTE}/${path}`;
}

/** The stored path behind a file's address; null for any other address. */
export function assistantImagePathOf(url: string): string | null {
  const prefix = `${ASSISTANT_IMAGE_ROUTE}/`;
  if (!url.startsWith(prefix)) return null;
  const path = url.slice(prefix.length);
  return isAssistantImagePath(path) ? path : null;
}

/** Why a file is refused, before any upload; null when it fits. */
export function assistantFileProblem(file: File): "type" | "size" | null {
  if (!assistantFileTypeOf(file)) return "type";
  if (file.size > MAX_ASSISTANT_IMAGE_BYTES) return "size";
  return null;
}
