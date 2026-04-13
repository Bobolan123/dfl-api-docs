import { create } from 'zustand'

type Environment = 'sandbox' | 'production'
type CodeLanguage = 'curl' | 'nodejs' | 'python' | 'php'

interface DocsStore {
  // Active section tracking
  activeSectionId: string
  setActiveSectionId: (id: string) => void
  /** Set active section AND auto-expand its parent group */
  navigateTo: (id: string) => void

  // Sidebar collapse state
  sidebarOpen: boolean
  setSidebarOpen: (open: boolean) => void

  // Expanded nav groups
  expandedGroups: Set<string>
  toggleGroup: (id: string) => void

  // Search modal
  searchOpen: boolean
  setSearchOpen: (open: boolean) => void

  // Environment switcher
  environment: Environment
  setEnvironment: (env: Environment) => void

  // Code language preference
  codeLanguage: CodeLanguage
  setCodeLanguage: (lang: CodeLanguage) => void
}

export const useDocsStore = create<DocsStore>((set) => ({
  activeSectionId: 'overview-intro',
  setActiveSectionId: (id) => set({ activeSectionId: id }),
  navigateTo: (id) =>
    set((state) => {
      const prefix = id.split('-')[0]
      const next = new Set(state.expandedGroups)
      next.add(prefix)
      return { activeSectionId: id, expandedGroups: next }
    }),

  sidebarOpen: true,
  setSidebarOpen: (open) => set({ sidebarOpen: open }),

  // All top-level groups expanded by default
  expandedGroups: new Set(['overview', 'payments', 'auth']),
  toggleGroup: (id) =>
    set((state) => {
      const next = new Set(state.expandedGroups)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return { expandedGroups: next }
    }),

  searchOpen: false,
  setSearchOpen: (open) => set({ searchOpen: open }),

  environment: 'sandbox',
  setEnvironment: (env) => set({ environment: env }),

  codeLanguage: 'curl',
  setCodeLanguage: (lang) => set({ codeLanguage: lang }),
}))
