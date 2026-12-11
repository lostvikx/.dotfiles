#!/usr/bin/env bash

dbus-update-activation-environment --systemd \
    WAYLAND_DISPLAY XDG_CURRENT_DESKTOP=qtile XDG_SESSION_TYPE

# Set background wallpaper
image=$(find ~/Pictures -maxdepth 1 -type f -name 'bg.*' | head -n 1)

if [[ -n "$image" ]]; then
    read width height < <(identify -format '%w %h' "$image")

    if (( width > height )); then
        swaybg -i "$image" -m fill &
    else
        swaybg -i "$image" -m center -c '#11111b' &
    fi
fi

dunst -config ~/.config/dunst/dunstrc &
wlsunset -T 6500 -t 3500 -S 05:00 -s 21:00 -d 3600 &
batsignal -w 20 -c 10 -b

#swayidle -w \
#    timeout 300 'swaylock -f -i "$HOME/Pictures/lockscreen.jpg"' \
#    timeout 360 'wlr-randr --output eDP-1 --off' \
#    resume 'wlr-randr --output eDP-1 --on' &

#swayidle -w \
#    timeout 300 'swaylock -f -i "$HOME/Pictures/lockscreen.jpg"' \
#    timeout 360 'wlr-randr --output eDP-1 --off' \
#    resume 'wlr-randr --output eDP-1 --on' \
#    before-sleep 'swaylock -f -i "$HOME/Pictures/lockscreen.jpg"' \
#    after-resume 'wlr-randr --output eDP-1 --on' &
