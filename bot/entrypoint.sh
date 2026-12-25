#!/bin/sh
cd /app
chown -R 1001:65533 /data 2>/dev/null
exec node index.js 2>&1
