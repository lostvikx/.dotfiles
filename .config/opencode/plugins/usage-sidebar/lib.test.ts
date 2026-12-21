import assert from "node:assert/strict"
import { test } from "node:test"
import { formatUsage, labelTone, relativeReset } from "./lib.ts"
import type { GoUsage } from "./lib.ts"

const NOW = 1_700_000_000_000
const MIN = 60000
const HOUR = 60 * MIN
const DAY = 24 * HOUR

const go: GoUsage = {
  rolling: { percent: 2, limited: false, resetsAt: NOW + 4 * HOUR + 17 * MIN },
  weekly: { percent: 16, limited: false, resetsAt: NOW + 5 * DAY + 5 * HOUR },
  monthly: { percent: 73, limited: false, resetsAt: NOW + 12 * DAY + 23 * HOUR },
}

test("formats two zero-padded units, rounding seconds up", () => {
  assert.equal(relativeReset(NOW + 12 * DAY + 23 * HOUR + 59_000, NOW), "12d 23h")
  assert.equal(relativeReset(NOW + 12 * DAY + 20 * HOUR, NOW), "12d 20h")
  assert.equal(relativeReset(NOW + 5 * DAY + 2 * HOUR, NOW), "05d 02h")
  assert.equal(relativeReset(NOW + DAY, NOW), "01d 00h")
  assert.equal(relativeReset(NOW + 25 * HOUR, NOW), "01d 01h")
  assert.equal(relativeReset(NOW + 4 * HOUR + 17 * MIN + 30_000, NOW), "04h 18m")
  assert.equal(relativeReset(NOW + HOUR + 40 * MIN, NOW), "01h 40m")
  assert.equal(relativeReset(NOW + HOUR, NOW), "01h 00m")
  assert.equal(relativeReset(NOW + 45 * MIN, NOW), "00h 45m")
  assert.equal(relativeReset(NOW + 30_000, NOW), "00h 01m")
})

test("shows the full window just after it starts", () => {
  assert.equal(relativeReset(NOW + 5 * HOUR - 59_000, NOW), "05h 00m")
  assert.equal(relativeReset(NOW + 5 * HOUR - 61_000, NOW), "04h 59m")
  assert.equal(relativeReset(NOW + 7 * DAY - 30_000, NOW), "07d 00h")
  assert.equal(relativeReset(NOW + 7 * DAY - 61_000, NOW), "06d 23h")
  assert.equal(relativeReset(NOW + 12 * DAY + 23 * HOUR - 30_000, NOW), "12d 23h")
  assert.equal(relativeReset(NOW + 12 * DAY + 23 * HOUR - 61_000, NOW), "12d 22h")
})

test("clamps past resets at zero", () => {
  assert.equal(relativeReset(NOW - HOUR, NOW), "00h 00m")
  assert.equal(relativeReset(NOW, NOW), "00h 00m")
})

test("clamps non-finite reset inputs at zero", () => {
  assert.equal(relativeReset(NaN, NOW), "00h 00m")
  assert.equal(relativeReset(Infinity, NOW), "00h 00m")
  assert.equal(relativeReset(NOW + HOUR, NaN), "00h 00m")
})

test("renders one bare row per window, no prose", () => {
  const rows = formatUsage(go, NOW)
  assert.deepEqual(rows, [
    { label: "Session", percent: 2, timeText: "04h 17m" },
    { label: "Weekly", percent: 16, timeText: "05d 05h" },
    { label: "Monthly", percent: 73, timeText: "12d 23h" },
  ])
  const text = rows.map((row) => `${row.label} ${row.percent} ${row.timeText}`).join("\n")
  assert.ok(!text.includes("Resets in"))
  assert.ok(!text.includes("used"))
})

test("rounds fractional percent, keeps integers as returned", () => {
  const fractional = { ...go, rolling: { ...go.rolling, percent: 2.6 } }
  assert.equal(formatUsage(fractional, NOW)[0]?.percent, 3)
  assert.equal(formatUsage(go, NOW)[0]?.percent, 2)
})

test("keeps 0 and 100 percent as-is for the bar", () => {
  const edge: GoUsage = {
    rolling: { percent: 0, limited: false, resetsAt: NOW + 45 * MIN },
    weekly: { percent: 100, limited: true, resetsAt: NOW + 5 * DAY + 5 * HOUR },
    monthly: { percent: 5, limited: false, resetsAt: NOW + 12 * DAY + 20 * HOUR },
  }
  assert.deepEqual(formatUsage(edge, NOW), [
    { label: "Session", percent: 0, timeText: "00h 45m" },
    { label: "Weekly", percent: 100, timeText: "05d 05h" },
    { label: "Monthly", percent: 5, timeText: "12d 20h" },
  ])
})

test("renders nothing without Go usage", () => {
  assert.deepEqual(formatUsage(undefined, NOW), [])
  assert.deepEqual(formatUsage(null, NOW), [])
  assert.deepEqual(
    formatUsage({ ...go, rolling: undefined as unknown as GoUsage["rolling"] }, NOW),
    [
      { label: "Weekly", percent: 16, timeText: "05d 05h" },
      { label: "Monthly", percent: 73, timeText: "12d 23h" },
    ],
  )
})

test("drops meters with non-finite percent or resetsAt", () => {
  const nanPercent = formatUsage({ ...go, rolling: { ...go.rolling, percent: NaN } }, NOW)
  assert.deepEqual(nanPercent, [
    { label: "Weekly", percent: 16, timeText: "05d 05h" },
    { label: "Monthly", percent: 73, timeText: "12d 23h" },
  ])
  assert.ok(!JSON.stringify(nanPercent).includes("NaN"))

  assert.deepEqual(formatUsage({ ...go, weekly: { ...go.weekly, resetsAt: Infinity } }, NOW), [
    { label: "Session", percent: 2, timeText: "04h 17m" },
    { label: "Monthly", percent: 73, timeText: "12d 23h" },
  ])
  assert.deepEqual(formatUsage({ ...go, monthly: { ...go.monthly, percent: Infinity } }, NOW), [
    { label: "Session", percent: 2, timeText: "04h 17m" },
    { label: "Weekly", percent: 16, timeText: "05d 05h" },
  ])
  assert.deepEqual(
    formatUsage(
      {
        rolling: { ...go.rolling, percent: NaN },
        weekly: { ...go.weekly, resetsAt: NaN },
        monthly: { ...go.monthly, resetsAt: -Infinity },
      },
      NOW,
    ),
    [],
  )
})

test("label tone thresholds on the rounded display percent", () => {
  assert.equal(labelTone(0), "base")
  assert.equal(labelTone(70), "base")
  assert.equal(labelTone(71), "warning")
  assert.equal(labelTone(89), "warning")
  assert.equal(labelTone(90), "error")
  assert.equal(labelTone(100), "error")
  // Fractional input rounds first, matching the displayed percent.
  assert.equal(labelTone(70.4), "base")
  assert.equal(labelTone(70.5), "warning")
  assert.equal(labelTone(89.4), "warning")
  assert.equal(labelTone(90.4), "error")
})

test("rows carry the rounded numeric percent for tone colouring", () => {
  const rows = formatUsage(
    { ...go, monthly: { ...go.monthly, percent: 90.4 } },
    NOW,
  )
  assert.equal(rows[2]?.percent, 90)
  assert.equal(labelTone(rows[2]!.percent), "error")
})
