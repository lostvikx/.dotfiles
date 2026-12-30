#!/usr/bin/env bash
set -euo pipefail

script_dir="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"

if ! command -v pacman >/dev/null 2>&1; then
  echo "error: pacman is not installed" >&2
  exit 1
fi

tmp_dir="$(mktemp -d "$script_dir/.update-lists.XXXXXX")"
trap 'rm -rf -- "$tmp_dir"' EXIT

pacman -Qqen | LC_ALL=C sort > "$tmp_dir/native.txt"
pacman -Qqem | LC_ALL=C sort > "$tmp_dir/aur.txt"
chmod 644 "$tmp_dir/native.txt" "$tmp_dir/aur.txt"

for file in native.txt aur.txt; do
  if ! cmp -s -- "$tmp_dir/$file" "$script_dir/$file"; then
    mv -- "$tmp_dir/$file" "$script_dir/$file"
  fi
done
