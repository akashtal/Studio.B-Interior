"use client";

import { startTransition, useActionState, useRef, useState, type FormEvent, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import type { Category, ProjectImage } from "@/lib/projects";
import { getUploadSignature, type FormState } from "./actions";
import styles from "./admin.module.css";

type UploadFolder = "projects" | "reels" | "blog" | "publications";
type Uploaded = { src: string; width: number; height: number };

const MAX_BYTES = 8 * 1024 * 1024;
const TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];

/** Checks size and type before anything is sent. Returns an error message, or "" if the file is fine. */
function checkFile(f: File) {
  if (!TYPES.includes(f.type)) return `“${f.name}” isn't a JPG, PNG, WebP or AVIF image.`;
  if (f.size > MAX_BYTES) return `“${f.name}” is larger than 8 MB. Please choose a smaller image.`;
  return "";
}

/**
 * Sends one image straight from the browser to Cloudinary. The server only signs the request
 * (getUploadSignature), so the file never passes through this site's server.
 */
async function uploadToCloudinary(file: File, folder: UploadFolder, onProgress?: (pct: number) => void): Promise<Uploaded> {
  const sig = await getUploadSignature(folder);
  if (sig.error !== undefined) throw new Error(sig.error);
  const body = new FormData();
  body.append("file", file);
  body.append("api_key", sig.apiKey);
  body.append("timestamp", String(sig.timestamp));
  body.append("signature", sig.signature);
  body.append("folder", sig.folder);
  body.append("allowed_formats", sig.allowed_formats);

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", sig.url);
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress?.(Math.round((e.loaded / e.total) * 100));
    xhr.onerror = () => reject(new Error("The upload failed. Check your internet connection and try again."));
    xhr.onload = () => {
      let res: { secure_url?: string; width?: number; height?: number; error?: { message?: string } } = {};
      try {
        res = JSON.parse(xhr.responseText);
      } catch {}
      if (xhr.status >= 200 && xhr.status < 300 && res.secure_url)
        resolve({ src: res.secure_url, width: res.width ?? 1200, height: res.height ?? 900 });
      else reject(new Error(res.error?.message ? `Cloudinary: ${res.error.message}` : "The upload failed. Please try again."));
    };
    xhr.send(body);
  });
}

/**
 * Runs a Server Action from a form's onSubmit instead of its `action` prop.
 * React clears a form after an `action` runs, which would also drop a chosen image whenever
 * the server rejects the save. Submitting this way keeps every field, image included, so the
 * admin only fixes what the message says. `formKey` changes after a successful save, so the
 * form can be remounted empty then.
 */
export function useAdminForm(fn: (prev: FormState, fd: FormData) => Promise<FormState>) {
  const [serverState, dispatch, pending] = useActionState<FormState, FormData>(fn, {});
  const [waitMsg, setWaitMsg] = useState<FormState | null>(null);
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // Images upload as soon as they're chosen; saving before they finish would lose them.
    if (e.currentTarget.querySelector("[data-uploading]")) {
      setWaitMsg({ error: "Please wait until the images finish uploading, then save again.", at: Date.now() });
      return;
    }
    setWaitMsg(null);
    const fd = new FormData(e.currentTarget);
    startTransition(() => dispatch(fd));
  };
  const state = waitMsg ?? serverState;
  return { state, pending, onSubmit, formKey: serverState.ok ? `ok-${serverState.at}` : "form" };
}

export function SubmitButton({
  children,
  pending: pendingText,
  busy,
}: {
  children: ReactNode;
  pending?: string;
  /** Pass the hook's `pending` when the form uses useAdminForm. */
  busy?: boolean;
}) {
  const status = useFormStatus();
  const pending = busy ?? status.pending;
  return (
    <button type="submit" className="btn btn-solid" disabled={pending} aria-disabled={pending}>
      {pending ? (pendingText ?? "Saving…") : children}
    </button>
  );
}

