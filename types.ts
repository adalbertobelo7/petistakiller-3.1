
export interface Argument {
  id: number;
  text: string;
}

export enum NavigationMode {
  SEQUENTIAL = 'SEQUENTIAL',
  RANDOM = 'RANDOM'
}

export interface AppState {
  index: number;
  mode: NavigationMode;
  filter: string;
  favorites: number[];
  isDark: boolean;
}
