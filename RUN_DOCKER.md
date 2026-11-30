To run the bot in Docker, type:

```
docker compose build --no-cache bot
docker compose up -d --force-recreate bot
docker logs -f discord-bot
```

or run:

```
.\DEPLOY.bat
```

If failed, retry as administrator or sudo.

When wiping and refreshing the docker container clean, use:

```
.\REINSTALL.bat
```

WARNING! This will wipe all the database data and any NodeJS modules and cache stored within the docker container.