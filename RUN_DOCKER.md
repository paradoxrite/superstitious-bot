To run the bot in Docker, type:

```
docker compose build --no-cache bot
docker compose up -d --force-recreate bot
docker logs -f discord-bot
```

or run:

```
.\deploy.bat
```

If failed, retry as administrator