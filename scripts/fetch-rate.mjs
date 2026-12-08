// fetch-rate.mjs: 인터넷에서 오늘 환율(1원 = 몇 동)을 받아 src/data/rate.json 에 적어요.
// GitHub Actions가 매일 아침과 배포할 때마다 앱을 만들기 직전에 실행해요.
// 받아 오지 못하거나 이상한 값이면 파일을 그대로 두고(지난 환율 유지) 조용히 넘어가요 → 배포는 멈추지 않아요.
import { readFile, writeFile } from 'node:fs/promises'

const FILE = new URL('../src/data/rate.json', import.meta.url)
const SOURCE_URL = 'https://open.er-api.com/v6/latest/KRW'

const old = JSON.parse(await readFile(FILE, 'utf8'))

try {
  const res = await fetch(SOURCE_URL, { signal: AbortSignal.timeout(15_000) })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const data = await res.json()
  const vnd = data?.rates?.VND
  // 1원은 대략 15~25동. 그 밖이면 잘못 받은 값으로 보고 쓰지 않아요.
  if (data?.result !== 'success' || typeof vnd !== 'number' || vnd < 10 || vnd > 30) {
    throw new Error(`이상한 응답: result=${data?.result}, VND=${vnd}`)
  }
  const next = {
    vndPerKrw: Math.round(vnd * 100) / 100,
    rateDate: new Date(data.time_last_update_unix * 1000).toISOString(),
    fetchedAt: new Date().toISOString(),
    source: 'open.er-api.com',
  }
  await writeFile(FILE, JSON.stringify(next, null, 2) + '\n')
  console.log(`환율 업데이트: 1원 = ${next.vndPerKrw}동 (이전 ${old.vndPerKrw}동, 기준 ${next.rateDate})`)
} catch (e) {
  console.warn(`::warning::환율을 받아 오지 못해 지난 값(1원 = ${old.vndPerKrw}동)을 그대로 써요: ${e.message}`)
}
