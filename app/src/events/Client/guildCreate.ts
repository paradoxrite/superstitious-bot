import { Events, Guild } from 'discord.js';
import { EventInterface } from '../../structure/Interface';

export default {
    name: Events.GuildCreate,
    async execute(guild: Guild) {
        console.log(`[Guild Create] Joined new server: ${guild.name} (${guild.id})`);
    },
} as EventInterface<[Guild]>;