export function FormMessage({ state }: { state: FormState }) {
  if (state.error)
    return (
      <p className={`${styles.msg} ${styles.msgError}`} role="alert">
        {state.error}
      </p>
    );
  if (state.ok && state.message)
    return (
      <p className={`${styles.msg} ${styles.msgOk}`} role="status">
        {state.message}
      </p>
    );
  return null;
}

/**
 * Image picker with a preview. The image uploads to Cloudinary as soon as it's chosen; the form
 * then sends its URL and pixel size in hidden fields (`<name>`, `<name>Width`, `<name>Height`).
 * When editing, leaving it untouched keeps the current image (`<name>` is sent empty).
 */
export function ImageField({
  name,
  label,
  hint,
  required,
  tall,
  current,
  folder,
  onPreview,
}: {
  name: string;
  label: string;
  hint?: string;
  required?: boolean;
  tall?: boolean;
  current?: string;
  folder: UploadFolder;
  /** Called with the image being shown (a local preview while uploading), e.g. for a live card preview. */
  onPreview?: (url: string | undefined) => void;
}) {
  const [preview, setPreviewState] = useState<string | undefined>(current);
  const setPreview = (url: string | undefined) => {
    setPreviewState(url);
    onPreview?.(url);
  };
  const [uploaded, setUploaded] = useState<Uploaded | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState("");
  const run = useRef(0);

  return (
    <div className={styles.field} data-uploading={progress !== null ? "" : undefined}>
      <label className={styles.label} htmlFor={`f-${name}`}>
        {label}
        {required && " *"}
      </label>
      <div className={styles.file}>
        {preview && (
          <div className={styles.previewWrap}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={preview} alt="" className={`${styles.preview} ${tall ? styles.previewTall : ""}`} />
            {progress !== null && <span className={styles.progress}>Uploading… {progress}%</span>}
          </div>
        )}
        <input
          id={`f-${name}`}
          type="file"
          accept={TYPES.join(",")}
          required={required && !uploaded}
          className={styles.input}
          onChange={async (e) => {
            const input = e.currentTarget;
            const f = input.files?.[0];
            const id = ++run.current;
            setError("");
            setUploaded(null);
            if (!f) {
              setProgress(null);
              return setPreview(current);
            }
            const problem = checkFile(f);
            if (problem) {
              setError(problem);
              input.value = "";
              setProgress(null);
              return setPreview(current);
            }
            setPreview(URL.createObjectURL(f));
            setProgress(0);
            try {
              const img = await uploadToCloudinary(f, folder, (p) => id === run.current && setProgress(p));
              if (id !== run.current) return;
              setUploaded(img);
            } catch (err) {
              if (id !== run.current) return;
              setError((err as Error).message);
              input.value = "";
              setPreview(current);
            } finally {
              if (id === run.current) setProgress(null);
            }
          }}
        />
      </div>
      <input type="hidden" name={name} value={uploaded?.src ?? ""} />
      <input type="hidden" name={`${name}Width`} value={uploaded?.width ?? ""} />
      <input type="hidden" name={`${name}Height`} value={uploaded?.height ?? ""} />
      {error ? (
        <p className={`${styles.msg} ${styles.msgError}`}>{error}</p>
      ) : (
        hint && <p className={styles.hint}>{hint}</p>
      )}
    </div>
  );
}

type Tile = ProjectImage & { key: string; progress?: number; local?: string };

/**
 * Several photos at once (a project's gallery). Each photo uploads to Cloudinary when chosen and
 * can be moved or removed. The form sends the final list as JSON in a hidden `<name>` field.
 */
