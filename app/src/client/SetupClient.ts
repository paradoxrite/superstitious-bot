import { ExtendedClient } from '../structure/ExtendedClient';
import { loadCommands, loadEvents } from '../utils/handler';

export default (client: ExtendedClient) => {
    // Announce client start sequence
    console.log('[ClientManager] Initializing client subsystems...');

    // Loading commands
    loadCommands(client);

    // Loading events
    loadEvents(client);
};