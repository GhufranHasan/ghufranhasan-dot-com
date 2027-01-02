'use client'

import Image from 'next/image'
import { ArrowLeft, ArrowRight, ArrowUpRight, Expand, FileText, Laptop, Linkedin, Monitor, PanelsTopLeft, Smartphone, Tablet, X } from 'lucide-react'
import { useRef, useState, useSyncExternalStore, type MouseEvent } from 'react'
import styles from './devices.module.css'
import { linkedinViews, websiteViews } from '@/data/personalRebuild'

const devices = [Monitor, Laptop, Tablet, Smartphone]
const profileIcons = [Linkedin, PanelsTopLeft, FileText]
const breakpoints = ['(min-width: 1440px)', '(min-width: 960px)', '(min-width: 600px)']
function screenIndex() {
  const index = breakpoints.findIndex(query => matchMedia(query).matches)
  return index === -1 ? 3 : index
}
function subscribe(notify: () => void) {
  const queries = breakpoints.map(query => matchMedia(query))
  for (const query of queries) query.addEventListener('change', notify)
  return () => { for (const query of queries) query.removeEventListener('change', notify) }
}

const profileLayout = [
  'sm:col-start-1 sm:row-start-1',
  'sm:col-start-1 sm:row-start-2',
  'sm:col-start-2 sm:row-span-2 sm:row-start-1',
]

export default function ProofGallery({ source }: { source: 'website' | 'linkedin' }) {
  const website = source === 'website'
  const views = website ? websiteViews : linkedinViews
  const responsive = useSyncExternalStore(subscribe, screenIndex, () => 3)
  const [selected, select] = useState<number>()
  const active = selected ?? responsive
  const capture = websiteViews[active]
  const [open, setOpen] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const [index, setIndex] = useState(0)
  const current = views[index]
  const move = (offset: number) => setIndex((i) => (i + offset + views.length) % views.length)

  function enlarge(event: MouseEvent<HTMLAnchorElement>, i: number) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !dialog.current) return
    event.preventDefault()
    setIndex(i)
    setOpen(true)
    dialog.current.showModal()
  }

  return (
    <>
      {website ? (
        <div className={styles.showcase}>
          <div role="group" aria-label="Choose a screen size" className={styles.selector}>
            {websiteViews.map((view, i) => {
              const Icon = devices[i]
              return (
                <button type="button" key={view.title} aria-pressed={active === i}
                  onClick={() => select(i)}>
                  <Icon aria-hidden="true" size={19} />
                  {view.title}
                </button>
              )
            })}
          </div>
          <figure>
            <a className={styles.stage} href={capture.src} aria-label={`Enlarge ${capture.title} screenshot: Full resolution`}
               aria-haspopup="dialog" onClick={event => enlarge(event, active)}>
              <span className={styles.device} data-device={capture.title}>
                {/* Native source selection avoids fetching a desktop fallback before hydration. */}
                <picture>
                  {selected === undefined && breakpoints.map((media, i) => (
                    <source key={media} media={media} srcSet={websiteViews[i].src}
                      width={websiteViews[i].width} height={websiteViews[i].height} />
                  ))}
                  <img src={selected === undefined ? websiteViews[3].src : capture.src}
                    width={capture.width} height={capture.height} loading="lazy" decoding="async"
                    alt={selected === undefined ? 'Published homepage with free and sample review actions' : capture.alt} />
                </picture>
              </span>
              <span className={styles.enlarge}><Expand size={17} aria-hidden="true" /> Full resolution</span>
            </a>
            <figcaption className={styles.caption} aria-live="polite">
              <strong>{capture.title} · {capture.width} × {capture.height}</strong>
              <span>{capture.alt}</span>
            </figcaption>
          </figure>
          <noscript>

            {websiteViews.map(view => <a key={view.title} className="block min-h-12 text-orange-300 underline"
              href={view.src}>Open {view.title} original ({view.width} × {view.height})</a>)}
          </noscript>
        </div>
      ) : (
      <div className="mt-7 grid items-start gap-6 sm:grid-cols-[calc(53.9%_-_3rem)_1fr]">
        {views.map((view, i) => {
          const Icon = profileIcons[i]
          return (
            <a
              key={view.src}
              href={view.src}
              aria-label={`Enlarge ${view.title} screenshot`}
              aria-haspopup="dialog"
              className={`group block w-full min-w-0 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-500 ${profileLayout[i]}`}
              onClick={event => enlarge(event, i)}
            >
              <span className="flex min-h-12 items-center gap-2.5 font-semibold text-white group-hover:text-orange-500">
                <Icon size={19} aria-hidden="true" className="shrink-0 text-orange-500" />
                {view.title}
                <Expand size={17} aria-hidden="true" className="ml-auto text-orange-500" />
              </span>
              <span className="block rounded-lg border border-white/20 group-hover:border-orange-500 motion-safe:transition-colors">
                <Image
                  src={view.src}
                  alt={view.alt}
                  width={view.width}
                  height={view.height}
                  unoptimized
                  className="block h-auto w-full rounded-[inherit]"
                />
              </span>
            </a>
          )
        })}
      </div>
      )}
      <dialog
        onClose={() => setOpen(false)}
        ref={dialog}
        aria-label={website ? 'Homepage screenshots' : 'LinkedIn screenshots'}
        className="fixed inset-0 m-auto w-fit max-w-[96vw] rounded-lg border border-white/20 bg-background text-white backdrop:bg-background/95"
        onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close() }}
        onKeyDown={(event) => {
          if (event.key === 'ArrowLeft') move(-1)
          if (event.key === 'ArrowRight') move(1)
        }}
      >
        <div className="flex min-w-[min(92vw,24rem)] items-center gap-1 px-2 py-1">
          <span className="mr-auto pl-2 text-sm font-medium" aria-live="polite">{current.title}</span>
          <button type="button" aria-label="Previous screenshot" title="Previous" onClick={() => move(-1)} className="grid size-11 place-items-center hover:text-orange-500"><ArrowLeft size={18} /></button>
          <button type="button" aria-label="Next screenshot" title="Next" onClick={() => move(1)} className="grid size-11 place-items-center hover:text-orange-500"><ArrowRight size={18} /></button>
          <button type="button" aria-label="Close screenshots" title="Close" onClick={() => dialog.current?.close()} className="grid size-11 place-items-center hover:text-orange-500"><X size={20} /></button>
        </div>
        {open && <Image
          src={current.src}
          alt={current.alt}
          width={current.width}
          height={current.height}
          unoptimized
          className="mx-auto h-auto max-h-[calc(90dvh-7rem)] w-auto max-w-full object-contain"
        />}
        <a href={current.src} target="_blank" rel="noopener noreferrer" className="flex min-h-12 items-center justify-center gap-2 text-sm text-orange-500 hover:underline">
          Open original ({current.width} × {current.height}) <ArrowUpRight size={16} aria-hidden="true" />
        </a>
      </dialog>
    </>
  )
}
