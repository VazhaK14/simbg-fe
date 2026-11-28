export const roleLabels: Record<string, string> = {
  ADMIN: 'Admin',
  KOORDINATOR_BGN: 'Koordinator BGN',
  KEPALA_SPPG: 'Kepala SPPG',
  AHLI_GIZI: 'Ahli Gizi',
  PETUGAS_SPPG: 'Petugas SPPG',
  OPERATOR_SEKOLAH: 'Operator Sekolah',
}

export function labelRole(role?: string) {
  return role ? (roleLabels[role] ?? role) : ''
}
