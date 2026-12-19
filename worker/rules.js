import { RegExpMatcher, englishDataset, englishRecommendedTransformers } from 'obscenity';

export const NAME_MAX = 20, LAST = 20;
const rude = new RegExpMatcher({ ...englishDataset.build(), ...englishRecommendedTransformers });

// The same tidying as cleanName in public/js/ui.js, done again here because a browser can send anything
export const cleanName = (v, max = NAME_MAX) => Array.from(String(v).slice(0, 400).replace(/\s/g, ' ').replace(/[^\p{L}\p{M}\p{N}\p{P}\p{S} ]/gu, '')
  .replace(/(\p{M}{2})\p{M}+/gu, '$1').replace(/ {2,}/g, ' ').trim()).slice(0, max).join('').trim();
const link = /https?:|www\.|\b[\p{L}\p{N}-]+\.(com|net|org|io|gg|co|uk|xyz|ru|cn|tv|me|app|dev|link|shop|site|online|club|info|biz)\b/iu;
export const nameOk = n => n.length > 0 && !link.test(n) && !rude.hasMatch(n);

// The most a very good run could score by stage L, at roughly twice what the test bot manages, plus the 5,000 for finishing the story
const stageMax = L => 20000 + 5500 * Math.min(L, 24);
export const scoreMax = L => { let t = L >= LAST ? 5000 : 0; for (let i = 1; i <= L; i++) t += stageMax(i); return t };
// No stage can be cleared in under 45 seconds, so a run's length limits how far it can have got
export const STAGE_MIN = 45;
export const scoreOk = (score, level, secs) => Number.isInteger(score) && Number.isInteger(level) && score > 0 && level >= 1 && level <= 500 &&
  score <= scoreMax(level) && secs >= (level - 1) * STAGE_MIN;

// A run checks in after each stage it wins. From the last check-in (stage from, score fromScore) to a new one, or to the final score:
// the stage can't go back, the score can't drop, and it can rise by at most what the stages in between can give
export const gainOk = (from, fromScore, level, score) => Number.isInteger(score) && Number.isInteger(level) && level >= from && level <= 500 &&
  score >= fromScore && score - fromScore <= scoreMax(level) - scoreMax(from);
