import { Plugin } from "@opencode/plugin/tui"
import { For, Show, createSignal } from "solid-js"
import { formatUsage, labelTone } from "./lib"
import type { GoUsage, UsageRow } from "./lib"

export default Plugin.define({
  id: "usage-sidebar.tui",
  setup(context) {
    const [rows, setRows] = createSignal<UsageRow[]>([])
    let seq = 0
    let disposed = false

    // The usage endpoint is experimental; keep its only call site here so a
    // future breakage is a contained fix. Any failure leaves the widget hidden.
    async function refresh() {
      const gen = ++seq
      let go: GoUsage | undefined
      try {
        const location = context.location ?? context.data.location.default()
        const result = await context.client.experimental.usage.limits({
          location: { directory: location.directory },
        })
        go = result.data?.go
      } catch {
        go = undefined
      }
      if (disposed || gen !== seq) return
      setRows(formatUsage(go, Date.now()))
    }
    void refresh()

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
              <text fg={bright}>
                <b>OpenCode Go</b>
              </text>
              <For each={rows()}>
                {(row) => (
                  <box flexDirection="row" gap={2}>
                    <text fg={bright} width={8} minWidth={8} flexShrink={0}>
                      {row.label}
                    </text>
                    <box flexGrow={1} flexBasis={0} height={1} backgroundColor={track}>
                      <box
                        height={1}
                        width={`${Math.min(100, Math.max(0, row.percent))}%`}
                        backgroundColor={toneBg[labelTone(row.percent)]}
                      />
                    </box>
                    <text fg={muted} width={7} minWidth={7} flexShrink={0} textAlign="right">
                      {row.timeText}
                    </text>
                  </box>
                )}
              </For>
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
      disposeSlot()
    }
  },
})
