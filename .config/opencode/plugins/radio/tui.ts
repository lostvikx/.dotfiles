import { Plugin } from "@opencode/plugin/tui"
import { execFile } from "node:child_process"

const RADIO_URL = "https://clau.de/radio"

function openBrowser(url: string): Promise<boolean> {
  if (process.platform === "linux" && !process.env.DISPLAY && !process.env.WAYLAND_DISPLAY) {
    return Promise.resolve(false)
  }

  const [command, args] =
    process.platform === "darwin"
      ? ["open", [url]]
      : process.platform === "win32"
        ? ["cmd", ["/c", "start", "", url]]
        : ["xdg-open", [url]]

  return new Promise((resolve) => {
    execFile(command, args, (error) => resolve(!error))
  })
}

export default Plugin.define({
  id: "radio.tui",
  setup(context) {
    context.keymap.layer(() => ({
      mode: "global",
      commands: [
        {
          id: "radio.open",
          title: "Open Claude FM",
          description: "Open Claude FM lo-fi radio in your browser",
          group: "Radio",
          slash: { name: "radio" },
          run: async () => {
            if (await openBrowser(RADIO_URL)) return
            await context.ui.dialog.alert({
              title: "Claude FM",
              message: `Open this URL in your browser:\n\n${RADIO_URL}`,
            })
          },
        },
      ],
    }))
  },
})
