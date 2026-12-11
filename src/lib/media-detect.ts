/**
 * What is this file, really?
 *
 * A browser can be told a lie: a `.jpg` renamed from an MP4, a MIME type chosen
 * by a proxy, an extension typed by hand. The bytes are harder to lie with, so
 * this module sniffs the container header and reports a *kind* plus the basis for
 * that conclusion — including when the metadata disagrees with the bytes.
 *
 * It classifies; it never judges quality. Quality is the rubric's job.
 */

export type MediaKind = "VIDEO" | "IMAGE" | "AUDIO" | "DOCUMENT" | "ARCHIVE" | "UNKNOWN";

export type Basis = "container" | "metadata" | "extension" | "conflict";

export type MediaClassification = {
  kind: MediaKind;
  /** More specific, e.g. "mp4", "jpeg", "webm". */
  format: string | null;
  basis: Basis;
  /** 0–1: how sure the sniffer is. Unknown types come back at 0. */
  confidence: number;
  /** A sentence a human can read in a review queue. */
  reason: string;
  /** True when the header and the declared type disagree. */
  conflict: boolean;
  /** Human-readable note for the reviewer when there is a conflict. */
  declaredKind: MediaKind | null;
};

type Sig = {
  kind: MediaKind;
  format: string;
  /** offset → bytes that must match */
  at: { offset: number; bytes: number[] }[];
};

const SIGS: Sig[] = [
  // ISO Base Media (MP4 / MOV / HEIC): "ftyp" at offset 4, brand at 8.
  { kind: "VIDEO", format: "mp4", at: [{ offset: 4, bytes: [0x66, 0x74, 0x79, 0x70] }] },
  // Matroska / WebM
  { kind: "VIDEO", format: "webm", at: [{ offset: 0, bytes: [0x1a, 0x45, 0xdf, 0xa3] }] },
  // AVI (RIFF....AVI )
  { kind: "VIDEO", format: "avi", at: [{ offset: 0, bytes: [0x52, 0x49, 0x46, 0x46] }, { offset: 8, bytes: [0x41, 0x56, 0x49, 0x20] }] },
  // JPEG
  { kind: "IMAGE", format: "jpeg", at: [{ offset: 0, bytes: [0xff, 0xd8, 0xff] }] },
  // PNG
  { kind: "IMAGE", format: "png", at: [{ offset: 0, bytes: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a] }] },
  // GIF
  { kind: "IMAGE", format: "gif", at: [{ offset: 0, bytes: [0x47, 0x49, 0x46, 0x38] }] },
  // WebP
  { kind: "IMAGE", format: "webp", at: [{ offset: 0, bytes: [0x52, 0x49, 0x46, 0x46] }, { offset: 8, bytes: [0x57, 0x45, 0x42, 0x50] }] },
  // WAV
  { kind: "AUDIO", format: "wav", at: [{ offset: 0, bytes: [0x52, 0x49, 0x46, 0x46] }, { offset: 8, bytes: [0x57, 0x41, 0x56, 0x45] }] },
  // MP3 with ID3 tag
  { kind: "AUDIO", format: "mp3", at: [{ offset: 0, bytes: [0x49, 0x44, 0x33] }] },
  // OGG
  { kind: "AUDIO", format: "ogg", at: [{ offset: 0, bytes: [0x4f, 0x67, 0x67, 0x53] }] },
  // FLAC
  { kind: "AUDIO", format: "flac", at: [{ offset: 0, bytes: [0x66, 0x4c, 0x61, 0x43] }] },
  // PDF
  { kind: "DOCUMENT", format: "pdf", at: [{ offset: 0, bytes: [0x25, 0x50, 0x44, 0x46] }] },
  // ZIP (and OOXML, which are ZIPs)
  { kind: "ARCHIVE", format: "zip", at: [{ offset: 0, bytes: [0x50, 0x4b, 0x03, 0x04] }] },
];

function matches(bytes: Uint8Array, sig: Sig): boolean {
  if (bytes.length < 12) return false;
  return sig.at.every(({ offset, bytes: want }) =>
    want.every((b, i) => bytes[offset + i] === b),
  );
}

export function kindFromMime(mime: string | null | undefined): MediaKind | null {
  if (!mime) return null;
  if (mime.startsWith("video/")) return "VIDEO";
  if (mime.startsWith("image/")) return "IMAGE";
  if (mime.startsWith("audio/")) return "AUDIO";
  if (mime === "application/pdf") return "DOCUMENT";
  if (mime.includes("zip") || mime.includes("officedocument")) return "ARCHIVE";
  if (mime.startsWith("text/") || mime.includes("json") || mime.includes("javascript")) return "DOCUMENT";
  return null;
}

