import { Cancel01Icon, ImageUpload01Icon } from "@hugeicons/core-free-icons";
import { useEffect, useId, useMemo, useState, type DragEvent } from "react";
import { cn } from "@/lib/cn";
import { Icon } from "./Icon";
import { IconButton } from "./IconButton";

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

export type ImageSlots = (File | null)[];

interface ImageDropProps {
  legend: string;
  value: ImageSlots;
  onChange: (value: ImageSlots) => void;
  /** Images already on the product, shown until new files are chosen. */
  existing?: readonly string[];
  error?: string;
  hint?: string;
  disabled?: boolean;
}

/** Why a file can't be used, or null. Mirrors the API's limits (images only, 5 MB). */
const rejectReason = (file: File) => {
  if (!file.type.startsWith("image/")) return `${file.name} isn't an image`;
  if (file.size > MAX_IMAGE_BYTES) return `${file.name} is over 5 MB`;
  return null;
};

/** Object URLs for previews, revoked when the files change or the form unmounts. */
const usePreviews = (files: ImageSlots) => {
  const urls = useMemo(
    () => files.map((file) => (file ? URL.createObjectURL(file) : null)),
    [files],
  );
  useEffect(
    () => () => {
      for (const url of urls) if (url) URL.revokeObjectURL(url);
    },
    [urls],
  );
  return urls;
};

/**
 * Four image slots. Each is a label around a visually hidden file input, so click,
 * keyboard (Enter/Space) and drag-and-drop all work. Dropping several files fills the
 * free slots from the one dropped on.
 */
export const ImageDrop = ({
  legend,
  value,
  onChange,
  existing = [],
  error,
  hint,
  disabled,
}: ImageDropProps) => {
  const id = useId();
  const previews = usePreviews(value);
  const [dragOver, setDragOver] = useState<number | null>(null);
  const [rejected, setRejected] = useState<string | null>(null);
  const showingExisting = existing.length > 0 && value.every((file) => file === null);

  const place = (from: number, files: File[]) => {
    const reasons = files.map(rejectReason).filter((reason): reason is string => reason !== null);
    setRejected(reasons[0] ?? null);
    const accepted = files.filter((file) => rejectReason(file) === null);
    if (accepted.length === 0) return;
    const next = [...value];
    // The slot dropped on is replaced; extra files fill the empty slots in order
    const order = [from, ...next.keys()].filter(
      (index, position, all) => all.indexOf(index) === position && (index === from || !next[index]),
    );
    accepted.slice(0, order.length).forEach((file, position) => {
      const index = order[position];
      if (index !== undefined) next[index] = file;
    });
    onChange(next);
  };

  const remove = (index: number) => {
    const next = [...value];
    next[index] = null;
    onChange(next);
  };

  const onDrop = (event: DragEvent, index: number) => {
    event.preventDefault();
    setDragOver(null);
    if (!disabled) place(index, [...event.dataTransfer.files]);
  };

  const message = rejected ?? error;

  return (
    <fieldset
      className="min-w-0 space-y-2"
      aria-describedby={message ? `${id}-error` : hint ? `${id}-hint` : undefined}
      disabled={disabled}
    >
      <legend className="mb-1.5 text-sm font-medium text-ink">{legend}</legend>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
        {value.map((file, index) => {
          const inputId = `${id}-slot-${index}`;
          const src = previews[index] ?? (showingExisting ? existing[index] : undefined);
          return (
            <div key={index} className="relative">
              <label
                htmlFor={inputId}
                onDragOver={(event) => {
                  event.preventDefault();
                  setDragOver(index);
                }}
                onDragLeave={() => setDragOver(null)}
                onDrop={(event) => onDrop(event, index)}
                className={cn(
                  "group relative flex aspect-[13/15] cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden rounded-xs border bg-surface text-center transition-colors duration-150 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent",
                  src
                    ? "border-rule"
                    : "border-dashed border-muted/60 hover:border-ink hover:bg-surface-2",
                  dragOver === index && "border-solid border-ink bg-surface-2",
                  error && !src && index === 0 && "border-danger",
                  disabled && "cursor-not-allowed opacity-60",
                )}
              >
                <input
                  id={inputId}
                  type="file"
                  accept="image/*"
                  multiple
                  className="sr-only"
                  aria-label={src ? `Replace image ${index + 1}` : `Add image ${index + 1}`}
                  onChange={(event) => {
                    place(index, [...(event.target.files ?? [])]);
                    event.target.value = "";
                  }}
                />
                {src ? (
                  <>
                    <img
                      src={src}
                      alt=""
                      className="absolute inset-0 size-full object-cover dark:brightness-92"
                    />
                    <span className="caption absolute bottom-0 left-0 bg-paper/90 px-2 py-1 text-ink">
                      {index === 0 ? "Cover" : `No. ${index + 1}`}
                      {showingExisting && " · current"}
                    </span>
                  </>
                ) : (
                  <>
                    <Icon
                      icon={ImageUpload01Icon}
                      size={22}
                      className="text-muted group-hover:text-ink"
                    />
                    <span className="px-2 text-xs text-muted">
                      <span className="font-medium text-ink">
                        {index === 0 ? "Cover image" : `Image ${index + 1}`}
                      </span>
                      <span className="block">Drop or browse</span>
                    </span>
                  </>
                )}
              </label>
              {file && (
                <IconButton
                  icon={Cancel01Icon}
                  label={`Remove image ${index + 1}`}
                  size={16}
                  tooltipAlign="end"
                  onClick={() => remove(index)}
                  wrapperClassName="absolute top-1.5 right-1.5"
                  className="size-8 bg-paper/90 hover:bg-paper"
                />
              )}
            </div>
          );
        })}
      </div>
      {message ? (
        <p id={`${id}-error`} className="text-xs text-danger" role={rejected ? "alert" : undefined}>
          {message}
        </p>
      ) : (
        hint && (
          <p id={`${id}-hint`} className="text-xs text-muted">
            {hint}
          </p>
        )
      )}
    </fieldset>
  );
};
