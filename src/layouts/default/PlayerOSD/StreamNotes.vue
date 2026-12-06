<template>
  <ScrollArea class="size-full">
    <section
      :aria-label="$t('stream_notes')"
      class="px-[4%] py-6 text-left break-words"
      :style="{ color: textColor }"
    >
      <!-- the notes are shown as text, never as markup; only web addresses become links -->
      <p
        v-for="paragraph in paragraphs"
        :key="paragraph.kind"
        :class="
          paragraph.kind === 'heading'
            ? 'text-[clamp(1.25rem,2vw,2rem)] leading-snug font-semibold'
            : 'mt-4 text-[clamp(1rem,1.4vw,1.375rem)] leading-relaxed font-normal whitespace-pre-line'
        "
      >
        <template v-for="(segment, index) in paragraph.segments" :key="index">
          <a
            v-if="segment.url"
            :href="segment.url"
            :title="segment.url"
            target="_blank"
            rel="noopener noreferrer"
            class="decoration-current/40 hover:decoration-current text-inherit underline underline-offset-4 transition-colors"
            >{{ segment.text
            }}<ExternalLink
              class="ml-1 inline size-[0.8em] align-baseline"
              aria-hidden="true"
          /></a>
          <template v-else>{{ segment.text }}</template>
        </template>
      </p>
    </section>
  </ScrollArea>
</template>

<script setup lang="ts">
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  splitStreamNotes,
  splitStreamNotesLinks,
  type StreamNotesSegment,
} from "@/helpers/stream_notes";
import { ExternalLink } from "@lucide/vue";
import { computed } from "vue";

interface Props {
  // what the stream says about what it plays, its line breaks kept
  notes: string;
  textColor?: string;
}

const props = withDefaults(defineProps<Props>(), {
  textColor: "#FFFFFF",
});

const paragraphs = computed(() => {
  const { heading, body } = splitStreamNotes(props.notes);
  const shown: { kind: "heading" | "body"; segments: StreamNotesSegment[] }[] =
    [{ kind: "heading", segments: splitStreamNotesLinks(heading) }];
  if (body) shown.push({ kind: "body", segments: splitStreamNotesLinks(body) });
  return shown;
});
</script>
