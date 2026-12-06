import StreamNotes from "@/layouts/default/PlayerOSD/StreamNotes.vue";
import { enableAutoUnmount, mount } from "@vue/test-utils";
import { afterEach, describe, expect, it } from "vitest";

enableAutoUnmount(afterEach);

const NOTES =
  "Variety Mix with DJ Miss Ashley\n\nCovering an 80s R&B classic!\n\nhttps://www.bluenote.com/spotlight/synonym/";

function mountNotes(notes: string) {
  return mount(StreamNotes, {
    props: { notes },
    global: {
      mocks: { $t: (key: string) => key },
      stubs: { ScrollArea: { template: "<div><slot /></div>" } },
    },
  });
}

describe("StreamNotes", () => {
  it("shows the first line as the heading and the rest below it", () => {
    const paragraphs = mountNotes(NOTES).findAll("p");

    expect(paragraphs).toHaveLength(2);
    expect(paragraphs[0].text()).toBe("Variety Mix with DJ Miss Ashley");
    expect(paragraphs[0].classes()).toContain("font-semibold");
    expect(paragraphs[1].text()).toContain("Covering an 80s R&B classic!");
    expect(paragraphs[1].classes()).toContain("font-normal");
  });

  it("opens a web address in the notes as a link in a new tab", () => {
    const link = mountNotes(NOTES).get("a");

    expect(link.text()).toBe("bluenote.com/spotlight/synonym");
    expect(link.attributes()).toMatchObject({
      href: "https://www.bluenote.com/spotlight/synonym/",
      target: "_blank",
      rel: "noopener noreferrer",
    });
  });

  it("shows notes of one line as the heading alone", () => {
    const wrapper = mountNotes("Variety Mix with DJ Miss Ashley");

    expect(wrapper.findAll("p")).toHaveLength(1);
    expect(wrapper.find("a").exists()).toBe(false);
  });

  it("shows markup in the notes as text", () => {
    const wrapper = mountNotes("Show\n<b>bold</b> <a href='x'>link</a>");

    expect(wrapper.find("b").exists()).toBe(false);
    expect(wrapper.find("a").exists()).toBe(false);
    expect(wrapper.findAll("p")[1].text()).toBe(
      "<b>bold</b> <a href='x'>link</a>",
    );
  });
});
