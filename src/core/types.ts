/** Shared types: what Uninstagram can clean, and the normalised items it works on. */

/** The kinds of things Uninstagram can clean. */
export type Category = 'comments' | 'likes' | 'dms' | 'posts' | 'saved' | 'following' | 'followers';

export const CATEGORIES: Category[] = ['comments', 'likes', 'dms', 'posts', 'saved', 'following', 'followers'];

/** What a media / message carries, for the "kind" filters. */
export type MediaKind = 'photo' | 'video' | 'carousel' | 'reel' | 'text' | 'link' | 'media' | 'voice' | 'other';

/**
 * One thing to clean, whatever its category:
 *  - comments: key = comment id, mediaId = post pk
 *  - likes:    key = media key ("pk_ownerpk" or "pk_0"), mediaId = post pk
 *  - dms:      key = message id, threadId = conversation
 *  - posts / saved: key = media pk
 *  - following / followers: key = user pk
 */
export interface Item {
  key: string;
  category: Category;
  mediaId?: string;
  userId?: string;
  /** dms: conversation the message belongs to. */
  threadId?: string;
  /** Comment text, caption, message text… (or the username for accounts). */
  text: string;
  /** Account the item is about: post author, account followed, conversation partner. */
  owner: string;
  /** Milliseconds, or null when unknown. */
  timestamp: number | null;
  /** True when `timestamp` is an estimate ("3w" in Your activity). */
  approxTime?: boolean;
  url: string | null;
  thumb: string | null;
  kind: MediaKind | null;
  /** Category specific flags (verified, private, followsYou…). */
  flags?: Record<string, boolean>;
}

/** Normalised record kept for archives / previews. */
export interface ItemRecord {
  key: string;
  category: Category;
  /** Human label of the job ("Mes commentaires", "Conversation avec x"). */
  where: string;
  owner: string;
  text: string;
  /** ISO date, or '' when unknown. */
  timestamp: string;
  url: string | null;
  thumb: string | null;
  kind: MediaKind | null;
  mediaId?: string;
  userId?: string;
  threadId?: string;
  status: 'done' | 'matched';
}

export interface IgUser {
  pk: string;
  username: string;
  full_name?: string;
  profile_pic_url?: string;
  is_private?: boolean;
  is_verified?: boolean;
}

export interface IgMedia {
  pk: string | number;
  id?: string;
  code?: string;
  taken_at?: number;
  media_type?: number;
  product_type?: string;
  caption?: { text?: string } | null;
  user?: IgUser;
  owner?: IgUser;
  image_versions2?: { candidates?: { url: string; width?: number }[] };
  carousel_media?: IgMedia[];
  like_count?: number;
  comment_count?: number;
}

export function mediaKindOf(m: { media_type?: number; product_type?: string }): MediaKind {
  if (m.product_type === 'clips') return 'reel';
  if (m.media_type === 8) return 'carousel';
  if (m.media_type === 2) return 'video';
  if (m.media_type === 1) return 'photo';
  return 'other';
}
