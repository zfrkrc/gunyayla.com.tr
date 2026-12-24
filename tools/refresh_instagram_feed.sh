#!/usr/bin/env bash
set -euo pipefail
ROOT="/home/zfrkrc/repos/gunyayla.com.tr"
KEY="/home/zfrkrc/yeniproje/insightmap-ai/backend/uploads/server-ops/id_ed25519"
REMOTE="root@172.16.16.40:/opt/gunyayla/nextjs/public/instagram/"
python3 "$ROOT/tools/instagram_feed.py"
ssh -i "$KEY" -o StrictHostKeyChecking=no -o ConnectTimeout=10 root@172.16.16.40 \
  'mkdir -p /opt/gunyayla/nextjs/public/instagram && rm -f /opt/gunyayla/nextjs/public/instagram/*.jpg /opt/gunyayla/nextjs/public/instagram/feed.json'
scp -i "$KEY" -o StrictHostKeyChecking=no "$ROOT/nextjs/public/instagram/"* "$REMOTE"
ssh -i "$KEY" -o StrictHostKeyChecking=no -o ConnectTimeout=10 root@172.16.16.40 \
  'cd /opt/gunyayla && docker compose restart nextjs >/dev/null'
