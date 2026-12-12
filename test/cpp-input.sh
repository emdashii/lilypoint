#!/usr/bin/env bash

set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
CPP_DIR="$SCRIPT_DIR/../Music Project"
WORK="$(mktemp -d)"
trap 'rm -r "$WORK"' EXIT

make -C "$CPP_DIR" > /dev/null 2>&1 || { echo "C++ build failed"; exit 1; }

FAIL=0
check() {
    if [ "$2" = "$3" ]; then
        echo "  PASS: $1"
    else
        echo "  FAIL: $1 (expected '$2', got '$3')"
        FAIL=$((FAIL + 1))
    fi
}

answer() {
    printf '%s\n' "$@" | timeout 5 "$CPP_DIR/counterpoint" 2>&1 | head -c 20000
}

rejections() {
    grep -o "Invalid input! Please try again." <<< "$1" | wc -l | tr -d ' '
}

echo "=== Prompts ask again until the answer is usable ==="
declare -A BAD=(
    [phrases]="0 -3 x 1x"
    [key]="H c Cb"
    [species]="-1 3 x"
    [measures]="0 -2 2.9"
    [beats]="0 1 5 12 3/4"
)
for field in phrases key species measures beats; do
    out="$WORK/$field.txt"
    answers=()
    for name in phrases key species measures beats; do
        if [ "$name" = "$field" ]; then
            read -ra bad <<< "${BAD[$name]}"
            answers+=("${bad[@]}")
        fi
        case "$name" in
            phrases) answers+=(1) ;;
            key) answers+=(G) ;;
            species) answers+=(1) ;;
            measures) answers+=(2) ;;
            beats) answers+=(3) ;;
        esac
    done
    text="$(answer "${answers[@]}" "$out" Me Title)"
    check "$field rejects ${BAD[$field]}" "${#bad[@]}" "$(rejections "$text")"
    check "$field then accepts a good answer" "2" "$(grep -c 'key g .major .time 3/4' "$out" 2>/dev/null)"
done

echo "=== Every key the prompt lists works ==="
for key in C Db D Eb E F F# G Ab A Bb B; do
    out="$WORK/key-$key.txt"
    answer 1 "$key" 1 2 4 "$out" Me Title > /dev/null
    check "$key" "2" "$(grep -c '^"[a-z]*Phrase1" = ' "$out" 2>/dev/null)"
done

echo "=== Every meter the prompt offers is one LilyPond can read ==="
for pair in 2:2/4 3:3/4 4:4/4 6:6/8 9:9/4; do
    out="$WORK/meter-${pair%%:*}.txt"
    answer 1 C 1 2 "${pair%%:*}" "$out" Me Title > /dev/null
    check "${pair%%:*} notes per measure" "${pair##*:}" "$(grep -m1 -o 'time [0-9/]*' "$out" 2>/dev/null | cut -d' ' -f2)"
done

echo "=== Input that ends early stops the program ==="
for answers in "" "1" "1 H" "1 C" "1 C 1 2"; do
    printf '%s' "${answers// /$'\n'}" | timeout 5 "$CPP_DIR/counterpoint" > /dev/null 2>&1
    check "after '$answers'" "0" "$?"
done

echo "=== Phrase checks its time signature ==="
g++ -std=c++17 -I "$CPP_DIR" -o "$WORK/meter" "$SCRIPT_DIR/cpp-time-signature.cpp" "$CPP_DIR/Phrase.cpp" "$CPP_DIR/Note.cpp" || exit 1
for meter in 2/4 4/4 6/8 9/8 12/16 5/1; do check "accepts $meter" "set set" "$("$WORK/meter" "$meter")"; done
for meter in "" 4 " 4/4" "4 /4" +4/4 4/ /4 0/4 -3/4 4/0 9/12 4/-4 4/4x 4-4; do check "rejects '$meter'" "throw throw" "$("$WORK/meter" "$meter")"; done

echo ""
if [ "$FAIL" -eq 0 ]; then
    echo "All tests passed!"
else
    echo "$FAIL failed."
    exit 1
fi