export function GalleryField({
  name,
  label,
  hint,
  current = [],
  max,
  folder,
  categories,
}: {
  name: string;
  label: string;
  hint?: string;
  current?: ProjectImage[];
  max: number;
  folder: UploadFolder;
  /** Projects: a category menu under each photo ("Same as project" leaves it untagged). */
  categories?: readonly Category[];
}) {
  const [tiles, setTiles] = useState<Tile[]>(() => current.map((g) => ({ ...g, key: g.src })));
  const [errors, setErrors] = useState<string[]>([]);
  const uploading = tiles.some((t) => t.progress !== undefined);
  const done = tiles.filter((t) => t.progress === undefined && t.src);

  const patch = (key: string, next: Partial<Tile> | null) =>
    setTiles((list) => (next ? list.map((t) => (t.key === key ? { ...t, ...next } : t)) : list.filter((t) => t.key !== key)));

  const move = (i: number, by: -1 | 1) =>
    setTiles((list) => {
      const j = i + by;
      if (j < 0 || j >= list.length) return list;
      const next = [...list];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });

  return (
    <div className={styles.field} data-uploading={uploading ? "" : undefined}>
      <span className={styles.label}>
        {label} <span className={styles.count}>({tiles.length} / {max})</span>
      </span>
      {tiles.length > 0 && (
        <ul className={styles.gallery}>
          {tiles.map((t, i) => (
            <li key={t.key} className={styles.galleryItem}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={t.local ?? t.src} alt="" className={styles.galleryImg} />
              {t.progress !== undefined && <span className={styles.progress}>{t.progress}%</span>}
              {categories && (
                <select
                  className={styles.photoCat}
                  value={t.category ?? ""}
                  onChange={(e) => patch(t.key, { category: (e.currentTarget.value || undefined) as Category | undefined })}
                  aria-label={`Category of photo ${i + 1}`}
                >
                  <option value="">Same as project</option>
                  {categories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              )}
              <div className={styles.galleryActions}>
                <button type="button" className={styles.iconBtn} onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Move photo ${i + 1} earlier`}>
                  ←
                </button>
                <button type="button" className={styles.iconBtn} onClick={() => move(i, 1)} disabled={i === tiles.length - 1} aria-label={`Move photo ${i + 1} later`}>
                  →
                </button>
                <button type="button" className={`${styles.iconBtn} ${styles.iconDanger}`} onClick={() => patch(t.key, null)} aria-label={`Remove photo ${i + 1}`}>
                  ✕
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <label className={`${styles.small} ${styles.addBtn} ${tiles.length >= max ? styles.btnDisabled : ""}`}>
        + Add photos
        <input
          type="file"
          multiple
          accept={TYPES.join(",")}
          className="sr-only"
          disabled={tiles.length >= max}
          onChange={(e) => {
            const files = Array.from(e.currentTarget.files ?? []);
            e.currentTarget.value = "";
            const problems: string[] = [];
            const room = max - tiles.length;
            if (files.length > room) problems.push(`Only ${room} more photo${room === 1 ? "" : "s"} can be added (${max} at most).`);
            const ok = files.slice(0, room).filter((f) => {
              const p = checkFile(f);
              if (p) problems.push(p);
              return !p;
            });
            setErrors(problems);
            const added: Tile[] = ok.map((f, n) => ({
              key: `new-${Date.now()}-${n}`,
              src: "",
              width: 0,
              height: 0,
              local: URL.createObjectURL(f),
              progress: 0,
            }));
            setTiles((list) => [...list, ...added]);
            added.forEach((tile, n) => {
              uploadToCloudinary(ok[n], folder, (p) => patch(tile.key, { progress: p }))
                .then((img) => patch(tile.key, { ...img, progress: undefined }))
                .catch((err: Error) => {
                  patch(tile.key, null);
                  setErrors((list) => [...list, `“${ok[n].name}”: ${err.message}`]);
                });
            });
          }}
        />
      </label>
      <input
        type="hidden"
        name={name}
        value={JSON.stringify(done.map(({ src, width, height, alt, category }) => ({ src, width, height, alt, category })))}
      />
      {errors.length > 0 ? (
        <div className={`${styles.msg} ${styles.msgError}`}>
          {errors.map((m) => (
            <p key={m}>{m}</p>
          ))}
        </div>
      ) : (
        hint && <p className={styles.hint}>{hint}</p>
      )}
    </div>
  );
}

/** Submit button that asks for confirmation first (used for deletes). */
export function ConfirmButton({ children, message, className }: { children: ReactNode; message: string; className?: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      className={className}
      disabled={pending}
      onClick={(e) => {
        if (!window.confirm(message)) e.preventDefault();
      }}
    >
      {pending ? "…" : children}
    </button>
  );
}
