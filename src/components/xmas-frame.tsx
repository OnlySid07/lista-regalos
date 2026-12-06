export function XmasFrame() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-40">
      <div className="xmas-frame-bar absolute inset-x-0 top-0 h-3 sm:h-4" />
      <div className="xmas-frame-bar absolute inset-x-0 bottom-0 h-3 sm:h-4" />
      <div className="xmas-frame-bar absolute inset-y-0 left-0 w-3 sm:w-4" />
      <div className="xmas-frame-bar absolute inset-y-0 right-0 w-3 sm:w-4" />
    </div>
  )
}
