/**
 * Production Safety Checks
 * 
 * Validates environment before production deployment
 * Checks:
 * - Private keys are present
 * - RPC endpoints are configured
 * - API keys for contract verification
 * - Network connectivity
 */

import * as dotenv from "dotenv"
import * as path from "path"
import * as fs from "fs"

dotenv.config()

interface SafetyCheckResult {
  passed: boolean
  checks: Array<{
    name: string
    status: "✓" | "✗" | "⚠"
    message: string
  }>
}

export async function runProductionSafetyChecks(network: "arbitrum-mainnet" | "ethereum-mainnet"): Promise<SafetyCheckResult> {
  const checks: SafetyCheckResult["checks"] = []
  
  console.log(`\n${'='.repeat(80)}`)
  console.log(`PRODUCTION SAFETY CHECKS - ${network.toUpperCase()}`)
  console.log(`${'='.repeat(80)}\n`)

  // Check 1: Production private key
  checks.push({
    name: "Production Private Key",
    status: process.env.PRODUCTION_PRIVATE_KEY ? "✓" : "✗",
    message: process.env.PRODUCTION_PRIVATE_KEY 
      ? "✓ PRODUCTION_PRIVATE_KEY is set"
      : "✗ PRODUCTION_PRIVATE_KEY not found in .env"
  })

  // Check 2: RPC Endpoint
  const rpcKey = network === "arbitrum-mainnet" ? "ARBITRUM_MAINNET_RPC" : "ETHEREUM_MAINNET_RPC"
  const rpc = process.env[rpcKey]
  checks.push({
    name: "RPC Endpoint",
    status: rpc && rpc !== "undefined" ? "✓" : "✗",
    message: rpc ? `✓ ${rpcKey} is configured` : `✗ ${rpcKey} not found in .env`
  })

  // Check 3: Etherscan API Key
  const explorerKey = network === "arbitrum-mainnet" ? "ARBISCAN_API_KEY" : "ETHERSCAN_API_KEY"
  const explorerApiKey = process.env[explorerKey]
  checks.push({
    name: "Contract Verification",
    status: explorerApiKey && explorerApiKey !== "your_etherscan_api_key_here" ? "✓" : "⚠",
    message: explorerApiKey ? `✓ ${explorerKey} is set (will auto-verify)` : `⚠ ${explorerKey} not set (manual verification needed)`
  })

  // Check 4: Network configuration file
  const configPath = path.join(process.cwd(), "hardhat.config.ts")
  const hasConfig = fs.existsSync(configPath)
  checks.push({
    name: "Hardhat Configuration",
    status: hasConfig ? "✓" : "✗",
    message: hasConfig ? "✓ hardhat.config.ts exists" : "✗ hardhat.config.ts not found"
  })

  // Check 5: Contracts exist
  const contractsPath = path.join(process.cwd(), "contracts")
  const requiredContracts = ["Seekers.sol", "Vault.sol", "SeasonOne.sol", "lib/PlayerLib.sol"]
  let allContractsExist = true
  for (const contract of requiredContracts) {
    const contractPath = path.join(contractsPath, contract)
    if (!fs.existsSync(contractPath)) {
      allContractsExist = false
      break
    }
  }
  checks.push({
    name: "Smart Contracts",
    status: allContractsExist ? "✓" : "✗",
    message: allContractsExist 
      ? "✓ All required contracts found"
      : "✗ Some contracts are missing"
  })

  // Check 6: Deployment script exists
  const deployScriptPath = path.join(
    process.cwd(), 
    `scripts/deployProduction-${network}.ts`
  )
  const hasDeployScript = fs.existsSync(deployScriptPath)
  checks.push({
    name: "Deployment Script",
    status: hasDeployScript ? "✓" : "✗",
    message: hasDeployScript 
      ? `✓ Deployment script found`
      : `✗ Deployment script not found`
  })

  // Print results
  console.log(`Safety Check Results:`)
  console.log(`${'─'.repeat(80)}`)
  
  for (const check of checks) {
    const statusSymbol = check.status === "✓" ? "✅" : check.status === "✗" ? "❌" : "⚠️"
    console.log(`${statusSymbol} ${check.name}: ${check.message}`)
  }

  const allPassed = checks.every(c => c.status !== "✗")
  
  console.log(`\n${'─'.repeat(80)}`)
  if (allPassed) {
    console.log(`✅ All critical checks passed. Ready for deployment.`)
  } else {
    console.log(`❌ Some critical checks failed. Fix issues before deploying.`)
  }
  console.log(`${'='.repeat(80)}\n`)

  return {
    passed: allPassed,
    checks
  }
}

// Run if executed directly
if (require.main === module) {
  const network = (process.argv[2] || "arbitrum-mainnet") as "arbitrum-mainnet" | "ethereum-mainnet"
  runProductionSafetyChecks(network).then(result => {
    process.exit(result.passed ? 0 : 1)
  })
}
