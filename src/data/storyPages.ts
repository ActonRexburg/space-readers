/**
 * Shared page helpers for premade books.
 * Kept out of stories.ts so campaign sequels can import them
 * without a circular module load.
 */
import { v4 as uuidv4 } from 'uuid';
import type { StoryParagraph } from '../types';
import { parseTextToWords } from '../services/phonics';

/** Pass a stable id for new books; older books still use uuid. */
export function createParagraph(text: string, id?: string): StoryParagraph {
  return {
    id: id ?? uuidv4(),
    words: parseTextToWords(text),
    rawText: text
  };
}

export function withPageImages(
  storyNumber: number,
  paragraphs: StoryParagraph[]
): StoryParagraph[] {
  return paragraphs.map((paragraph, index) => ({
    ...paragraph,
    image: `stories/story${storyNumber}/page${index + 1}.webp`
  }));
}
