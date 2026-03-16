export type SourceType = 'voice' | 'text';

export type MoodTag = 'спокойно' | 'напряжение' | 'усталость' | 'неуверенность';

export interface JournalEntry {
  id: string;
  createdAt: string;
  sourceType: SourceType;
  originalText: string;
  fact: string;
  interpretation: string;
  nextSmallStep: string;
  moodTag?: MoodTag;
}

export interface ProcessedEntry {
  originalText: string;
  fact: string;
  interpretation: string;
  nextSmallStep: string;
}
