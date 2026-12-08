// Checklist: 체크 상태가 폰에 저장되는 체크리스트
// listKey 를 주면 그 목록에 내가 직접 항목을 추가·삭제할 수 있어요 (각자 폰에만 저장).
import { useState } from 'react'
import { useTrip, type ChecklistItem } from '../state/trip'

interface Props {
  title: string
  items: ChecklistItem[]
  /** 직접 추가 기능을 켤 목록 이름 (예: "packing") */
  listKey?: string
}

export function Checklist({ title, items, listKey }: Props) {
  const { checks, toggleCheck, customChecks, addCustomCheck, deleteCustomCheck } = useTrip()
  const [text, setText] = useState('')
  const mine = listKey ? (customChecks[listKey] ?? []) : []
  const all = [...items, ...mine]
  const mineIds = new Set(mine.map((i) => i.id))
  const done = all.filter((i) => checks[i.id]).length

  const add = () => {
    const t = text.trim()
    if (!t || !listKey) return
    addCustomCheck(listKey, t)
    setText('')
  }
  const remove = (i: ChecklistItem) => {
    if (listKey && window.confirm(`「${i.text}」을(를) 목록에서 지울까요?`)) deleteCustomCheck(listKey, i.id)
  }

  return (
    <div className="rounded-2xl bg-white p-4 shadow-sm dark:bg-slate-800">
      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-lg font-bold">{title}</h3>
        <span className={`rounded-full px-2.5 py-0.5 text-sm font-bold ${done === all.length ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300'}`}>
          {done}/{all.length}
        </span>
      </div>
      <div className="mb-3 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700">
        <div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${all.length ? (done / all.length) * 100 : 0}%` }} />
      </div>
      <ul className="divide-y divide-slate-100 dark:divide-slate-700">
        {all.map((i) => (
          <li key={i.id} className="flex items-center gap-1">
            <label className="flex min-h-12 min-w-0 flex-1 cursor-pointer items-center gap-3 py-2">
              <input
                type="checkbox"
                checked={!!checks[i.id]}
                onChange={() => toggleCheck(i.id)}
                className="h-6 w-6 shrink-0 accent-emerald-600"
              />
              <span className={checks[i.id] ? 'text-slate-400 line-through' : ''}>
                {i.text}
                {mineIds.has(i.id) && <span className="ml-1.5 rounded-full bg-lime-200 px-2 text-xs text-lime-900">내가 추가</span>}
              </span>
            </label>
            {mineIds.has(i.id) && (
              <button onClick={() => remove(i)} aria-label={`${i.text} 지우기`} className="h-11 w-11 shrink-0 rounded-full text-lg text-slate-400">
                🗑
              </button>
            )}
          </li>
        ))}
      </ul>

      {listKey && (
        <div className="mt-3 flex gap-2">
          <input
            className="min-w-0 flex-1 rounded-2xl border-2 border-slate-200 bg-white px-4 py-2.5 outline-none focus:border-sky-500 dark:border-slate-600 dark:bg-slate-900"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && !e.nativeEvent.isComposing && add()}
            placeholder="＋ 직접 추가 (예: 손풍기)"
            aria-label={`${title}에 항목 추가`}
          />
          <button
            onClick={add}
            disabled={!text.trim()}
            className="shrink-0 rounded-2xl bg-emerald-600 px-4 font-bold text-white disabled:bg-slate-200 disabled:text-slate-400 dark:disabled:bg-slate-700"
          >
            추가
          </button>
        </div>
      )}
    </div>
  )
}
