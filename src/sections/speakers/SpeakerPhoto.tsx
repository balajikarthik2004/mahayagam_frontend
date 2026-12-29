import { useState } from 'react'
import type { Speaker } from '@/data/speakers'
import { asset } from '@/lib/asset'

interface SpeakerPhotoProps {
  speaker: Speaker
  alt?: string
  className?: string
}

/** A photo that takes itself away if it is not there, so the initials behind it show. */
export function SpeakerPhoto({ speaker, alt = '', className }: SpeakerPhotoProps) {
  const [missing, setMissing] = useState(false)
  if (missing) return null
  return (
    <img
      src={asset(`img/speakers/${speaker.photo}`)}
      alt={alt}
      loading="lazy"
      className={className}
      onError={() => setMissing(true)}
    />
  )
}
