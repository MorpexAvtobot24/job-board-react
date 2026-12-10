import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { JobApplication } from '../../jobs/types/job'

type JobBoardState = {
  savedJobIds: string[]
  applications: JobApplication[]
  theme: 'light' | 'dark'
  toggleSavedJob: (jobId: string) => void
  submitApplication: (application: Omit<JobApplication, 'id' | 'appliedAt' | 'status'>) => void
  updateApplicationStatus: (id: string, status: JobApplication['status']) => void
  removeApplication: (id: string) => void
  toggleTheme: () => void
}

export const useJobBoardStore = create<JobBoardState>()(
  persist(
    (set) => ({
      savedJobIds: [],
      applications: [],
      theme: 'light',
      toggleSavedJob: (jobId) => set((state) => ({
        savedJobIds: state.savedJobIds.includes(jobId)
          ? state.savedJobIds.filter((id) => id !== jobId)
          : [...state.savedJobIds, jobId],
      })),
      submitApplication: (application) => set((state) => ({
        applications: [
          {
            ...application,
            id: crypto.randomUUID(),
            appliedAt: new Date().toISOString(),
            status: 'applied',
          },
          ...state.applications,
        ],
      })),
      updateApplicationStatus: (id, status) => set((state) => ({
        applications: state.applications.map((application) => application.id === id ? { ...application, status } : application),
      })),
      removeApplication: (id) => set((state) => ({
        applications: state.applications.filter((application) => application.id !== id),
      })),
      toggleTheme: () => set((state) => ({ theme: state.theme === 'light' ? 'dark' : 'light' })),
    }),
    {
      name: 'job-board-state',
      storage: createJSONStorage(() => localStorage),
      partialize: ({ savedJobIds, applications, theme }) => ({ savedJobIds, applications, theme }),
    },
  ),
)
