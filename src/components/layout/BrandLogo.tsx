import { getImageProps } from 'next/image'

// Preserve optimized candidates without Next Image's inline placeholder style.
export default function BrandLogo({ size, className }: { size: number; className: string }) {
  const { props } = getImageProps({
    src: '/images/brand-logo.png', alt: 'Ghufran Hasan logo', width: size, height: size,
  })
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img {...props} alt={props.alt} style={undefined} className={className} />
  )
}
