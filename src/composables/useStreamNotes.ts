import { getStreamNotes } from "@/helpers/stream_notes";
import { store } from "@/plugins/store";
import { computed } from "vue";

/**
 * The notes the playing stream sends about what it plays, such as a radio DJ's
 * notes on the song. The fullscreen player shows them in the panel that holds
 * lyrics and transcripts, in their place.
 */
export function useStreamNotes() {
  const streamNotes = computed(() =>
    getStreamNotes(store.curQueueItem?.streamdetails),
  );
  return { streamNotes };
}
