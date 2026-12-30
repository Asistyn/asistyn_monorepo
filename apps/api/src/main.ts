import { createApp } from "./app.js";
import { readConfig } from "./platform/config/config.js";
const config = readConfig();
const app = await createApp(config);
await app.listen(config.API_PORT);
console.log(`API ready on port ${config.API_PORT}`);
