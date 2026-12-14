export const parseAphCodes = (value: string): string[] =>
  value
    .split(',')
    .map((code) => code.trim())
    .filter(Boolean)

// On for everyone when enabled; otherwise only for the listed APH codes (pilot)
export const isFeatureEnabled = (enabled: boolean, allowedAphCodes: string[], username?: string | null) =>
  enabled || (!!username && allowedAphCodes.includes(username))
