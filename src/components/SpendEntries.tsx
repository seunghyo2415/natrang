// SpendEntries: "쓴 금액"을 여러 번 나눠 적는 내역 목록 + 합계 + 추가 입력칸
// 예) 같은 식당에서 처음 10,000동, 나중에 10,000동 더 → 두 줄로 적으면 합계 20,000동을 알아서 계산해요.
import { comma, sumCosts } from '../lib/money'
import { LOCAL_TZ, wallClock } from '../lib/time'
import type { Cost, SpendEntry } from '../types'
import { AmountInput } from './AmountInput'
import { Money, TotalsMoney } from './Money'

/** 메모 빠른 입력 */
const MEMO_CHIPS = ['🍽️ 식사', '🥤 음료', '🍺 술', '🍦 간식', '💵 팁', '🚕 그랩', '🛒 마트', '🎁 기념품']

export interface SpendDraft {
  amount: number | null
  currency: Cost['currency']
  memo: string
}

export const emptyDraft = (currency: Cost['currency']): SpendDraft => ({ amount: null, currency, memo: '' })

/** 입력칸에 적어 두고 「내역 추가」를 안 누른 금액도 저장할 때 같이 넣기 */
export function withDraft(entries: SpendEntry[], draft: SpendDraft, now: number): SpendEntry[] {
  if (!draft.amount) return entries
  return [...entries, toEntry(draft.amount, draft.currency, draft.memo, now)]
}

function toEntry(amount: number, currency: Cost['currency'], memo: string, now: number): SpendEntry {
  const m = memo.trim()
  return m ? { amount, currency, at: now, memo: m } : { amount, currency, at: now }
}

interface Props {
  entries: SpendEntry[]
  onChange: (entries: SpendEntry[]) => void
  draft: SpendDraft
  onDraft: (draft: SpendDraft) => void
  rate: number
  now: number
  /** 계획한 예산 (있으면 「예산과 똑같이 썼어요」·차이 표시) */
  budget?: Cost
  label?: string
}

export function SpendEntries({ entries, onChange, draft, onDraft, rate, now, budget, label = '실제로 쓴 금액 (3명 합계)' }: Props) {
  const total = sumCosts(entries)

  const add = () => {
    onChange(withDraft(entries, draft, now))
    onDraft(emptyDraft(draft.currency))
  }
  const remove = (i: number) => {
    const e = entries[i]
    if (window.confirm(`${comma(e.amount)}${e.currency === 'VND' ? '동' : '원'} 내역을 지울까요?`)) {
      onChange(entries.filter((_, j) => j !== i))
    }
  }

  // 예산과 비교 (같은 통화로만 쓴 경우에만 정확히 비교)
  const sameCur = budget && (budget.currency === 'VND' ? !total.krw : !total.vnd)
  const diff = sameCur ? (budget.currency === 'VND' ? total.vnd : total.krw) - budget.amount : 0

  return (
    <div>
      <div className="mb-1 font-semibold">{label}</div>

      {/* 지금까지 적은 내역 */}
      {entries.length > 0 && (
        <div className="mb-3 overflow-hidden rounded-2xl border-2 border-emerald-200 dark:border-emerald-900">
          <ul className="divide-y divide-slate-100 dark:divide-slate-700">
            {entries.map((e, i) => (
              <li key={i} className="flex items-center gap-2 px-3 py-2">
                <span className="w-6 shrink-0 text-sm text-slate-400">{i + 1}</span>
                <span className="min-w-0 flex-1">
                  <Money cost={e} rate={rate} />
                  {(e.memo || e.at) && (
                    <span className="block text-xs text-slate-500 dark:text-slate-400">
                      {e.at ? wallClock(e.at, LOCAL_TZ).time : ''}
                      {e.at && e.memo ? ' · ' : ''}
                      {e.memo}
                    </span>
                  )}
                </span>
                <button onClick={() => remove(i)} aria-label={`${i + 1}번 내역 지우기`} className="h-10 w-10 shrink-0 rounded-full text-lg text-slate-400">
                  🗑
                </button>
              </li>
            ))}
          </ul>
          <div className="flex items-baseline justify-between gap-2 bg-emerald-50 px-3 py-2.5 dark:bg-emerald-950/50">
            <span className="font-bold">합계 {entries.length > 1 && <span className="text-sm font-normal text-slate-500">({entries.length}건)</span>}</span>
            <span className="text-right text-emerald-800 dark:text-emerald-300">
              <TotalsMoney t={total} rate={rate} />
            </span>
          </div>
          {sameCur && diff !== 0 && (
            <div className={`px-3 pb-2 text-right text-sm font-semibold ${diff > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
              예산보다 {diff > 0 ? '+' : '−'}
              {comma(Math.abs(diff))}
              {budget.currency === 'VND' ? '동' : '원'}
            </div>
          )}
        </div>
      )}

      {/* 새 내역 입력 */}
      <AmountInput
        label={entries.length ? '＋ 더 쓴 금액' : undefined}
        amount={draft.amount}
        currency={draft.currency}
        rate={rate}
        onChange={(amount, currency) => onDraft({ ...draft, amount, currency })}
      />
      {/* 무엇에 썼는지 (선택) */}
      <input
        className="mt-2 w-full rounded-2xl border-2 border-slate-200 bg-white px-4 py-2.5 outline-none focus:border-sky-500 dark:border-slate-600 dark:bg-slate-900"
        value={draft.memo}
        onChange={(e) => onDraft({ ...draft, memo: e.target.value })}
        placeholder="📝 무엇에 썼나요? (선택) 예: 음료 추가"
        aria-label="메모"
      />
      <div className="mt-2 flex flex-wrap gap-1.5">
        {MEMO_CHIPS.map((c) => {
          const word = c.slice(c.indexOf(' ') + 1)
          const on = draft.memo === word
          return (
            <button
              key={c}
              onClick={() => onDraft({ ...draft, memo: on ? '' : word })}
              className={`rounded-full px-3 py-1.5 text-sm ${on ? 'bg-sky-600 text-white' : 'bg-slate-100 dark:bg-slate-700'}`}
            >
              {c}
            </button>
          )
        })}
      </div>

      <div className="mt-3 flex gap-2">
        <button
          onClick={add}
          disabled={!draft.amount}
          className="flex-1 rounded-2xl bg-emerald-600 py-3 text-lg font-bold text-white disabled:bg-slate-200 disabled:text-slate-400 dark:disabled:bg-slate-700"
        >
          ＋ 내역 추가
        </button>
        {budget && entries.length === 0 && !draft.amount && (
          <button
            onClick={() => onChange([toEntry(budget.amount, budget.currency, '', now)])}
            className="flex-1 rounded-2xl border-2 border-dashed border-slate-300 py-2 font-semibold text-slate-600 dark:border-slate-600 dark:text-slate-300"
          >
            예산과 똑같이 썼어요
          </button>
        )}
      </div>
    </div>
  )
}
