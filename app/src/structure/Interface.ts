import { SlashCommandBuilder, Events, Client } from "discord.js"

export interface CommandInterface<Args extends any[] = any[]> {
    data: SlashCommandBuilder;
    execute(...args: Args): void | Promise<void>;
};

export interface EventInterface<Args extends any[] = any[]> {
    name: Events
    once: boolean;
    execute(...args: Args): void | Promise<void>; 
}
