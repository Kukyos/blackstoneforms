import { Brand } from '@/components/Brand'

export function Boot() {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center bg-ink-50">
      <Brand className="mb-6 animate-pulse" />
      <div className="h-1 w-24 overflow-hidden rounded-full bg-ink-100">
        <div className="h-full w-1/2 animate-[loading_1.2s_ease-in-out_infinite] rounded-full bg-gold-400" />
      </div>
      <style>{`@keyframes loading { 0% { transform: translateX(-100%) } 100% { transform: translateX(200%) } }`}</style>
    </div>
  )
}
