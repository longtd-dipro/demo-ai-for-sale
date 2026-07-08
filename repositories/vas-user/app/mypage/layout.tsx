'use client'

import { EventCartProvider } from '@/contexts/event-cart-context'
import { RegistrationDraftProvider } from '@/contexts/registration-draft-context'

export default function MypageLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <EventCartProvider>
      <RegistrationDraftProvider>
        {children}
      </RegistrationDraftProvider>
    </EventCartProvider>
  )
}
