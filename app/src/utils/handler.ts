import fs from 'fs';
import path from 'path';
import { REST, Routes } from 'discord.js';
import { ExtendedClient } from '../structure/ExtendedClient';


export function loadCommands(client: ExtendedClient, token: string, clientId: string) {
    const rest = new REST({ version: '10' }).setToken(token);

    const foldersPath = path.join(__dirname, '../commands');
    const commandFolders = fs.readdirSync(foldersPath);
    const commands: Array<object> = [];
    
    for (const folder of commandFolders) {
        const commandsPath = path.join(foldersPath, folder);
        const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.ts') || file.endsWith('.js'));
        for (const filePath of commandFiles) {
            const command = require(filePath).default || require(filePath);
            if ('data' in command && 'execute' in command) {
                client.commands.set(command.data.name, command);
                let entry: object = {
                    name: command.data.name,
                    description: command.data.description
                }
                commands.push(entry);
            }
        }
        async () => {
            try {
                console.log(`[Commands Loader] Started pushing ${commandFiles.length} application (/) commands.`);
                await rest.put(
                    Routes.applicationCommands(clientId),
                    { body: commands },
                );
                console.log(`[Commands Loader] Successfully pushed ${commandFiles.length} application (/) commands.`);
            } catch (error) {
                console.error(error);
            }
        }
        console.log(`[Commands Loader] Successfully loaded ${commandFiles.length} commands from ${commandsPath}`);
    }
}

export function loadEvents(client: ExtendedClient) {
    const foldersPath = path.join(__dirname, '../events');
    const eventFolders = fs.readdirSync(foldersPath);
    for (const folder of eventFolders) {
        const eventsPath = path.join(foldersPath, folder);
        const eventFiles = fs.readdirSync(eventsPath).filter(file => file.endsWith('.ts') || file.endsWith('.js'));
        for (const file of eventFiles) {
            const filePath = path.join(eventsPath, file);
            const event = require(filePath).default || require(filePath);
            if (event.once) {
                client.once(event.name, (...args: any[]) => event.execute(...args, client));
            } else {
                client.on(event.name, (...args: any[]) => event.execute(...args, client));
            }

            console.log(`[Event Loader] Loaded ${eventFiles.length} events from ${eventsPath}`);
        }
    }
}