export function kindFromExtension(name: string | null | undefined): MediaKind | null {
  if (!name) return null;
  const ext = name.toLowerCase().split(".").pop() ?? "";
  const map: Record<string, MediaKind> = {
    mp4: "VIDEO", mov: "VIDEO", m4v: "VIDEO", webm: "VIDEO", mkv: "VIDEO", avi: "VIDEO", mpeg: "VIDEO",
    jpg: "IMAGE", jpeg: "IMAGE", png: "IMAGE", gif: "IMAGE", webp: "IMAGE", avif: "IMAGE", heic: "IMAGE", heif: "IMAGE",
    mp3: "AUDIO", wav: "AUDIO", aac: "AUDIO", ogg: "AUDIO", flac: "AUDIO", m4a: "AUDIO",
    pdf: "DOCUMENT", txt: "DOCUMENT", md: "DOCUMENT", json: "DOCUMENT",
    zip: "ARCHIVE", docx: "ARCHIVE", xlsx: "ARCHIVE", pptx: "ARCHIVE",
  };
  return map[ext] ?? null;
}

/** Distinguish an image inside the ISO-BMFF container (HEIC) from a video MP4. */
function refineIsoBmff(bytes: Uint8Array): { kind: MediaKind; format: string } {
  const brand = String.fromCharCode(...bytes.slice(8, 12)).toLowerCase();
  if (brand === "heic" || brand === "heix" || brand === "hevc" || brand === "mif1") {
    return { kind: "IMAGE", format: "heic" };
  }
  if (brand === "qt  ") return { kind: "VIDEO", format: "mov" };
  return { kind: "VIDEO", format: "mp4" };
}

/**
 * Classify from a header sample (first ~4 KB is plenty).
 * `bytes` may be empty — then the answer rests on metadata and never claims more
 * confidence than that deserves.
 */
export function classifyMedia(input: {
  mimeType?: string | null;
  fileName?: string | null;
  bytes?: Uint8Array | null;
}): MediaClassification {
  const declared = kindFromMime(input.mimeType);
  const fromExt = kindFromExtension(input.fileName);
  const bytes = input.bytes ?? null;

  if (bytes && bytes.length >= 12) {
    const sig = SIGS.find((s) => matches(bytes, s));
    if (sig) {
      const refined = sig.format === "mp4" ? refineIsoBmff(bytes) : { kind: sig.kind, format: sig.format };
      const conflict = Boolean(declared && declared !== refined.kind);
      return {
        kind: refined.kind,
        format: refined.format,
        basis: conflict ? "conflict" : "container",
        confidence: 0.99,
        reason: conflict
          ? `The file header says ${refined.format.toUpperCase()} (${refined.kind}), but it was submitted as ${input.mimeType ?? "an untyped file"}. The header is what the pipeline will follow.`
          : `Header identifies ${refined.format.toUpperCase()}.`,
        conflict,
        declaredKind: declared,
      };
    }
  }

  if (declared) {
    return {
      kind: declared,
      format: null,
      basis: "metadata",
      confidence: 0.7,
      reason: `No recognisable header sample; classified from the declared type ${input.mimeType}.`,
      conflict: false,
      declaredKind: declared,
    };
  }

  if (fromExt) {
    return {
      kind: fromExt,
      format: null,
      basis: "extension",
      confidence: 0.45,
      reason: `No header, no MIME type — classified from the file extension only. Treat this as a guess.`,
      conflict: false,
      declaredKind: null,
    };
  }

  return {
    kind: "UNKNOWN",
    format: null,
    basis: "extension",
    confidence: 0,
    reason: "No header match, no usable MIME type, and no recognised extension. This file cannot be auto-classified.",
    conflict: false,
    declaredKind: null,
  };
}

/**
 * Decode a base64 sample without trusting its length. Caps at 4 KB so a caller
 * cannot make the server allocate an arbitrary buffer.
 */
export function decodeSample(sample: string | null | undefined): Uint8Array | null {
  if (!sample) return null;
  const clean = sample.includes(",") ? sample.slice(sample.indexOf(",") + 1) : sample;
  if (clean.length > 8192) return null;
  try {
    return Uint8Array.from(Buffer.from(clean, "base64")).slice(0, 4096);
  } catch {
    return null;
  }
}

/** Which assessment path a given kind takes. Kept explicit so the UI can say it. */
export function pipelineFor(kind: MediaKind): { agent: string; steps: string[] } {
  switch (kind) {
    case "VIDEO":
      return {
        agent: "video",
        steps: [
          "container validated and duration read",
          "proxy transcode + thumbnails",
          "audio extracted and transcribed",
          "scene boundaries detected, keyframes sampled",
          "rubric scored with timestamped evidence",
          "human review when confidence is low",
        ],
      };
    case "IMAGE":
      return {
        agent: "vision",
        steps: [
          "image decoded and dimensions recorded",
          "EXIF stripped from the stored copy",
          "visual rubric scored with region evidence",
          "human review when confidence is low",
        ],
      };
    case "AUDIO":
      return {
        agent: "video",
        steps: ["audio validated", "transcribed with voice-activity gate", "rubric scored on the transcript"],
      };
    case "DOCUMENT":
    case "ARCHIVE":
      return { agent: "document", steps: ["text extracted", "structure read", "rubric scored on content"] };
    default:
      return { agent: "assessment", steps: ["manual review only — the file could not be classified"] };
  }
}
