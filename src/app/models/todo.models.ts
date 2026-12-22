export interface ToDo {
  id: number,
  todo: string,
  isCompleted: boolean
}

export interface ToDoList {
  id: number,
  name: string,
  todos: ToDo[],
}

export enum Options {
  All = "All",
  Completed = "Completed",
  Incompleted = "Incompleted"
}