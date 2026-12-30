import { ClipboardList, Globe, Linkedin, MailCheck, MessageSquare, Star, Users } from 'lucide-react'

const funnels = [
  {
    title: 'Project enquiries',
    stages: [
      { icon: Linkedin, label: 'LinkedIn profile', action: 'Name the buyer and the problem you solve.' },
      { icon: Globe, label: 'Service page', action: 'Show a sample of the work they need.' },
      { icon: ClipboardList, label: 'Project brief', action: 'Ask about scope, budget and timing.' },
      { icon: MailCheck, label: 'Qualified enquiry', action: 'Route the brief to your inbox for review.' },
    ],
  },
  {
    title: 'Skool memberships',
    stages: [
      { icon: MessageSquare, label: 'LinkedIn post', action: 'Teach one skill your members want to learn.' },
      { icon: Globe, label: 'Bridge website', action: 'Preview a lesson before asking people to join.' },
      { icon: Users, label: 'Free community', action: 'Welcome members with a hands-on exercise.' },
      { icon: Star, label: 'Optional paid tier', action: 'Offer personal feedback on their work.' },
    ],
  },
]

// Only the icon column tapers, so stage descriptions can wrap at any text size.
const layers = [
  'from-purple-950 to-purple-800 [clip-path:polygon(0_0,100%_0,92%_100%,8%_100%)]',
  'from-purple-800 to-purple-900 [clip-path:polygon(8%_0,92%_0,84%_100%,16%_100%)]',
  'from-purple-900 to-orange-500/45 [clip-path:polygon(16%_0,84%_0,76%_100%,24%_100%)]',
  'bg-orange-500 text-background [clip-path:polygon(24%_0,76%_0,68%_100%,32%_100%)]',
]

export default function FunnelDiagrams() {
  return (
    <div id="funnels" className="grid scroll-mt-56 gap-9 md:col-span-2 md:grid-cols-2 md:gap-8 lg:gap-16">
      {funnels.map(({ title, stages }) => (
        <figure key={title} className="border-t border-white/15 pt-5">
          <figcaption className="mb-5 font-bebas text-xl font-medium text-white lg:text-2xl">
            {title}
          </figcaption>
          <ol className="grid auto-rows-fr gap-1">
            {stages.map(({ icon: Icon, label, action }, index) => (
              <li key={label} className="grid grid-cols-[30%_1fr] gap-4 lg:gap-6">
                <span aria-hidden="true" className={`grid place-items-center bg-linear-to-b ${layers[index]}`}>
                  <Icon className="size-5 lg:size-6" strokeWidth={1.75} />
                </span>
                <div className="self-center py-2">
                  <p className="font-semibold text-white">{label}</p>
                  <p className="mt-1 text-sm leading-5 text-pretty text-white/75">{action}</p>
                </div>
              </li>
            ))}
          </ol>
        </figure>
      ))}
    </div>
  )
}
