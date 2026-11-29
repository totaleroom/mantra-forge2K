#!/bin/sh
set -e

mkdir -p /app/data

if [ -x "./node_modules/.bin/prisma" ]; then
  ./node_modules/.bin/prisma db push --skip-generate
else
  npx prisma db push --skip-generate
fi

exec node dist-server/server/index.js
