import { getVisibleSocialLinks, type SocialSettings } from '@/data/socialLinks'
import SocialIcon from '@/components/ui/SocialIcon'
import SocialLinksModal from '@/components/layout/SocialLinksModal'

export default function SocialLinks({ settings }: { settings: SocialSettings }) {
  const primary = getVisibleSocialLinks(settings, 'primary')
  const more = getVisibleSocialLinks(settings, 'more')
  if (!primary.length && !more.length) return null

  return (
    <div className="mt-6 flex flex-wrap gap-3" data-social-links>
      {primary.map((social) => (
        <a key={social.id} href={social.href} target="_blank" rel="noopener noreferrer"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-orange-500/30 bg-orange-500/10 text-white transition-colors hover:bg-orange-500 hover:text-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500"
          aria-label={social.label} title={social.label} data-social-id={social.id}>
          <SocialIcon id={social.id} />
        </a>
      ))}
      {more.length > 0 && (
        <SocialLinksModal links={more} label="All Links" iconOnly
          className="flex h-11 w-11 items-center justify-center rounded-full border border-orange-500/30 bg-orange-500/10 text-white transition-colors hover:bg-orange-500 hover:text-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500" />
      )}
    </div>
  )
}
