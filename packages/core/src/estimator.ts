import { ZxcvbnFactory } from '@zxcvbn-ts/core';
import * as zxcvbnCommonPackage from '@zxcvbn-ts/language-common';
import * as zxcvbnEnPackage from '@zxcvbn-ts/language-en';
import type { StrengthLabel, StrengthScore, WeaknessCode } from './types';

let factory: ZxcvbnFactory | null = null;

function getEstimator(): ZxcvbnFactory {
  if (!factory) {
    factory = new ZxcvbnFactory({
      translations: zxcvbnEnPackage.translations,
      graphs: zxcvbnCommonPackage.adjacencyGraphs,
      dictionary: {
        ...zxcvbnCommonPackage.dictionary,
        ...zxcvbnEnPackage.dictionary,
      },
    });
  }
  return factory;
}

export interface SanitizedEstimate {
  readonly score: StrengthScore;
  readonly guessesLog10: number;
  readonly crackTimeDisplay: string;
  readonly warning: string | null;
  readonly suggestions: readonly string[];
  readonly detectedWeaknesses: readonly WeaknessCode[];
  readonly hasDictionaryMatch: boolean;
  readonly hasSpatialMatch: boolean;
  readonly hasDateMatch: boolean;
  readonly hasSequenceMatch: boolean;
  readonly hasRepeatMatch: boolean;
  readonly hasTopCommonMatch: boolean;
}

const STRENGTH_LABELS: Readonly<Record<StrengthScore, StrengthLabel>> = {
  0: 'very-weak',
  1: 'weak',
  2: 'fair',
  3: 'strong',
  4: 'very-strong',
};

const STRENGTH_TITLES: Readonly<Record<StrengthScore, string>> = {
  0: 'Very weak',
  1: 'Weak',
  2: 'Fair',
  3: 'Strong',
  4: 'Very strong',
};

export function scoreToLabel(score: StrengthScore): StrengthLabel {
  return STRENGTH_LABELS[score];
}

export function scoreToTitle(score: StrengthScore): string {
  return STRENGTH_TITLES[score];
}

/**
 * Estimates password guessability strictly in local memory using @zxcvbn-ts/core v4.
 *
 * CRITICAL PRIVACY GUARANTEE:
 * Raw `password` and match `token` substrings from zxcvbn's `sequence` array are
 * intentionally discarded here and never returned, logged, or stored.
 */
export function runLocalEstimator(
  password: string,
  userInputs?: readonly string[]
): SanitizedEstimate {
  const estimator = getEstimator();

  const sanitizedInputs =
    userInputs && userInputs.length > 0
      ? userInputs.filter((s) => typeof s === 'string' && s.trim().length > 0)
      : undefined;

  const result = estimator.check(password, sanitizedInputs);

  // Immediately clear zxcvbn-ts v4's internal cachedUserInputs reference so
  // transient hints (e.g. email/username) are not retained across requests.
  if (sanitizedInputs && sanitizedInputs.length > 0) {
    estimator.check('', undefined);
  }

  let hasDictionaryMatch = false;
  let hasSpatialMatch = false;
  let hasDateMatch = false;
  let hasSequenceMatch = false;
  let hasRepeatMatch = false;
  let hasTopCommonMatch = false;

  const weaknessSet = new Set<WeaknessCode>();

  for (const match of result.sequence) {
    switch (match.pattern) {
      case 'dictionary': {
        hasDictionaryMatch = true;
        const dictName = typeof match.dictionaryName === 'string' ? match.dictionaryName : '';
        const rank = typeof match.rank === 'number' ? match.rank : Infinity;
        const span = match.j - match.i + 1;
        if (
          (dictName === 'passwords-common' || dictName === 'passwords') &&
          rank <= 1000 &&
          span >= password.length - 2
        ) {
          hasTopCommonMatch = true;
          weaknessSet.add('common_password');
        } else if (span >= Math.max(4, password.length - 2)) {
          weaknessSet.add('dictionary_word');
        }
        break;
      }
      case 'spatial':
        hasSpatialMatch = true;
        weaknessSet.add('keyboard_pattern');
        weaknessSet.add('predictable_pattern');
        break;
      case 'date':
        hasDateMatch = true;
        weaknessSet.add('date_pattern');
        weaknessSet.add('predictable_pattern');
        break;
      case 'sequence':
      case 'wordSequence':
        hasSequenceMatch = true;
        weaknessSet.add('sequential_pattern');
        break;
      case 'repeat':
        hasRepeatMatch = true;
        weaknessSet.add('repeated_characters');
        break;
      case 'bruteforce':
      case 'regex':
      case 'separator':
      default:
        break;
    }
  }

  const rawScore = result.score;
  const score: StrengthScore =
    rawScore === 0 || rawScore === 1 || rawScore === 2 || rawScore === 3 || rawScore === 4
      ? rawScore
      : 0;

  const crackTimeDisplay = String(
    result.crackTimes?.offlineSlowHashingXPerSecond?.display ?? 'unknown'
  );

  // Extract only generic guidance strings (never raw password or matched tokens).
  const warning = result.feedback.warning ? String(result.feedback.warning) : null;
  const suggestions = Object.freeze(
    Array.isArray(result.feedback.suggestions)
      ? result.feedback.suggestions.map((s: string) => String(s)).filter(Boolean)
      : []
  );

  return Object.freeze({
    score,
    guessesLog10: Number.isFinite(result.guessesLog10)
      ? Math.round(result.guessesLog10 * 100) / 100
      : 0,
    crackTimeDisplay,
    warning,
    suggestions,
    detectedWeaknesses: Object.freeze(Array.from(weaknessSet)),
    hasDictionaryMatch,
    hasSpatialMatch,
    hasDateMatch,
    hasSequenceMatch,
    hasRepeatMatch,
    hasTopCommonMatch,
  });
}
