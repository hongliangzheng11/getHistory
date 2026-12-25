import type { QuizQuestion, QuizKind } from './quiz';
import { eventArticles } from './eventArticles';
import drafts from './p2CoreQuizData.json';

// Independent single-article practice. Older broad questions remain valid
// review choices and retain their original IDs/answer indexes and progress.
export const P2_CORE_QUESTIONS: QuizQuestion[] = drafts.map(draft => {
  const article = eventArticles[draft.slug];
  const section = article?.sections.find(s => s.title === draft.anchor);
  if (!section?.paragraphs.some(p => p.includes(draft.sourcePhrase))) {
    throw new Error('Core quiz article evidence missing: ' + draft.slug);
  }
  const relatedId = 'event-' + draft.slug;
  return {
    id: 'p2-core-' + draft.slug,
    kind: draft.kind as QuizKind,
    unit: draft.unit,
    relatedId,
    anchor: draft.anchor,
    topics: [relatedId],
    question: draft.question,
    options: draft.options as [string, string, string],
    answer: draft.answer as 0 | 1 | 2,
    explanation: draft.explanation,
  };
});
