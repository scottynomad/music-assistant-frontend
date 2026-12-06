import {
  getStreamNotes,
  splitStreamNotes,
  splitStreamNotesLinks,
} from "@/helpers/stream_notes";
import type { StreamDetails } from "@/plugins/api/interfaces";
import { describe, expect, it } from "vitest";

/** Stream details whose stream metadata carries the given description. */
function streamWithDescription(description: string | null): StreamDetails {
  return {
    stream_metadata: {
      title: "Put It in the Air",
      artist: "Talib Kweli",
      album: null,
      image_url: null,
      duration: null,
      description,
      uri: null,
    },
  } as StreamDetails;
}

describe("getStreamNotes", () => {
  it("returns the description, line breaks kept", () => {
    expect(
      getStreamNotes(
        streamWithDescription(
          "Variety Mix with Troy Nelson\n\nRecorded live in 2019.\n",
        ),
      ),
    ).toBe("Variety Mix with Troy Nelson\n\nRecorded live in 2019.");
  });

  it("returns null without a description", () => {
    expect(getStreamNotes(streamWithDescription(null))).toBeNull();
    expect(getStreamNotes(streamWithDescription("  \n "))).toBeNull();
  });

  it("returns null without stream metadata or stream details", () => {
    expect(
      getStreamNotes({ stream_metadata: null } as StreamDetails),
    ).toBeNull();
    expect(getStreamNotes(null)).toBeNull();
    expect(getStreamNotes(undefined)).toBeNull();
  });
});

describe("splitStreamNotes", () => {
  it("splits the first line from what follows it", () => {
    expect(
      splitStreamNotes(
        "Variety Mix with Troy Nelson\nLive performance\n\nRecorded in 2019.",
      ),
    ).toEqual({
      heading: "Variety Mix with Troy Nelson",
      body: "Live performance\n\nRecorded in 2019.",
    });
  });

  it("has no body for notes of one line", () => {
    expect(splitStreamNotes("Variety Mix with Troy Nelson")).toEqual({
      heading: "Variety Mix with Troy Nelson",
      body: null,
    });
    expect(splitStreamNotes("Variety Mix\r\n  \n")).toEqual({
      heading: "Variety Mix",
      body: null,
    });
  });
});

describe("splitStreamNotesLinks", () => {
  it("makes each web address a link, shown without its scheme and www", () => {
    expect(
      splitStreamNotesLinks(
        "More at https://www.bluenote.com/spotlight/synonym/\nhttp://example.org",
      ),
    ).toEqual([
      { text: "More at " },
      {
        text: "bluenote.com/spotlight/synonym",
        url: "https://www.bluenote.com/spotlight/synonym/",
      },
      { text: "\n" },
      { text: "example.org", url: "http://example.org/" },
    ]);
  });

  it("leaves the punctuation of a sentence out of an address", () => {
    expect(
      splitStreamNotesLinks(
        "See https://kexp.org/events. (Or https://kexp.org!)",
      ),
    ).toEqual([
      { text: "See " },
      { text: "kexp.org/events", url: "https://kexp.org/events" },
      { text: ". (Or " },
      { text: "kexp.org", url: "https://kexp.org/" },
      { text: "!)" },
    ]);
  });

  it("keeps the parentheses that belong to an address", () => {
    expect(
      splitStreamNotesLinks("https://en.wikipedia.org/wiki/Synonym_(album)."),
    ).toEqual([
      {
        text: "en.wikipedia.org/wiki/Synonym_(album)",
        url: "https://en.wikipedia.org/wiki/Synonym_(album)",
      },
      { text: "." },
    ]);
  });

  it("shows a path as people read it", () => {
    expect(splitStreamNotesLinks("https://example.org/caf%C3%A9")).toEqual([
      { text: "example.org/café", url: "https://example.org/caf%C3%A9" },
    ]);
  });

  it("leaves text without a web address as it is", () => {
    expect(
      splitStreamNotesLinks("Mail kexp@kexp.org, or see javascript:alert(1)"),
    ).toEqual([{ text: "Mail kexp@kexp.org, or see javascript:alert(1)" }]);
    expect(splitStreamNotesLinks("Not a page: https://")).toEqual([
      { text: "Not a page: https://" },
    ]);
  });
});
