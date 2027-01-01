import { CTA } from '@/config/cta'
import { conversionOffers } from '@/data/offers'

const outputs = [
  'One visible obstacle and one next step',
  'Recorded diagnosis, copy/CTA recommendations and prioritised fixes',
  'One conversion page, enquiry flow, tracking and handover',
]
const timings = [
  'By email after your request. No call required.',
  'Usually 2-3 business days after inputs are confirmed',
  'About 10 business days after scope, access and materials are ready',
]

export default function OfferComparison() {
  return (
    <section id="compare" className="neon-deep scroll-mt-28 py-14 md:py-20">
      <div className="container-custom">
        <h2 className="text-3xl font-bebas text-white md:text-4xl">
          {CTA.freeReview.shortLabel} vs. {CTA.audit.label} vs. {CTA.sprint.label}
        </h2>
        <p className="mt-4 max-w-3xl leading-7 text-white/70">
          A review flags a visible issue. An audit diagnoses it in depth. A sprint implements the
          agreed page and enquiry path.
        </p>
        <table
          role="table"
          className="mt-8 block w-full border-collapse text-left text-sm md:table"
        >
          <caption className="sr-only">Conversion offer comparison</caption>
          <thead role="rowgroup" className="sr-only md:not-sr-only md:table-header-group">
            <tr role="row" className="border-b border-white/20">
              {['Option', 'Investment', 'What you receive', 'Timing'].map((label) => (
                <th
                  key={label}
                  role="columnheader"
                  scope="col"
                  className="px-4 py-4 font-semibold text-orange-300"
                >
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody role="rowgroup" className="block md:table-row-group">
            {conversionOffers.map((offer, i) => (
              <tr
                key={offer.id}
                role="row"
                className="mb-4 grid gap-3 rounded-lg border border-white/15 p-5 md:table-row md:rounded-none md:border-x-0 md:border-t-0 md:p-0"
              >
                <th
                  role="rowheader"
                  scope="row"
                  className="block text-base font-semibold text-white md:table-cell md:w-1/5 md:p-4"
                >
                  {offer.title}
                </th>
                <td role="cell" className="block text-white/80 md:table-cell md:p-4">
                  <span aria-hidden="true" className="mr-2 font-semibold text-orange-300 md:hidden">
                    Investment:
                  </span>
                  {offer.price}
                </td>
                <td
                  role="cell"
                  className="block leading-7 text-white/75 md:table-cell md:w-1/3 md:p-4"
                >
                  <span aria-hidden="true" className="mr-2 font-semibold text-orange-300 md:hidden">
                    Receive:
                  </span>
                  {outputs[i]}
                </td>
                <td role="cell" className="block leading-7 text-white/75 md:table-cell md:p-4">
                  <span aria-hidden="true" className="mr-2 font-semibold text-orange-300 md:hidden">
                    Timing:
                  </span>
                  {timings[i]}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-5 max-w-3xl text-sm leading-7 text-white/65">
          Audit credit toward a sprint is not automatic. If applicable, the credit and eligibility
          must be confirmed in the written scope before implementation. Custom software, extra
          pages, managed outreach and ongoing implementation are not included in these prices.
        </p>
      </div>
    </section>
  )
}
