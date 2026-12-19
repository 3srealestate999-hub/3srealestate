// src/lib/ip-block.ts
import { prisma } from './prisma'

const KEY = 'blocked_ips'

export interface BlockedIp {
  ip: string
  reason?: string
  blockedAt: string
}

export function getClientIp(headers: Headers | Record<string, any> | undefined): string {
  if (!headers) return 'Unknown'
  const get = (name: string): string | undefined => {
    if (typeof (headers as Headers).get === 'function') return (headers as Headers).get(name) ?? undefined
    const v = (headers as Record<string, any>)[name]
    return Array.isArray(v) ? v[0] : v
  }
  return get('x-forwarded-for')?.split(',')[0]?.trim() || get('x-real-ip') || 'Unknown'
}

export function isValidIp(ip: string): boolean {
  if (ip.length > 45) return false
  const v4 = /^(25[0-5]|2[0-4]\d|1?\d?\d)(\.(25[0-5]|2[0-4]\d|1?\d?\d)){3}$/
  const v6 = /^[0-9a-fA-F:]+$/
  const mapped = ip.toLowerCase().startsWith('::ffff:') && v4.test(ip.slice(7))
  return v4.test(ip) || mapped || (ip.includes(':') && v6.test(ip))
}

export async function getBlockedIps(): Promise<BlockedIp[]> {
  try {
    const row = await prisma.siteSettings.findUnique({ where: { key: KEY } })
    if (!row?.value) return []
    const parsed = JSON.parse(row.value)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export async function saveBlockedIps(list: BlockedIp[]) {
  const value = JSON.stringify(list)
  await prisma.siteSettings.upsert({
    where: { key: KEY },
    update: { value },
    create: { key: KEY, value },
  })
}

export async function isIpBlocked(ip: string): Promise<boolean> {
  if (!ip || ip === 'Unknown') return false
  return (await getBlockedIps()).some((b) => b.ip === ip)
}

// ---- Disabled accounts (per-user block; ends their sessions and stops login) ----
const USERS_KEY = 'disabled_users'

export async function getDisabledUserIds(): Promise<string[]> {
  try {
    const row = await prisma.siteSettings.findUnique({ where: { key: USERS_KEY } })
    if (!row?.value) return []
    const parsed = JSON.parse(row.value)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export async function setUserDisabled(userId: string, disabled: boolean) {
  const set = new Set(await getDisabledUserIds())
  if (disabled) set.add(userId)
  else set.delete(userId)
  const value = JSON.stringify(Array.from(set))
  await prisma.siteSettings.upsert({
    where: { key: USERS_KEY },
    update: { value },
    create: { key: USERS_KEY, value },
  })
}

export async function isUserDisabled(userId?: string | null): Promise<boolean> {
  if (!userId) return false
  return (await getDisabledUserIds()).includes(userId)
}