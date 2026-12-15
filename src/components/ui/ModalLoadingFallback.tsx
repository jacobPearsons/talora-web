export function ModalLoadingFallback() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/20"
    >
      <span className="sr-only">Loading dialog...</span>
    </div>
  )
}
