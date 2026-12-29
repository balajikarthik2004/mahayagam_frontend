import { useState } from 'react'
import { buttonClass } from '@/components/ui/buttonStyles'
import { passImage } from '@/lib/api'
import { cn } from '@/lib/cn'

/** The pass itself, with its QR code, and a link that opens it on its own to save it. */
export function PassPicture({ reference }: { reference: string }) {
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading')
  const url = passImage(reference)
  if (state === 'failed') {
    return (
      <p role="alert" className="mt-5 text-[14px] leading-[1.6] text-silver">
        The picture of your pass could not load. Your booking is safe. Reload the page to try again.
      </p>
    )
  }
  return (
    <>
      <img
        src={url}
        alt="Your pass, with the QR code to show at the gate"
        width={1080}
        height={1440}
        onLoad={() => setState('ready')}
        onError={() => setState('failed')}
        className={cn(
          'mx-auto mt-6 h-auto w-full max-w-[300px] rounded-2xl bg-[rgba(238,242,248,.05)] transition-opacity duration-500',
          state === 'loading' && 'opacity-40',
        )}
      />
      <a
        href={url}
        target="_blank"
        rel="noreferrer"
        className={buttonClass({ variant: 'lux', size: 'block' }, 'mt-7')}
      >
        Open the pass to save it
      </a>
    </>
  )
}
