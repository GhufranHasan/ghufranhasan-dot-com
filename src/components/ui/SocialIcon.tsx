import { BookOpenText, Facebook, Instagram, Linkedin, Mail, Music2, Newspaper, Radio, X } from 'lucide-react'
import type { SocialLinkId } from '@/data/socialLinks'

const icons = { linkedin: Linkedin, instagram: Instagram, facebook: Facebook, email: Mail, x: X, substack: Newspaper, tiktok: Music2, medium: BookOpenText, threads: Radio }

export default function SocialIcon({ id, size = 18, className }: { id: SocialLinkId; size?: number; className?: string }) {
  const Icon = icons[id]
  return <Icon size={size} className={className} aria-hidden="true" />
}
