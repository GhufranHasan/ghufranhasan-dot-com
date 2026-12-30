import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import ServiceQuestions from './ServiceQuestions'
import { homepageFaqs } from '@/data/faqs'

export default function FAQ() {
  return (
    <ServiceQuestions title="Questions founders ask before fixing the funnel" items={homepageFaqs}>
      <Link
        href="/faq"
        className="group mt-3 inline-flex min-h-11 items-center gap-2 font-medium text-orange-500 hover:underline lg:mt-6"
      >
        View all FAQs
        <ArrowRight size={18} aria-hidden="true" className="motion-safe:transition-transform motion-safe:group-hover:translate-x-1" />
      </Link>
    </ServiceQuestions>
  )
}
