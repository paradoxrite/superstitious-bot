import dotenv from 'dotenv';
dotenv.config();

import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

import { ExtendedClient } from './structure/ExtendedClient';
import setupClient from './client/SetupClient';

import { OAuthDatabase } from "./structure/OAuthDatabase";
import { startOAuthServer } from "./utils/OAuthServer";

const oauthDb = new OAuthDatabase(process.env.SQLITE_DB_PATH ?? "/bot/data/oauth.db");

const oauthServer = startOAuthServer({
  port: Number(process.env.OAUTH_PORT ?? 3000),
  clientId: process.env.DISCORD_CLIENT_ID!,
  clientSecret: process.env.DISCORD_CLIENT_SECRET!,
  redirectUri: process.env.DISCORD_REDIRECT_URI!,
  db: oauthDb,
});

process.on("SIGTERM", () => {
  oauthServer.close();
  oauthDb.close();
});

const token = process.env.DISCORD_TOKEN;
const clientId = process.env.DISCORD_CLIENT_ID;
const clientSecret = process.env.DISCORD_CLIENT_SECRET;

const client = new ExtendedClient(token, clientId, clientSecret);

// Initialize subsystems, commands, and events
setupClient(client);

// Log in to Discord securely
client.login(token);