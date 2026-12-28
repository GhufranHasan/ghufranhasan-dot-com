'use client'

import { createContext, useContext } from 'react'

export type DashboardSessionActions = { request: (url: string, options?: RequestInit) => Promise<Response> }
export const DashboardSessionContext = createContext<DashboardSessionActions | null>(null)

export function useDashboardSession() {
  const context = useContext(DashboardSessionContext)
  if (!context) throw new Error('Dashboard session context is required')
  return context
}
