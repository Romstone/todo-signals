export interface ToDo {
  id: number,
  todo: string,
  isCompleted: boolean
}

export interface ToDoList {
  id: number,
  name: string,
  backgroundColor: string,
  fontSize: number,
  x: number | null,
  y: number | null,
  zIndex: number,
  todos: ToDo[],
}

export enum Options {
  All = "All",
  Completed = "Completed",
  Incomplete = "Incomplete"
}

export const LIST_BACKGROUND_COLORS = [
  '#FFFDF5',
  '#FFF4C2',
  '#FFE5CC',
  '#FDE2E4',
  '#E8DFF5',
  '#D6EAF8',
  '#E2F0CB',
  '#ECECEC',
] as const;

export const LIST_FONT_SIZES = [10, 11, 12, 14, 16, 18, 20, 24] as const;

export type ListAppearance = Pick<ToDoList, 'backgroundColor' | 'fontSize'>;

export type ListPlacement = Pick<ToDoList, 'x' | 'y' | 'zIndex'>;

export type ListSettings = ListAppearance & ListPlacement;

export interface Position {
  x: number,
  y: number
}

export const DEFAULT_LIST_APPEARANCE: ListAppearance = {
  backgroundColor: LIST_BACKGROUND_COLORS[0],
  fontSize: 14,
};
