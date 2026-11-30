docker compose build --no-cache bot
docker compose up -d --force-recreate bot
docker logs -f discord-bot