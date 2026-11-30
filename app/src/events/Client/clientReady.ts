import { Client, Events } from 'discord.js';
import { EventInterface } from '../../structure/Interface';

export default {
    name: Events.ClientReady,
    once: true,
    execute(client: Client) {
        console.log(`[Ready] Logged in as ${client.user?.tag}!`);
    },
} as EventInterface<[Client]>;
