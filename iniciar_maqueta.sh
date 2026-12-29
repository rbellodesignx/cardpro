#!/usr/bin/env bash
cd "$(dirname "$0")"
echo "Iniciando servidor Astro en http://localhost:4321 ..."
echo "Presiona Ctrl+C para detener el servidor."
if command -v xdg-open >/dev/null 2>&1; then
  (sleep 2 && xdg-open http://localhost:4321) &
elif command -v open >/dev/null 2>&1; then
  (sleep 2 && open http://localhost:4321) &
fi
npm run dev
