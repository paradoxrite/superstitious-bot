docker compose build --no-cache bot
docker compose up -d bot
docker exec -w /bot superstitious-bot node run deploy
docker logs -f discord-bot