import { useEffect } from 'react'
import { useDocsStore } from '../store/useDocsStore'

/**
 * Syncs ?section= URL param ↔ activeSectionId in the store.
 * - On mount: reads ?section= and navigates to it
 * - On section change: updates the URL (pushState)
 * - On browser back/forward: reads URL and navigates
 */
export const useUrlSync = () => {
  const { activeSectionId, navigateTo } = useDocsStore()

  // On mount: read initial ?section= param
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const section = params.get('section')
    if (section) {
      navigateTo(section)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // When activeSectionId changes: push to URL
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const current = params.get('section')
    if (current === activeSectionId) return // avoid duplicate history entries

    params.set('section', activeSectionId)
    window.history.pushState({ section: activeSectionId }, '', `?${params.toString()}`)
  }, [activeSectionId])

  // Browser back / forward: sync URL → store
  useEffect(() => {
    const onPopState = () => {
      const params = new URLSearchParams(window.location.search)
      const section = params.get('section')
      if (section) navigateTo(section)
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [navigateTo])
}
