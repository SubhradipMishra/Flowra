import { create } from "zustand";
import { persist } from "zustand/middleware";

export const usePlanner = create(
  persist(
    (set) => ({
      tasks: [],
      addTask: (payload) =>
        set((state) => ({ tasks: [...state.tasks, payload] })),
      deleteTask: (id) =>
        set((state) => ({ tasks: state.tasks.filter((task) => task.id !== id) })),
      updateStatus: (id, status) =>
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === id ? { ...task, status } : task
          ),
        })),
      reorderTasks: (updatedTasks) =>
        set((state) => ({
          tasks: state.tasks.map((task) => {
            const updated = updatedTasks.find((t) => t.id === task.id);
            return updated ? updated : task;
          }),
        })),
      deleteAllTask: () => set({ tasks: [] }),
    }),
    { name: "planner" }
  )
);
