import type { PartnerEmblemName } from '@/components/icons/PartnerEmblem'

export interface PartnerTier {
  name: string
  text: string
  emblem: PartnerEmblemName
  /** Names the emblem's own small movement in `styles/scenes/partners.css`. */
  motion: string
}

export const PARTNER_TIERS: PartnerTier[] = [
  {
    name: 'Title partner',
    text: 'Your brand name with the event name, on the stage, passes and all ads.',
    emblem: 'trishul',
    motion: 'emb-tri',
  },
  {
    name: 'Concert partner',
    text: 'Your brand name on the celebrity concert or the OMG Band show.',
    emblem: 'damaru',
    motion: 'emb-dam',
  },
  {
    name: 'Annadanam partner',
    text: 'Your brand serves dinner to all guests.',
    emblem: 'vessel',
    motion: 'emb-pot',
  },
  {
    name: 'Stall partner',
    text: 'Your own stall, where you can meet visitors.',
    emblem: 'mandapa',
    motion: 'emb-man',
  },
  {
    name: 'Community partner',
    text: 'For media, temples and colleges that bring their people.',
    emblem: 'mala',
    motion: 'emb-mala',
  },
]
