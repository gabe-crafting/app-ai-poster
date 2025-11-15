import { ImprovementOption } from './types';

export const defaultImprovementOptions: ImprovementOption[] = [
  {
    id: 'correct-spelling',
    title: 'Correct spelling mistakes',
    enabled: true,
    instruction: 'Correct all spelling and grammar mistakes in the post.',
  },
  {
    id: 'improve-language',
    title: 'Improve language of the post',
    enabled: false,
    instruction: 'Improve the language quality, clarity, and readability of the post.',
  },
];

