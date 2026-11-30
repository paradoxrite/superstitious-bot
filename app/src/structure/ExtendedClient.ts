import { Client, GatewayIntentBits, Collection } from 'discord.js';
import Credentials from './Credentials';

export class ExtendedClient extends Client {
    public commands: Collection<string, any>;
    public components: Collection<string, any>;
    public events: Collection<string, any>;
    public credentials: Credentials;

    constructor(token?: string, clientId?: string, clientSecret?: string) {
        super({
            intents: [
                GatewayIntentBits.AutoModerationConfiguration,
                GatewayIntentBits.AutoModerationExecution,
                GatewayIntentBits.DirectMessagePolls,
                GatewayIntentBits.DirectMessages,
                GatewayIntentBits.DirectMessageReactions,
                GatewayIntentBits.DirectMessageTyping,
                GatewayIntentBits.GuildExpressions,
                GatewayIntentBits.GuildIntegrations,
                GatewayIntentBits.GuildInvites,
                GatewayIntentBits.GuildMembers,
                GatewayIntentBits.GuildMessagePolls,
                GatewayIntentBits.GuildMessageReactions,
                GatewayIntentBits.GuildMessageTyping,
                GatewayIntentBits.GuildMessages,
                GatewayIntentBits.GuildScheduledEvents,
                GatewayIntentBits.GuildVoiceStates,
                GatewayIntentBits.GuildWebhooks,
                GatewayIntentBits.Guilds,
                GatewayIntentBits.MessageContent
            ]
        });
        
        // Setup Collection datasets
        this.commands = new Collection();
        this.components = new Collection();
        this.events = new Collection();

        // Assign Credentials
        ((): void => {
            if (!token) {console.error('[Fatal Error] DISCORD_TOKEN is missing from your environment variables or .env file!'); process.exit(1);};
            if (!clientId) {console.error('[Fatal Error] DISCORD_CLIENT_ID is missing from your environment variables or .env file!'); process.exit(1);};
            if (!clientSecret) {console.error('[Fatal Error] DISCORD_CLIENT_SECRET is missing from your environment variables or .env file!'); process.exit(1);};
        })()

        this.credentials = {
            clientId: clientId,
            clientSecret: clientSecret,
            token: token
        };
    }
}