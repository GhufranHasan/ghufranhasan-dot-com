export const socialLinks = [
  { id: 'linkedin', label: 'LinkedIn', href: 'https://linkedin.com/in/ghufranhasan', description: 'Professional insights and conversations', placement: 'primary' },
  { id: 'instagram', label: 'Instagram', href: 'https://instagram.com/ghufranhasan_com', description: 'Behind the scenes and personal updates', placement: 'primary' },
  { id: 'facebook', label: 'Facebook', href: 'https://facebook.com/GhufranHasanDotCom', description: 'Updates and conversations', placement: 'primary' },
  { id: 'email', label: 'Email', href: 'mailto:ghufran@ghufranhasan.com', description: 'Direct questions, collaborations, and project conversations', placement: 'more' },
  { id: 'x', label: 'X (Twitter)', href: 'https://x.com/Ghufran_Hasan', description: 'Quick thoughts on LinkedIn, funnels, and building online', placement: 'more' },
  { id: 'substack', label: 'Substack', href: 'https://ghufranhasan.substack.com', description: 'Newsletter-style ideas and longer notes', placement: 'more' },
  { id: 'tiktok', label: 'TikTok', href: 'https://tiktok.com/@ghufranhasan_com', description: 'Short-form lessons and creator experiments', placement: 'more' },
  { id: 'medium', label: 'Medium', href: 'https://medium.com/@ghufranhasan', description: 'Articles, frameworks, and deeper breakdowns', placement: 'more' },
  { id: 'threads', label: 'Threads', href: 'https://threads.net/@ghufranhasan_com', description: 'Casual thoughts and personal brand updates', placement: 'more' },
] as const

export type SocialLinkId = (typeof socialLinks)[number]['id']
export type SocialVisibility = Record<SocialLinkId, boolean>
export type SocialSettings = {
  showSocialLinks: boolean
  showMoreLinks: boolean
  visibility: SocialVisibility
}

export const socialLinkIds = socialLinks.map((link) => link.id)
export const DEFAULT_SOCIAL_SETTINGS: SocialSettings = {
  showSocialLinks: true,
  showMoreLinks: true,
  visibility: Object.fromEntries(socialLinkIds.map((id) => [id, true])) as SocialVisibility,
}
export const HIDDEN_SOCIAL_SETTINGS: SocialSettings = {
  showSocialLinks: false,
  showMoreLinks: false,
  visibility: Object.fromEntries(socialLinkIds.map((id) => [id, false])) as SocialVisibility,
}

export function isSocialSettings(value: unknown): value is SocialSettings {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false
  const item = value as Record<string, unknown>
  if (Object.keys(item).length !== 3 || !['showSocialLinks', 'showMoreLinks', 'visibility'].every((key) => Object.hasOwn(item, key))
    || typeof item.showSocialLinks !== 'boolean' || typeof item.showMoreLinks !== 'boolean') return false
  if (!item.visibility || typeof item.visibility !== 'object' || Array.isArray(item.visibility)) return false
  const visibility = item.visibility as Record<string, unknown>
  return Object.keys(visibility).length === socialLinkIds.length
    && socialLinkIds.every((id) => Object.hasOwn(visibility, id) && typeof visibility[id] === 'boolean')
}

export function getVisibleSocialLinks(settings: SocialSettings, placement: 'primary' | 'more') {
  if (!settings.showSocialLinks || (placement === 'more' && !settings.showMoreLinks)) return []
  return socialLinks.filter((link) => link.placement === placement && settings.visibility[link.id])
}
