import type { ContextMenuItem } from "@/helpers/context_menu_item";
import { itemIsAvailable } from "@/plugins/api/helpers";
import {
  MediaType,
  Scope,
  type MediaItemTypeOrItemMapping,
  type QueueItem,
} from "@/plugins/api/interfaces";
import { authManager } from "@/plugins/auth";
import { eventbus } from "@/plugins/eventbus";
import { store } from "@/plugins/store";
import { Share2 } from "@lucide/vue";

const SHAREABLE_MEDIA_TYPES: MediaType[] = [
  MediaType.TRACK,
  MediaType.ALBUM,
  MediaType.ARTIST,
];

// the uri of a track, as a stream names the song it plays
const TRACK_URI = /^[\w-]+:\/\/track\/\S+$/;

export function useShareLinkPreviewMenuItem(
  item: MediaItemTypeOrItemMapping,
): ContextMenuItem | undefined {
  const uri = item.uri;
  return sharePreviewMenuItem(
    uri,
    () =>
      itemIsAvailable(item) &&
      SHAREABLE_MEDIA_TYPES.includes(item.media_type) &&
      item.uri === uri,
  );
}

/**
 * Return the share menu item for a queue item. When its stream names the
 * song it plays, as a radio station or a recognised live input can, that song
 * is shared rather than the station or input.
 *
 * @param queueItem - The queue item to share.
 */
export function useQueueItemShareMenuItem(
  queueItem: QueueItem,
): ContextMenuItem | undefined {
  const songUri = queueItem.streamdetails?.stream_metadata?.uri;
  if (songUri && TRACK_URI.test(songUri)) {
    return sharePreviewMenuItem(songUri, () => true);
  }
  if (!queueItem.media_item) return;
  return useShareLinkPreviewMenuItem(queueItem.media_item);
}

function sharePreviewMenuItem(
  uri: string | undefined,
  itemCanShare: () => boolean,
): ContextMenuItem | undefined {
  const canShare = () =>
    store.enabledPlugins?.has("share_provider") === true &&
    authManager.hasScope(Scope.LIBRARY_READ) &&
    typeof uri === "string" &&
    itemCanShare();

  if (!canShare()) return;

  return {
    label: "share.open_preview",
    labelArgs: [],
    action: () => {
      if (!canShare() || !uri) return;
      eventbus.emit("shareLinkPreview", { uri });
    },
    icon: Share2,
  };
}
