// ExpenseSheet: 원래 일정에 "실제로 쓴 금액"을 적는 창
// 같은 곳에서 여러 번 쓰면 내역을 한 줄씩 추가하고, 합계는 앱이 계산해요.
import { useState } from 'react'
import type { EditedItem } from '../lib/edits'
import { useTrip } from '../state/trip'
import { Money } from './Money'
import { BigButton, Sheet } from './Sheet'
import { emptyDraft, SpendEntries, withDraft } from './SpendEntries'

export function ExpenseSheet({ item, onClose }: { item: EditedItem; onClose: () => void }) {
  const { schedule, now, updateEdit } = useTrip()
  const rate = schedule.vndPerKrw
  const [entries, setEntries] = useState(item.spent)
  const [draft, setDraft] = useState(emptyDraft(item.spent.at(-1)?.currency ?? item.cost?.currency ?? 'VND'))

  const save = () => {
    const all = withDraft(entries, draft, now)
    updateEdit(item.id, { spent: all.length ? all : undefined, actual: undefined })
    onClose()
  }
  const clear = () => {
    if (!window.confirm('입력한 금액 내역을 전부 지울까요?')) return
    updateEdit(item.id, { spent: undefined, actual: undefined })
    onClose()
  }

  return (
    <Sheet title={`💳 ${item.title}`} onClose={onClose}>
      <div className="mb-4 rounded-2xl bg-slate-50 p-3 dark:bg-slate-900">
        <div className="text-sm text-slate-500 dark:text-slate-400">계획한 예산</div>
        <div className="text-lg">{item.cost ? <Money cost={item.cost} rate={rate} /> : '없음'}</div>
        {item.note && <div className="mt-1 text-sm text-slate-500 dark:text-slate-400">💬 {item.note}</div>}
      </div>

      <SpendEntries entries={entries} onChange={setEntries} draft={draft} onDraft={setDraft} rate={rate} now={now} budget={item.cost} />

      <div className="mt-5 space-y-2">
        <BigButton onClick={save}>저장</BigButton>
        {item.spent.length > 0 && (
          <BigButton variant="danger" onClick={clear}>
            입력한 금액 전부 지우기
          </BigButton>
        )}
      </div>
    </Sheet>
  )
}
