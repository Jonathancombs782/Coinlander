/**
 * Production Deployment Script for Ethereum Mainnet
 * 
 * SECURITY NOTES:
 * - Requires PRODUCTION_PRIVATE_KEY in .env
 * - Ethereum mainnet gas fees are significantly higher
 * - Requires sufficient ETH for all gas fees
 * - Consider deploying to testnet first
 * - Verify contracts on Etherscan after deployment
 * 
 * Usage:
 *   npx hardhat deploy-production --network ethereum-mainnet
 */

import { ethers } from "hardhat"

interface DeploymentAddresses {
  cloak?: string
  vault?: string
  seekers?: string
  seasonOne?: string
  timestamp: number
  network: string
  txHashes: string[]
}

export default async function deployProduction(ethers_: typeof ethers, hre: any) {
  const [deployer] = await ethers_.getSigners()
  const network = hre.network.name
  
  console.log(`\n${'='.repeat(80)}`)
  console.log(`PRODUCTION DEPLOYMENT: ETHEREUM MAINNET`)
  console.log(`${'='.repeat(80)}\n`)
  
  // Verify network
  if (network !== "ethereum-mainnet") {
    throw new Error(`Wrong network! Connected to ${network}, expected ethereum-mainnet`)
  }

  // Get chain info
  const chainId = (await ethers_.provider.getNetwork()).chainId
  if (chainId !== 1) {
    throw new Error(`Wrong chain ID! Expected 1 (Ethereum Mainnet), got ${chainId}`)
  }

  console.log(`📋 Deployment Configuration:`)
  console.log(`   Deployer: ${deployer.address}`)
  console.log(`   Network: ${network}`)
  console.log(`   Chain ID: ${chainId}`)
  
  // Check balance
  const balance = await deployer.getBalance()
  console.log(`   Balance: ${ethers_.utils.formatEther(balance)} ETH`)
  
  if (balance.lt(ethers_.utils.parseEther("1.0"))) {
    throw new Error("Insufficient balance for deployment! Need at least 1 ETH for gas on mainnet")
  }

  // Get current gas prices
  const gasPrice = await ethers_.provider.getGasPrice()
  console.log(`   Current Gas Price: ${ethers_.utils.formatUnits(gasPrice, "gwei")} gwei`)

  console.log(`\n${'='.repeat(80)}`)
  console.log(`⚠️  ETHEREUM MAINNET DEPLOYMENT`)
  console.log(`${'='.repeat(80)}`)
  console.log(`This will deploy to MAINNET with REAL FUNDS.`)
  console.log(`Review all contract addresses and amounts before proceeding.`)
  console.log(`${'-'.repeat(80)}\n`)

  const addresses: DeploymentAddresses = {
    timestamp: Date.now(),
    network: "ethereum-mainnet",
    txHashes: []
  }

  try {
    // Deploy Vault first (no dependencies)
    console.log(`\n1️⃣  Deploying Vault contract...`)
    const VaultFactory = await ethers_.getContractFactory("Vault")
    const vaultTx = await VaultFactory.deploy()
    const vault = await vaultTx.deployed()
    addresses.vault = vault.address
    addresses.txHashes.push(vault.deployTransaction!.hash)
    console.log(`   ✓ Vault deployed to: ${vault.address}`)
    console.log(`   Transaction: ${vault.deployTransaction!.hash}`)
    console.log(`   Waiting for 3 confirmations...`)
    await vault.deployTransaction!.wait(3)
    console.log(`   ✓ Confirmed`)
    
    // Deploy Cloak
    console.log(`\n2️⃣  Deploying Cloak contract...`)
    const CloakFactory = await ethers_.getContractFactory("Cloak")
    const cloakTx = await CloakFactory.deploy()
    const cloak = await cloakTx.deployed()
    addresses.cloak = cloak.address
    addresses.txHashes.push(cloak.deployTransaction!.hash)
    console.log(`   ✓ Cloak deployed to: ${cloak.address}`)
    console.log(`   Transaction: ${cloak.deployTransaction!.hash}`)
    console.log(`   Waiting for 3 confirmations...`)
    await cloak.deployTransaction!.wait(3)
    console.log(`   ✓ Confirmed`)

    // Deploy Seekers
    console.log(`\n3️⃣  Deploying Seekers contract...`)
    const SeekersFactory = await ethers_.getContractFactory("Seekers")
    const seekersTx = await SeekersFactory.deploy(cloak.address)
    const seekers = await seekersTx.deployed()
    addresses.seekers = seekers.address
    addresses.txHashes.push(seekers.deployTransaction!.hash)
    console.log(`   ✓ Seekers deployed to: ${seekers.address}`)
    console.log(`   Transaction: ${seekers.deployTransaction!.hash}`)
    console.log(`   Waiting for 3 confirmations...`)
    await seekers.deployTransaction!.wait(3)
    console.log(`   ✓ Confirmed`)

    // Deploy SeasonOne
    console.log(`\n4️⃣  Deploying SeasonOne contract...`)
    const SeasonOneFactory = await ethers_.getContractFactory("SeasonOne")
    const seasonOneTx = await SeasonOneFactory.deploy(
      seekers.address,
      vault.address,
      ethers_.constants.AddressZero // KeepersVault address
    )
    const seasonOne = await seasonOneTx.deployed()
    addresses.seasonOne = seasonOne.address
    addresses.txHashes.push(seasonOne.deployTransaction!.hash)
    console.log(`   ✓ SeasonOne deployed to: ${seasonOne.address}`)
    console.log(`   Transaction: ${seasonOne.deployTransaction!.hash}`)
    console.log(`   Waiting for 3 confirmations...`)
    await seasonOne.deployTransaction!.wait(3)
    console.log(`   ✓ Confirmed`)

    // Setup roles and permissions
    console.log(`\n${'='.repeat(80)}`)
    console.log(`SETTING UP PERMISSIONS`)
    console.log(`${'='.repeat(80)}\n`)

    console.log(`⚙️  Granting GameContract role to SeasonOne...`)
    const GAME_CONTRACT_ROLE = ethers_.utils.id("GAME_CONTRACT_ROLE")
    const tx1 = await seekers.grantRole(GAME_CONTRACT_ROLE, seasonOne.address)
    await tx1.wait(3)
    console.log(`   ✓ Role granted (hash: ${tx1.hash})`)

    console.log(`\n⚙️  Setting SeasonOne as game contract on Vault...`)
    const tx2 = await vault.setGameContract(seasonOne.address)
    await tx2.wait(3)
    console.log(`   ✓ Game contract set (hash: ${tx2.hash})`)

    // Save deployment addresses
    console.log(`\n${'='.repeat(80)}`)
    console.log(`DEPLOYMENT COMPLETE`)
    console.log(`${'='.repeat(80)}\n`)
    
    console.log(`📝 Contract Addresses:`)
    console.log(`   Cloak:     ${addresses.cloak}`)
    console.log(`   Vault:     ${addresses.vault}`)
    console.log(`   Seekers:   ${addresses.seekers}`)
    console.log(`   SeasonOne: ${addresses.seasonOne}`)
    
    console.log(`\n📋 Next Steps:`)
    console.log(`   1. Verify contracts on Etherscan:`)
    console.log(`      https://etherscan.io/address/${addresses.seekers}`)
    console.log(`   2. Save these addresses in your deployment file`)
    console.log(`   3. Update your application with new contract addresses`)
    console.log(`   4. Monitor contract activity on Etherscan`)
    
    return addresses

  } catch (error) {
    console.error(`\n❌ Deployment failed:`, error)
    throw error
  }
}
