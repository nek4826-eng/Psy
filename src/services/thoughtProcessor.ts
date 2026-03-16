import { ProcessedEntry } from '../types/entry';

const NEGATIVE_WORDS = ['никогда', 'ужас', 'провал', 'боюсь', 'страшно', 'опять', 'всё плохо'];

export interface ThoughtProcessor {
  processThought(inputText: string): Promise<ProcessedEntry>;
}

class LocalMockThoughtProcessor implements ThoughtProcessor {
  async processThought(inputText: string): Promise<ProcessedEntry> {
    const cleaned = inputText.trim().replace(/\s+/g, ' ');
    const normalized = cleaned.toLowerCase();

    const hasNegativeBias = NEGATIVE_WORDS.some((word) => normalized.includes(word));
    const shortText = cleaned.length > 140 ? `${cleaned.slice(0, 137)}...` : cleaned;

    const fact = `Ты отметил: «${shortText}». Это наблюдение о текущем моменте, без вывода о будущем.`;
    const interpretation = hasNegativeBias
      ? 'Сейчас мысль тянется к негативному сценарию. Это понятная реакция на неопределенность, но не единственный вариант.'
      : 'Сейчас ты пытаешься быстро объяснить ситуацию. Это рабочая гипотеза, а не окончательный факт.';
    const nextSmallStep = hasNegativeBias
      ? 'Сделай паузу на 2 минуты, затем запиши один проверяемый факт и одно действие на 10 минут.'
      : 'Выбери одно маленькое действие на 10 минут и выполни его до проверки мыслей заново.';

    return {
      originalText: cleaned,
      fact,
      interpretation,
      nextSmallStep,
    };
  }
}

export const thoughtProcessor: ThoughtProcessor = new LocalMockThoughtProcessor();

// Mock-only helper for voice flow fallback.
export const mockTranscribeAudio = async (): Promise<string> => {
  return 'Я жду ответ и начинаю накручивать, что все пошло не так.';
};
