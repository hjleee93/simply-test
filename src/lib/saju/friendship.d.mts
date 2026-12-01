import type { Affinity } from './engine.mjs'
export type CharacterFriendship = {
  kind: Affinity['kind']; pairKey: string; title: string; scene: string; teamwork: string;
  watch: string; toFriend: string; fromFriend: string; conversation: string; mission: string; basis: string;
}
export function characterFriendship(selfIndex: number, friendIndex: number): CharacterFriendship
