import type { AnchorHTMLAttributes } from 'react'
import { buttonClass, type ButtonLook } from './buttonStyles'

type ButtonLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & ButtonLook

export function ButtonLink({ variant, size, className, children, ...props }: ButtonLinkProps) {
  return (
    <a className={buttonClass({ variant, size }, className)} {...props}>
      {children}
    </a>
  )
}
