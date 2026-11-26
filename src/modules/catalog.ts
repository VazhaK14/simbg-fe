import { mbg1Module } from './mbg1/module'
import { mbg2Module } from './mbg2/module'
import { mbg3Module } from './mbg3/module'
import { mbg4Module } from './mbg4/module'
import { mbg5Module } from './mbg5/module'
import type { ModuleDefinition } from './types'

export type { ModuleDefinition, ModuleId } from './types'

export const moduleCatalog: ModuleDefinition[] = [
  mbg1Module,
  mbg2Module,
  mbg3Module,
  mbg4Module,
  mbg5Module,
]

export function moduleEntry(module: ModuleDefinition, role?: string) {
  return module.entryForRole?.(role) ?? `/${module.id}`
}
