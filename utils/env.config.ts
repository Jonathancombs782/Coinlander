// Env handling: 
import { config as dotenvConfig } from "dotenv";
import { resolve } from "path";
dotenvConfig({ path: resolve(__dirname, "../.env") });

const owner: string | undefined = process.env.OWNER_KEY;
if (!owner) {
  throw new Error("Please set your OWNER_KEY in a .env file");
}

const userA: string | undefined = process.env.USERA_KEY;
if (!userA) {
  throw new Error("Please set your USERA_KEY in a .env file");
}

const userB: string | undefined = process.env.USERB_KEY;
if (!userB) {
  throw new Error("Please set your USERB_KEY in a .env file");
}

// API keys are optional for local testing/compilation
// Use placeholder values if not provided
const RinkArbyKey: string | undefined = process.env.ALCHEMY_RINKARBY_API || "https://arb-rinkeby.g.alchemy.com/v2/placeholder";

const RinkebyKey: string | undefined = process.env.ALCHEMY_RINKEBY_API || "https://eth-rinkeby.g.alchemy.com/v2/placeholder";

const ArbiscanAPIKey: string | undefined = process.env.ARBISCAN_API_KEY || "placeholder_arbiscan_api_key";

const RinkebyArbiscanAPIKey: string | undefined = process.env.RINKEBY_ARBISCAN_API_KEY || "placeholder_rinkeby_arbiscan_api_key";

export var envConfig = {
    'owner': owner,
    'userA': userA, 
    'userB': userB, 
    'RinkArbyKey': RinkArbyKey,
    'RinkebyKey': RinkebyKey,
    'ArbiscanAPIKey': ArbiscanAPIKey,
    'RinkebyArbiscanAPIKey': RinkebyArbiscanAPIKey
}