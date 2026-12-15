import { apiGet } from '@/lib/api/client'

export interface SkillItem {
  id: string
  name: string
  slug: string
  category: string
  aliases: string[]
}

export async function fetchSkillSuggestions(query: string): Promise<SkillItem[]> {
  if (!query.trim()) return []
  const res = await apiGet<{ items: SkillItem[] }>(
    `/skills/suggest?q=${encodeURIComponent(query)}`,
  )
  return res.items
}
