export type MbtiCharacterStory = {
  type: string; title: string; intro: string; work: string; relationships: string; stress: string; recharge: string;
  preferences: { letter: string; label: string; story: string }[];
}
export function mbtiCharacterStory(type: string): MbtiCharacterStory
