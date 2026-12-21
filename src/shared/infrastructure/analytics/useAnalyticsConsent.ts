'use client'

import { useSyncExternalStore } from 'react'

import {
  type AnalyticsConsent,
  readConsent,
  serverConsent,
  subscribeToConsent,
} from './consent'

export const useAnalyticsConsent = (): AnalyticsConsent =>
  useSyncExternalStore(subscribeToConsent, readConsent, serverConsent)
