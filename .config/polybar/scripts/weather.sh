#!/usr/bin/env bash

# Config
CACHE_DIR="$HOME/.cache/weather"
GEO_CACHE="$CACHE_DIR/geo.json"
AUTO_GEO_CACHE="$CACHE_DIR/geo_auto.json"
GEO_TTL=1440  # minutes (24 hours)
CACHE_TTL=30  # minutes
DEFAULT_CITY="Kharghar"
UNIT="celsius"

mkdir -p "$CACHE_DIR"

# Dependencies
for cmd in curl jq; do
    if ! command -v "$cmd" &> /dev/null; then
        echo "Error: $cmd is not installed."
        exit 1
    fi
done

# Usage: ./weather.sh ['Navi Mumbai']
# With no argument, approximate the current location from the public IP.
location="${1:-}"

valid_coords() {
    [[ "$1" =~ ^-?[0-9]+(\.[0-9]+)?$ ]] && \
    [[ "$2" =~ ^-?[0-9]+(\.[0-9]+)?$ ]] && \
    [[ "$1" != "0" || "$2" != "0" ]]
}

cache_fresh() {
    [[ -f "$1" ]] && [[ $(find "$1" -mmin -"$GEO_TTL" 2> /dev/null) ]]
}

read_geo_cache() {
    lat=$(jq -r '.lat // empty' "$1" 2> /dev/null)
    lon=$(jq -r '.lon // empty' "$1" 2> /dev/null)
    location=$(jq -r '.name // empty' "$1" 2> /dev/null)
    valid_coords "$lat" "$lon"
}

geocode_location() {
    local location_encoded response

    location_encoded=$(jq -rn --arg v "$location" '$v|@uri')
    response=$(curl -sf --connect-timeout 5 --max-time 10 \
        "https://geocoding-api.open-meteo.com/v1/search?name=${location_encoded}&count=1")

    lat=$(echo "$response" | jq -r '.results[0].latitude // empty' 2> /dev/null)
    lon=$(echo "$response" | jq -r '.results[0].longitude // empty' 2> /dev/null)

    valid_coords "$lat" "$lon" || return 1

    jq -n --arg name "$location" --arg lat "$lat" --arg lon "$lon" \
        '{name: $name, lat: $lat, lon: $lon}' > "$GEO_CACHE"
}

resolve_explicit_location() {
    if cache_fresh "$GEO_CACHE" && \
       [[ "$(jq -r '.name // empty' "$GEO_CACHE" 2> /dev/null)" == "$location" ]] && \
       read_geo_cache "$GEO_CACHE"; then
        return 0
    fi

    geocode_location
}

detect_auto_location() {
    local response auto_lat auto_lon auto_name

    response=$(curl -sf --connect-timeout 5 --max-time 10 \
        "https://get.geojs.io/v1/ip/geo.json")
    auto_lat=$(echo "$response" | jq -r '.latitude // empty' 2> /dev/null)
    auto_lon=$(echo "$response" | jq -r '.longitude // empty' 2> /dev/null)
    auto_name=$(echo "$response" | jq -r '.city // empty' 2> /dev/null)

    if ! valid_coords "$auto_lat" "$auto_lon"; then
        response=$(curl -sf --connect-timeout 5 --max-time 10 \
            "https://ipwho.is/")
        if [[ "$(echo "$response" | jq -r '.success // false' 2> /dev/null)" == "true" ]]; then
            auto_lat=$(echo "$response" | jq -r '.latitude // empty' 2> /dev/null)
            auto_lon=$(echo "$response" | jq -r '.longitude // empty' 2> /dev/null)
            auto_name=$(echo "$response" | jq -r '.city // empty' 2> /dev/null)
        else
            auto_lat=""
            auto_lon=""
            auto_name=""
        fi
    fi

    valid_coords "$auto_lat" "$auto_lon" || return 1

    lat=$auto_lat
    lon=$auto_lon
    location=$auto_name
    jq -n --arg name "$location" --arg lat "$lat" --arg lon "$lon" \
        '{name: $name, lat: $lat, lon: $lon}' > "$AUTO_GEO_CACHE"
}

# Prefer fresh auto coords, then live detection, then the last known auto coords.
resolve_auto_location() {
    if cache_fresh "$AUTO_GEO_CACHE" && read_geo_cache "$AUTO_GEO_CACHE"; then
        return 0
    fi

    if detect_auto_location; then
        return 0
    fi

    if read_geo_cache "$AUTO_GEO_CACHE"; then
        return 0
    fi

    location="$DEFAULT_CITY"
    resolve_explicit_location
}

if [[ -n "$location" ]]; then
    resolve_explicit_location || {
        echo "%{F#707880}N/A%{F-}"
        exit 1
    }
else
    resolve_auto_location || {
        echo "%{F#707880}N/A%{F-}"
        exit 1
    }
fi

# Use coordinates as a cache key when the IP service has no city name.
if [[ -z "$location" ]]; then
    location="auto_${lat}_${lon}"
fi

location_encoded=$(jq -rn --arg v "$location" '$v|@uri')
WEATHER_CACHE="$CACHE_DIR/weather_${location_encoded}.json"

is_valid_weather() {
    jq -e '.current_weather | (.temperature != null) and (.weathercode != null) and (.is_day != null)' >/dev/null 2>&1
}

if [[ -f "$WEATHER_CACHE" ]] && \
   [[ $(find "$WEATHER_CACHE" -mmin -"$CACHE_TTL" 2> /dev/null) ]] && \
   is_valid_weather < "$WEATHER_CACHE"; then
    weather_data=$(cat "$WEATHER_CACHE")
else
    weather_data=$(curl -sf --connect-timeout 5 --max-time 10 \
        "https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&temperature_unit=${UNIT}")

    if ! is_valid_weather <<< "$weather_data"; then
        echo "%{F#707880}N/A%{F-}"
        exit 1
    fi

    echo "$weather_data" > "$WEATHER_CACHE"
fi

temp=$(echo "$weather_data" | jq -r ".current_weather.temperature")
weather_code=$(echo "$weather_data" | jq -r ".current_weather.weathercode")
is_day=$(echo "$weather_data" | jq -r ".current_weather.is_day")

# Round temperature value.
temp_int=$(printf "%.0f" "$temp")

get_icon() {
    case $1 in
        0)          ((is_day==1)) && echo "" || echo "" ;; # Clear
        1|2)        ((is_day==1)) && echo "" || echo "" ;; # Partly Cloudy
        3)          echo "" ;; # Overcast
        45|48)      echo "" ;; # Fog
        51|53|55|56|57)   echo "" ;; # Drizzle
        61|63|65)   echo "" ;; # Rain
        66|67)      echo "" ;; # Freezing Rain
        71|73|75|77|85|86)echo "" ;; # Snow
        80|81|82)   echo "" ;; # Showers
        95|96|97|99)   echo "" ;; # Thunder
        *)          echo "" ;; # Default
    esac
}

icon=$(get_icon "$weather_code")

if [[ -z "$temp" || "$temp" == "null" ]]; then
    echo "%{F#707880}N/A%{F-}"
else
    echo "%{T2}${icon}%{T-} ${temp_int}°C"
fi
