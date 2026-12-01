set -e
for v in empty st aggrid primeng; do
  cp variants/$v.ts src/app/app.ts
  if [ $v = primeng ]; then cp variants/primeng.config.ts src/app/app.config.ts; else cp variants/plain.config.ts src/app/app.config.ts; fi
  echo "=== $v"; npx ng build 2>&1 | grep -E "Initial total|main|Error|error" | head -8
done
cp variants/primeng.ts src/app/app.ts; cp variants/primeng.config.ts src/app/app.config.ts
