import { useEffect, useRef, type ReactNode } from 'react'

/** 네이티브 dialog라 포커스 가두기와 Esc 닫기를 브라우저가 처리한다. */
export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current!
    if (!dialog.open) dialog.showModal()
  }, [])
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      className="w-[min(92vw,440px)] rounded-2xl bg-white p-6 text-navy shadow-xl"
    >
      <h2 className="text-xl font-extrabold">{title}</h2>
      {children}
    </dialog>
  )
}
