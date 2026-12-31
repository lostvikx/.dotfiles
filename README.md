# Dotfiles - Config Files

My personal [Arch Linux](https://archlinux.org/) configuration, managed with
[GNU Stow](https://www.gnu.org/software/stow/).

The setup is centered around [Qtile](https://qtile.org/) on X11, with
[Neovim](https://neovim.io/) and [OpenCode](https://opencode.ai/) configured
for daily development work.

## Preview

|                       Desktop                        |                     Lockscreen                     |
| :--------------------------------------------------: | :------------------------------------------------: |
| ![Desktop Environment Screenshot](./assets/rice.png) | ![Lockscreen Screenshot](./assets/lockscreen.png) |

## Layout

| Path         | Purpose                                                               |
| ------------ | --------------------------------------------------------------------- |
| `home/`      | Shell, Git, tmux, Vim, and X11 files, stowed to `~`                   |
| `.config/`   | Application configs, stowed to `~/.config`                            |
| `.pi/`       | Pi agent instructions, stowed to `~/.pi`                              |
| `etc/`       | Copies of system configs for `ly` and NetworkManager                  |
| `pacman/`    | Installed native and AUR package lists, plus a script to refresh them |
| `assets/`    | Screenshots used in this README                                       |
| `stow-files` | Links the tracked configs into place                                  |

## Setup

Requires Arch Linux and GNU Stow:

```bash
sudo pacman -S stow
git clone git@github.com:lostvikx/.dotfiles.git ~/.dotfiles
cd ~/.dotfiles
./stow-files
```

`stow-files` stows `home/`, `.config/`, and `.pi/` into their target
directories, copies the current `ly` and NetworkManager configs into `etc/`,
and reloads `~/.Xresources`. Run it from the repository root.

## Packages

The `pacman/` directory records the packages installed on this machine:

- `pacman/native.txt` — explicitly installed packages from the official repos
- `pacman/aur.txt` — explicitly installed packages from the AUR

Refresh both lists with:

```bash
./pacman/update-lists.sh
```

Useful tools configured here include Qtile, picom, polybar, rofi, dunst,
foot, kitty, Neovim, ranger, superfile, mpv, mpd/rmpc, zathura, bat, fastfetch,
and OpenCode.

## OpenCode

`.config/opencode/` contains custom agents, skills, and plugins, including:

- **prompt-snippets** — reusable prompt rules inserted with `#tag` or `/snippet`
- **usage-sidebar** — live usage sidebar with collapsible windows
- **radio** — `/radio` command to open Claude FM in the browser

See the plugin READMEs and `SKILL.md` files for details.

## License

[MIT](./LICENSE)
