import type { CollectionEntry } from 'astro:content';

type Game = CollectionEntry<'games'>;
type Post = CollectionEntry<'posts'>;

export function refId(ref: unknown): string | undefined {
  if (!ref) return undefined;
  if (typeof ref === 'string') return ref;
  if (typeof ref === 'object' && 'id' in ref) return String((ref as { id: unknown }).id);
  return undefined;
}

export const byDateDesc = (a: Post, b: Post) => b.data.date.getTime() - a.data.date.getTime();

export function toGameCard(game: Game) {
  return { ...game.data, id: game.id };
}

export function toPostCard(post: Post) {
  return {
    ...post.data,
    id: post.id,
    gameId: refId(post.data.game),
    dateLabel: post.data.date.toLocaleDateString('es-AR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }),
  };
}

export type GameView = ReturnType<typeof toGameCard>;
export type PostView = ReturnType<typeof toPostCard>;

export function bannerClass(theme: GameView['theme']): string {
  return theme === 'aqua' ? 'bg-banner-aqua' : theme === 'violet' ? 'bg-banner-violet' : 'bg-banner-sunset text-banner-sunset-text';
}
