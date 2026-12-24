"use client"

import Image from "next/image"
import { useState } from "react"

export function NewsImage({
  src,
  alt,
  className,
  priority = false,
  fill: _fill = false,
}: {
  src?: string | null
  alt: string
  className?: string
  priority?: boolean
  fill?: boolean
}) {
  const [failed, setFailed] = useState(false)

  if (!src || failed) {
    return <div className="absolute inset-0 bg-gradient-to-br from-slate-700 via-slate-800 to-slate-900" />
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      priority={priority}
      className={className}
      onError={() => setFailed(true)}
    />
  )
}
