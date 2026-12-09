"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";

import {
  ComposerAddMenu,
  ComposerMentionButton,
  type ComposerPreset,
} from "@/components/assistant/composer-add-menu";
import { ComposerImages } from "@/components/assistant/composer-images";
import { ComposerSend } from "@/components/assistant/composer-send";
import { LinkChips } from "@/components/assistant/link-chips";
import { LinkPicker } from "@/components/assistant/link-picker";
import type { Question } from "@/components/assistant/question";
import { useComposerLinks } from "@/components/assistant/use-composer-links";
import { useImageAttachments } from "@/components/assistant/use-image-attachments";
import { FieldError } from "@/components/auth/form-message";
import { Textarea } from "@/components/ui/textarea";
import { useFileDrop } from "@/components/ui/use-file-drop";
import { useVoiceInput } from "@/components/voice/use-voice-input";
import {
  VoiceInputBar,
  VoiceInputButton,
  VoiceInputStatus,
} from "@/components/voice/voice-input";
import { ASSISTANT_FILE_ACCEPT } from "@/lib/assistant/image-rules";
import type { PoLink } from "@/lib/assistant/links";
import { assistant } from "@/lib/i18n/fr/assistant";
import { voice } from "@/lib/i18n/fr/voice";
import { cn } from "@/lib/utils";

const fr = { assistant, voice };

// A table pasted from Excel fits (ticket of 02/12/2026).
export const MAX_LENGTH = 8000;

/**
 * PO's box (Sacha 01/12/2026, after Accordee's chat): a white card, the text
 * on top, then a row of bare icons. « + » adds an image, a table (.xlsx,
 * .csv) or a PDS OS record to the message, or asks PO one of the usual things; « @ » links a record
 * at once. `onAsk` receives a trimmed text within MAX_LENGTH, its files
 * (images and tables) and its links. Dictated text joins what was typed;
 * with `voiceFirst` (Espace Espace) it listens at once and sends what was
 * dictated. Files also come by a drop or ⌘V (docs/ASSISTANT.md
 * § 2 quinquies).
 */
