#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"

tests=()
while (($#)); do
  case "$1" in
    -q|--quick) tests+=(static) ;;
    -v|--verbose) set -x ;;
    -c|--category)
      case "${2:-}" in
        validation|accessibility|performance|security|cross-browser|visual|unit|browser)
          tests+=("$2") ;;
        *) echo "Unknown or missing category" >&2; exit 2 ;;
      esac
      shift ;;
    -h|--help)
      echo "Usage: $0 [--quick] [--verbose] [--category validation|accessibility|performance|security|cross-browser|visual|unit|browser]"
      exit 0 ;;
    *) echo "Unknown option: $1" >&2; exit 2 ;;
  esac
  shift
done

if [[ ! -d node_modules ]]; then
  npm ci --ignore-scripts
fi
if ((${#tests[@]} == 0)); then
  exec npm test
fi
for category in "${tests[@]}"; do
  npm run "test:$category"
done
