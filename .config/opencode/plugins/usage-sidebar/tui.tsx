import { Plugin } from "@opencode/plugin/tui"
import { Index, Show, createMemo, createRoot, createSignal } from "solid-js"
import { formatUsage, labelTone } from "./lib"
import type { GoUsage } from "./lib"

// Bar thickness is the glyph, not `height` (rows, minimum 1): swap these
// chars to change it, e.g. "\u2501" heavier, "\u2581" bottom strip.
// The repeated string is clipped by the fill/track boxes' widths.
const BAR_CELLS = 200
const FILL_CHAR = "\u2500"
const TRACK_CHAR = "\u2500"
const POLL_MS = 5 * 60_000
const RESET_BUFFER_MS = 1_000

function isAccessError(error: unknown): boolean {
  if (typeof error !== "object" || error === null || !("_tag" in error)) return false
  return error._tag === "UnauthorizedError" || error._tag === "LocationNotFoundError"
}

export default Plugin.define({
  id: "usage-sidebar.tui",
  setup(context) {
    const [goUsage, setGoUsage] = createSignal<GoUsage | undefined>(undefined)
    const [now, setNow] = createSignal(Date.now())
    const [rows, disposeRows] = createRoot((dispose) => {
      const rows = createMemo(() => formatUsage(goUsage(), now()))
      return [rows, dispose] as const
    })
    // Fold state like the built-in Todo/MCP sections: persisted, header click toggles.
    const [view, updateView] = context.storage.store("view", { initial: { open: true } })
    let seq = 0
    let disposed = false
    let tick: ReturnType<typeof setTimeout> | undefined
    let poll: ReturnType<typeof setTimeout> | undefined

    // The usage endpoint is experimental; keep its only call site here so a
    // future breakage is a contained fix. A failed fetch keeps the last good
    // values; a successful response without Go usage or lost access clears the widget.
    async function refresh() {
      const gen = ++seq
      let go: GoUsage | undefined
      let ok = false
      let clear = false
      try {
        const location = context.location ?? context.data.location.default()
        const result = await context.client.experimental.usage.limits({
          location: { directory: location.directory },
        })
        go = result.data?.go
        ok = true
      } catch (error) {
        clear = isAccessError(error)
      }
      if (disposed || gen !== seq) return
      if (ok || clear) {
        setNow(Date.now())
        setGoUsage(go)
      }
      schedulePoll(go)
    }

    // Re-derive reset times locally so they tick down between fetches.
    function scheduleTick() {
      const delay = 60_000 - (Date.now() % 60_000)
      tick = setTimeout(() => {
        setNow(Date.now())
        scheduleTick()
      }, delay)
    }

    // Poll at most every 5 minutes, or right after the next window resets.
    function schedulePoll(go?: GoUsage) {
      if (poll !== undefined) clearTimeout(poll)
      let delay = POLL_MS
      if (go) {
        const nextReset = Math.min(
          ...[go.rolling, go.weekly, go.monthly]
            .map((meter) => meter?.resetsAt)
            .filter((resetsAt): resetsAt is number => Number.isFinite(resetsAt)),
        )
        const untilReset = nextReset - Date.now()
        if (Number.isFinite(untilReset) && untilReset > 0) {
          delay = Math.min(delay, untilReset + RESET_BUFFER_MS)
        }
      }
      poll = setTimeout(() => void refresh(), delay)
    }

    void refresh()
    scheduleTick()
    schedulePoll()

    const disposeSlot = context.ui.slot({
      append: "sidebar.content",
      render: () => {
        const bright = context.theme.text.base
        const muted = context.theme.text.muted
        const track = context.theme.background.raised.high
        const toneBg = {
          base: bright,
          warning: context.theme.text.feedback.warning.base,
          error: context.theme.text.feedback.error.base,
        }
        return (
          <Show when={rows().length}>
            <box flexDirection="column" gap={1}>
              <box
                flexDirection="row"
                gap={1}
                onMouseDown={() => {
                  void updateView((draft) => {
                    draft.open = !draft.open
                  }).catch((error) => console.error("Failed to persist usage sidebar state", error))
                }}
              >
                <text fg={bright}>{view.open ? "\u25bc" : "\u25b6"}</text>
                <text fg={bright}>
                  <b>OpenCode Go</b>
                  <Show when={!view.open}>
                    <span style={{ fg: muted }}> ({Math.max(...rows().map((row) => row.percent))}% used)</span>
                  </Show>
                </text>
              </box>
              <Show when={view.open}>
              <Index each={rows()}>
                {(row) => {
                  const fill = () => Math.min(100, Math.max(0, row().percent))
                  return (
                    <box flexDirection="row" gap={2}>
                      <text fg={bright} width={8} minWidth={8} flexShrink={0}>
                        {row().label}
                      </text>
                      <box flexGrow={1} flexBasis={0} height={1} overflow="hidden">
                        <box flexDirection="row" width="100%" height={1}>
                          <box width={`${fill()}%`} height={1} overflow="hidden">
                            <text fg={toneBg[labelTone(row().percent)]} wrapMode="none" width={BAR_CELLS}>
                              {FILL_CHAR.repeat(BAR_CELLS)}
                            </text>
                          </box>
                          <box flexGrow={1} flexBasis={0} height={1} overflow="hidden">
                            <text fg={track} wrapMode="none" width={BAR_CELLS}>
                              {TRACK_CHAR.repeat(BAR_CELLS)}
                            </text>
                          </box>
                        </box>
                      </box>
                      <text fg={muted} width={7} minWidth={7} flexShrink={0} textAlign="right">
                        {row().timeText}
                      </text>
                    </box>
                  )
                }}
              </Index>
              </Show>
            </box>
          </Show>
        )
      },
    })

    context.keymap.layer(() => ({
      mode: "global",
      commands: [
        {
          id: "usage-sidebar.refresh",
          title: "Refresh OpenCode Go usage",
          description: "Re-fetch OpenCode Go usage limits for the sidebar",
          group: "Usage Sidebar",
          palette: true,
          slash: { name: "usage-refresh" },
          run: async () => {
            await refresh()
          },
        },
      ],
    }))

    return () => {
      disposed = true
      if (tick !== undefined) clearTimeout(tick)
      if (poll !== undefined) clearTimeout(poll)
      disposeSlot()
      disposeRows()
    }
  },
})
