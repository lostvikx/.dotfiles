export type Meter = {
  percent: number
  limited: boolean
  resetsAt: number
}

export type GoUsage = {
  rolling: Meter
  weekly: Meter
  monthly: Meter
}

export type UsageRow = {
  label: string
  percent: number
  timeText: string
}

export type LabelTone = "base" | "warning" | "error"

// Tone from the rounded percent, so bar fill colour matches its width.
export function labelTone(percent: number): LabelTone {
  const rounded = Math.round(percent)
  if (rounded >= 90) return "error"
  if (rounded > 70) return "warning"
  return "base"
}

const pad2 = (value: number) => String(value).padStart(2, "0")

// Always two units, zero-padded, seconds rounded up, clamped at zero.
export function relativeReset(resetsAt: number, now: number): string {
  const delta = resetsAt - now
  const minutes = Number.isFinite(delta) ? Math.ceil(Math.max(0, delta) / 60000) : 0
  const days = Math.floor(minutes / 1440)
  const hours = Math.floor((minutes % 1440) / 60)
  const rest = minutes % 60
  if (days > 0) return `${pad2(days)}d ${pad2(hours)}h`
  return `${pad2(hours)}h ${pad2(rest)}m`
}

export function formatUsage(go: GoUsage | null | undefined, now: number): UsageRow[] {
  if (!go) return []
  const windows: Array<[string, Meter | undefined]> = [
    ["Session", go.rolling],
    ["Weekly", go.weekly],
    ["Monthly", go.monthly],
  ]
  return windows
    .filter(
      (window): window is [string, Meter] =>
        !!window[1] && Number.isFinite(window[1].percent) && Number.isFinite(window[1].resetsAt),
    )
    .map(([label, meter]) => ({
      label,
      percent: Math.round(meter.percent),
      timeText: relativeReset(meter.resetsAt, now),
    }))
}
