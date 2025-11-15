export interface ImprovementOption {
  id: string;
  title: string;
  enabled: boolean;
  instruction: string;
}

export interface Settings {
  selectedAgent: string;
  selectedLanguage: string;
  limitPost: boolean;
  characterLimit: number;
  improvementOptions: ImprovementOption[];
}

