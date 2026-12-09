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
        const toneFg = {
          base: bright,
          warning: context.theme.text.feedback.warning.base,
          error: context.theme.text.feedback.error.base,
        }
        return (
          <Show when={rows().length}>
            <box flexDirection="column">
              <text fg={bright}>
                <b>OpenCode Go</b>
              </text>
              <For each={rows()}>
                {(row) => (
                  <box flexDirection="row">
                    <text fg={toneFg[labelTone(row.percent)]} flexGrow={1} flexShrink={1} minWidth={0}>
                      {row.label}
                    </text>
                    <box flexDirection="row" gap={1}>
                      <text fg={muted} width={4} minWidth={4} flexShrink={0} textAlign="right">
                        {row.percentText}
                      </text>
                      <text fg={muted} flexShrink={0}>·</text>
                      <text fg={muted} width={7} minWidth={7} flexShrink={0} textAlign="right">
                        {row.timeText}
                      </text>
                    </box>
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
