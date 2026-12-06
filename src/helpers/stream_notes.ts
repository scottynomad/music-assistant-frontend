import type { StreamDetails } from "@/plugins/api/interfaces";

/** A stream's notes: their first line, and what follows it. */
export interface StreamNotesParts {
  // the first line, such as the show and its hosts
  heading: string;
  // the rest, such as a radio DJ's notes on the song, or null when there is none
  body: string | null;
}

/** A piece of a text: plain text, or a link when it has a url. */
export interface StreamNotesSegment {
  text: string;
  url?: string;
}

// a web address runs to the next space or quote
const WEB_ADDRESS = /\bhttps?:\/\/[^\s<>"]+/gi;
// punctuation that may close the sentence an address ends
const CLOSING_PUNCTUATION = /[.,;:!?'\])]$/;

/**
 * Return the notes a stream sends about what it plays, such as the show or a
 * radio DJ's notes on the song, or null when it sends none.
 */
export function getStreamNotes(
  streamDetails: StreamDetails | null | undefined,
): string | null {
  return streamDetails?.stream_metadata?.description?.trim() || null;
}

/**
 * Split a stream's notes into their first line, which names what plays, and
 * the text that follows it.
 *
 * @param notes - The notes, as getStreamNotes returns them.
 */
export function splitStreamNotes(notes: string): StreamNotesParts {
  const lineEnd = notes.indexOf("\n");
  if (lineEnd === -1) return { heading: notes, body: null };
  return {
    heading: notes.slice(0, lineEnd).trim(),
    body: notes.slice(lineEnd + 1).trim() || null,
  };
}

/**
 * Split a text into plain text and links. Each web address (http or https)
 * becomes a link, shown without its scheme and "www."; everything else stays
 * as it is.
 *
 * @param text - A text from a stream's notes.
 */
export function splitStreamNotesLinks(text: string): StreamNotesSegment[] {
  const segments: StreamNotesSegment[] = [];
  let last = 0;
  for (const match of text.matchAll(WEB_ADDRESS)) {
    const address = withoutClosingPunctuation(match[0]);
    const url = parseWebUrl(address);
    if (!url) continue;
    if (match.index > last) {
      segments.push({ text: text.slice(last, match.index) });
    }
    segments.push({ text: linkLabel(url), url: url.href });
    last = match.index + address.length;
  }
  if (last < text.length) segments.push({ text: text.slice(last) });
  return segments;
}

/** An address without the punctuation of the sentence it ends, keeping a ")" it opened. */
function withoutClosingPunctuation(address: string): string {
  let trimmed = address;
  while (CLOSING_PUNCTUATION.test(trimmed)) {
    if (trimmed.endsWith(")") && count(trimmed, "(") >= count(trimmed, ")")) {
      break;
    }
    trimmed = trimmed.slice(0, -1);
  }
  return trimmed;
}

function count(text: string, character: string): number {
  return text.split(character).length - 1;
}

/** The address as a URL when it is a web page, else null. */
function parseWebUrl(address: string): URL | null {
  try {
    const url = new URL(address);
    return ["http:", "https:"].includes(url.protocol) && url.hostname
      ? url
      : null;
  } catch {
    return null;
  }
}

/** The host and path of a web page, as a listener would read them. */
function linkLabel(url: URL): string {
  const host = url.hostname.replace(/^www\./, "");
  const path = url.pathname.replace(/\/+$/, "");
  try {
    return host + decodeURI(path);
  } catch {
    return host + path;
  }
}
