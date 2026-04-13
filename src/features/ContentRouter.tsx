import React, { useEffect } from 'react'
import { useDocsStore } from '../store/useDocsStore'
import { OverviewSection } from './overview/OverviewSection'
import { AuthSection } from './auth/AuthSection'
import { PaymentsSection } from './payments/PaymentsSection'
import { WebhooksSection } from './webhooks/WebhooksSection'
import { SandboxSection } from './sandbox/SandboxSection'
import { ErrorsSection } from './errors/ErrorsSection'
import {
  FiatSection,
  BlockchainSection,
  KycSection,
  SdksSection,
  ChangelogSection,
} from './misc/MiscSections'

// Map a section prefix (first segment of the ID) to its component
const SECTION_MAP: Record<string, React.FC> = {
  overview:   OverviewSection,
  auth:       AuthSection,
  payments:   PaymentsSection,
  fiat:       FiatSection,
  blockchain: BlockchainSection,
  webhooks:   WebhooksSection,
  kyc:        KycSection,
  sandbox:    SandboxSection,
  errors:     ErrorsSection,
  sdks:       SdksSection,
  changelog:  ChangelogSection,
}

export const ContentRouter: React.FC = () => {
  const { activeSectionId } = useDocsStore()
  const prefix = activeSectionId.split('-')[0]
  const Component = SECTION_MAP[prefix] ?? OverviewSection

  useEffect(() => {
    // Try immediately — works when navigating within the same section
    const el = document.getElementById(activeSectionId)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
      return
    }

    // Cross-section: element not in DOM yet, wait for next paint
    const raf = requestAnimationFrame(() => {
      document.getElementById(activeSectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
    return () => cancelAnimationFrame(raf)
  }, [activeSectionId])

  return (
    <main className="flex-1 min-w-0 px-6 md:px-10 py-10 max-w-4xl mx-auto w-full fade-in">
      <Component key={prefix} />
    </main>
  )
}