export function AssistantComposer({
  onAsk,
  onStop,
  busy,
  compact = false,
  voiceFirst = false,
  autoFocus = false,
  placeholder = fr.assistant.placeholder,
  onType,
  flat = false,
}: {
  onAsk: (question: Question) => void;
  onStop: () => void;
  busy: boolean;
  compact?: boolean;
  voiceFirst?: boolean;
  autoFocus?: boolean;
  placeholder?: string;
  // What is typed, as it is typed (Finance's « Je veux… » suggestions).
  onType?: (text: string) => void;
  // Square corners, the send button a black square (Finance's « Je veux… »,
  // after Midday's assistant box, Sacha 15/11/2026).
  flat?: boolean;
}) {
  const t = fr.assistant;
  const [input, setInput] = useState("");
  const links = useComposerLinks();
  const formRef = useRef<HTMLFormElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const images = useImageAttachments();
  const drop = useFileDrop({ multiple: true, onFiles: images.add });
  // The box takes pasted files (drop's ref) and anchors the link search.
  const dropRef = drop.handlers.ref;
  const formRefs = useCallback(
    (node: HTMLFormElement | null) => {
      formRef.current = node;
      return dropRef(node);
    },
    [dropRef],
  );
  const voice = useVoiceInput((text) => {
    const joined = [inputRef.current?.value.trim(), text]
      .filter(Boolean)
      .join(" ")
      .slice(0, MAX_LENGTH);
    if (voiceFirst) return ask(joined);
    type(joined);
    inputRef.current?.focus();
  });
  // Listening: cancel and validate replace the microphone and send buttons.
  const listening = voice.phase === "requesting" || voice.phase === "recording";

  // Opened to talk: listening starts with the window, once.
  const listened = useRef(false);
  useEffect(() => {
    if (!voiceFirst || listened.current) return;
    listened.current = true;
    voice.toggle();
    // The voice helpers change identity on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [voiceFirst]);

  function type(text: string) {
    setInput(text);
    onType?.(text);
  }

  function ask(question: string) {
    const text = question.trim();
    if (busy || text.length > MAX_LENGTH) return;
    if (images.uploading) return images.setError(t.images.waiting);
    if (images.failed) return images.setError(t.images.retryFailed);
    if (!text && images.parts.length === 0) return;
    onAsk({ text, images: images.parts, links: links.links });
    type("");
    links.clear();
    images.clear();
  }

  function link(picked: PoLink) {
    if (links.add(picked)) inputRef.current?.focus();
  }

  function preset(chosen: ComposerPreset) {
    if (chosen.send) return ask(chosen.prompt);
    // Waits for its end (« Rédige un mail à … »), the caret after it.
    type(chosen.prompt);
    requestAnimationFrame(() => {
      const field = inputRef.current;
      field?.focus();
      field?.setSelectionRange(chosen.prompt.length, chosen.prompt.length);
    });
  }

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    // Send stays enabled: with nothing typed, back to the input.
    if (!input.trim()) inputRef.current?.focus();
    ask(input);
  };
  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault();
      // While dictating, Enter ends the dictation: the text is read first.
      if (voice.phase === "recording") voice.toggle();
      else ask(input);
    }
  };
  const error = images.error ?? links.error;

  return (
    <>
      <VoiceInputStatus phase={voice.phase} error={voice.error} />
      <form
        onSubmit={onSubmit}
        {...drop.handlers}
        ref={formRefs}
        aria-describedby={error ? "assistant-composer-error" : undefined}
        className={cn(
          "flex flex-col gap-2 border border-[color:var(--border-default)] bg-background transition-[border-color] duration-[var(--duration-fast)] ease-[var(--ease-standard)] has-[textarea:focus-visible]:border-[color:var(--text-tertiary)]",
          // A file held over the box: it takes it.
          drop.dragging && "border-ring",
          // Compact: at the foot of a conversation, where the answers need
          // the room: one line and its buttons (Sacha, 07/12/2026).
          compact ? "gap-1 p-2" : "min-h-36 p-4",
          flat ? "rounded-none" : "rounded-xl",
        )}
      >
        <input
          ref={fileRef}
          type="file"
          accept={ASSISTANT_FILE_ACCEPT}
          multiple
          hidden
          onChange={(event) => {
            images.add([...(event.target.files ?? [])]);
            event.target.value = "";
          }}
        />
        <ComposerImages images={images.images} onRemove={images.remove} />
        <LinkChips links={links.links} onRemove={links.remove} />
        <label htmlFor="assistant-input" className="sr-only">
          {t.label}
        </label>
        <Textarea
          ref={inputRef}
          id="assistant-input"
          value={input}
          onChange={(e) => type(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder={listening ? fr.voice.input.listening : placeholder}
          rows={1}
          maxLength={MAX_LENGTH}
          // The box is the field: no fill of its own, in dark mode too.
          className="max-h-60 min-h-0 grow resize-none rounded-none border-0 bg-transparent px-1 py-0.5 text-base focus-visible:ring-0 md:text-base dark:bg-transparent"
          // Read-only, not disabled: it takes the focus back with the text.
          readOnly={voice.phase === "transcribing"}
          autoFocus={autoFocus}
          aria-busy={voice.phase === "transcribing"}
        />
        <div className="flex items-center gap-1">
          {!listening && (
            <>
              <ComposerAddMenu
                onAttach={() => fileRef.current?.click()}
                onLink={() => links.setPicking(true)}
                onPreset={preset}
                disabled={busy}
              />
              <ComposerMentionButton
                open={links.picking}
                onClick={() => links.setPicking(true)}
              />
            </>
          )}
          <span className="grow" />
          {listening ? (
            <VoiceInputBar
              phase={voice.phase}
              elapsed={voice.elapsed}
              meterRef={voice.meter}
              onCancel={voice.cancel}
              onFinish={voice.toggle}
            />
          ) : (
            <>
              <VoiceInputButton
                phase={voice.phase}
                onToggle={voice.toggle}
                disabled={busy}
                quiet
              />
              <ComposerSend busy={busy} onStop={onStop} square={flat} />
            </>
          )}
        </div>
      </form>
      <LinkPicker
        open={links.picking}
        onOpenChange={(open) => {
          links.setPicking(open);
          if (!open) inputRef.current?.focus();
        }}
        anchor={formRef}
        linked={links.links}
        onPick={link}
      />
      <FieldError id="assistant-composer-error">
        {error ?? undefined}
      </FieldError>
    </>
  );
}
