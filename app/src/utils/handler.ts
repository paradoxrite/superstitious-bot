import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { ExtendedClient } from '../structure/ExtendedClient.js';
import { CommandInterface, EventInterface } from '../structure/Interface.js';

const __filename: string = fileURLToPath(import.meta.url);
const __dirname: string = path.dirname(__filename);

export async function loadCommands(client: ExtendedClient) {
    const foldersPath = path.join(__dirname, '../commands');
    const commandFolders = fs.readdirSync(foldersPath);

    for (const folder of commandFolders) {
        const commandsPath = path.join(foldersPath, folder);
        const commandFiles = fs.readdirSync(commandsPath).filter((file) => file.endsWith('.js'));
        for (const file of commandFiles) {
            const filePath = path.join(commandsPath, file);
            const imported = await import(pathToFileURL(filePath).href);
            const command: CommandInterface = imported.default ?? imported.command ?? imported;

            if (!command?.data?.name) {
                console.warn(`[Command Loader] Skipping ${file}: missing exported data.name`);
                continue;
            }

            client.commands.set(command.data.name, command);
        }
    }

    console.log(`[Command Loader] Loaded ${client.commands.size} commands from ${foldersPath}`);
}

export async function loadEvents(client: ExtendedClient) {
    const foldersPath = path.join(__dirname, '../events');
    const eventFolders = fs.readdirSync(foldersPath);
    for (const folder of eventFolders) {
        const eventsPath = path.join(foldersPath, folder);
        const eventFiles = fs.readdirSync(eventsPath).filter((file) => file.endsWith('.js'));
        for (const file of eventFiles) {
            const filePath = path.join(eventsPath, file);
            const imported = await import(pathToFileURL(filePath).href);
            const event: EventInterface = imported.default ?? imported.event ?? imported;

            if (!event?.name || typeof event.execute !== 'function') {
                console.warn(`[Event Loader] Skipping ${file}: missing name or execute`);
                continue;
            }

            client.events.set(event.name, event.once);

            if (event.once) {
                client.once(event.name.valueOf(), (...args: any[]) => event.execute(...args, client));
            } else {
                client.on(event.name.valueOf(), (...args: any[]) => event.execute(...args, client));
            }
        }
    }

    console.log(`[Event Loader] Loaded ${client.events.size} events from ${foldersPath}`);
}