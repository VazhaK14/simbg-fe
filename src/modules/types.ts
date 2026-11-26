import type { Component } from 'vue'

export type ModuleId = 'mbg1' | 'mbg2' | 'mbg3' | 'mbg4' | 'mbg5'

export interface ModuleNavigationGroup {
  label: string
  items: { label: string; icon: Component; to?: string; roles?: readonly string[] }[]
}

export interface ModuleDefinition {
  id: ModuleId
  label: string
  name: string
  description: string
  icon: Component
  navigation: ModuleNavigationGroup[]
  entryForRole?: (role: string | undefined) => string
}
