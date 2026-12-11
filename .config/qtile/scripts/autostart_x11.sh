#!/usr/bin/env bash

dbus-update-activation-environment --systemd \
    DISPLAY XDG_CURRENT_DESKTOP=qtile XDG_SESSION_TYPE

# Set background wallpaper
image=$(find ~/Pictures -maxdepth 1 -type f -name 'bg.*' | head -n 1)

if [[ -n "$image" ]]; then
    read width height < <(identify -format '%w %h' "$image")

    if (( width > height )); then
        feh --bg-fill "$image" &
    else
        feh --bg-center "$image" --image-bg '#11111b' &
    fi
fi

dunst -config ~/.config/dunst/dunstrc &
picom --config ~/.config/picom/picom.conf -b
redshift -c ~/.config/redshift/redshift.conf &

for m in $(xrandr --query | grep " connected" | cut -d" " -f1);
    do MONITOR=$m polybar --reload main &
done

batsignal -w 20 -c 10 -b
