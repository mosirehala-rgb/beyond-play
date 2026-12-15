export function Emoji({ children }: { children: string }) {
  return <span className="site-emoji" aria-hidden="true" data-emoji={children} />
}
