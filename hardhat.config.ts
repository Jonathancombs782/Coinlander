import "@typechain/hardhat"
import "@nomiclabs/hardhat-ethers"
import "@nomiclabs/hardhat-waffle"
import {HardhatUserConfig} from "hardhat/types"
import "tsconfig-paths/register"
import "hardhat-contract-sizer"
import "@nomiclabs/hardhat-etherscan"
import "hardhat-gas-reporter"
import { envConfig } from "./utils/env.config" 
import emulate from "./scripts/emulate";
import {task} from "hardhat/internal/core/config/config-env";
import * as dotenv from "dotenv";

dotenv.config();

task("emulate", "Play through the game.")
  .addParam("seizes", "The number of seizes to emulate.")
  .setAction(async (args, hre) => {
    const {seizes} = args
    const {ethers} = hre
    await emulate(seizes, ethers)
  })

task("test-seekers", "Run Seekers contract tests")
  .addOptionalParam("grep", "Filter tests by pattern", "Seekers")
  .setAction(async (args, hre) => {
    await hre.run("test", { grep: args.grep })
  })

task("deploy-production", "Deploy contracts to production network")
  .addParam("target", "Target network: arbitrum or ethereum")
  .setAction(async (args, hre) => {
    const target = args.target.toLowerCase()
    if (target !== "arbitrum" && target !== "ethereum") {
      throw new Error("Invalid target. Use: arbitrum or ethereum")
    }
    console.log(`\n🚀 PRODUCTION DEPLOYMENT TO ${target.toUpperCase()}\n`)
    console.log("⚠️  SECURITY CHECK: Ensure all private keys are in .env")
    console.log("⚠️  SECURITY CHECK: Verify gas prices before deployment\n")
    
    const deployScript = require(`./scripts/deployProduction-${target}-mainnet`)
    await deployScript.default(hre.ethers, hre)
  })

task("verify-production", "Verify deployed contracts on Etherscan")
  .addParam("address", "Contract address to verify")
  .addParam("target", "Target network: arbitrum or ethereum")
  .setAction(async (args, hre) => {
    console.log(`\n✓ Verifying ${args.address} on ${args.target}\n`)
    // Verification will be handled by hardhat-etherscan plugin
  })

// Network configuration with testnet and production networks
const networks: {[key: string]: any} = {
  localhost: {
    allowUnlimitedContractSize: true
  },
  hardhat: {
    allowUnlimitedContractSize: true,
    chainId: 31337,
  },
  // ===== TESTNET NETWORKS =====
  "arbitrum-testnet": {
    allowUnlimitedContractSize: true,
    url: process.env.ARBITRUM_TESTNET_RPC || "https://goerli-rollup.arbitrum.io:8547",
    chainId: 421613,
    gasPrice: "auto",
    accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
  },
  "ethereum-goerli": {
    url: process.env.ETHEREUM_GOERLI_RPC || "https://goerli.infura.io/v3/",
    chainId: 5,
    gasPrice: "auto",
    accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
  },
  // Legacy testnet configs
  RinkArby: {
    allowUnlimitedContractSize: true,
    url: envConfig.RinkArbyKey,
    chainId: 421611,
    accounts: [envConfig.owner, envConfig.userA, envConfig.userB]
  },
  Rinkeby: {
    url: envConfig.RinkebyKey,
    chainId: 4,
    accounts: [envConfig.owner, envConfig.userA, envConfig.userB]
  },
  // ===== PRODUCTION NETWORKS =====
  "arbitrum-mainnet": {
    url: process.env.ARBITRUM_MAINNET_RPC || "https://arb1.arbitrum.io/rpc",
    chainId: 42161,
    gasPrice: "auto",
    accounts: process.env.PRODUCTION_PRIVATE_KEY ? [process.env.PRODUCTION_PRIVATE_KEY] : [],
  },
  "ethereum-mainnet": {
    url: process.env.ETHEREUM_MAINNET_RPC || "https://eth-mainnet.g.alchemy.com/v2/",
    chainId: 1,
    gasPrice: "auto",
    accounts: process.env.PRODUCTION_PRIVATE_KEY ? [process.env.PRODUCTION_PRIVATE_KEY] : [],
  },
}

const config: HardhatUserConfig = {
  solidity: {
    version: "0.8.10",
    settings: {
      optimizer: {
        enabled: true, 
        runs: 200  // Production optimization
      }
    }
  },
  networks,
  etherscan: {
    apiKey: {
      // Production networks
      arbitrumOne: process.env.ARBISCAN_API_KEY || "",
      mainnet: process.env.ETHERSCAN_API_KEY || "",
    }
  },
  gasReporter: {
    enabled: process.env.REPORT_GAS === "true",
    currency: "USD",
    coinmarketcap: process.env.COINMARKETCAP_API_KEY,
    excludeContracts: [],
  },
  mocha: {
    timeout: 5000000,
    reporter: 'spec',
    slow: 10000
  },
  paths: {
    sources: "./contracts",
    tests: "./test",
    artifacts: "./artifacts",
    cache: "./cache"
  }
}

export default config
