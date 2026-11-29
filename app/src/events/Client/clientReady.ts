import { Client } from 'discord.js';

export default {
    name: 'clientReady',
    once: true,
    execute(client: Client) {
        console.log(`[Ready] Logged in as ${client.user?.tag}!`);
    },
};