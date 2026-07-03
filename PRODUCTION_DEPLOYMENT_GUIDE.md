# Production Deployment Guide

## Overview

This guide walks through deploying Coinlander smart contracts to production networks (Arbitrum Mainnet and Ethereum Mainnet).

## Pre-Deployment Checklist

- [ ] All tests pass locally: `npm test`
- [ ] Code reviewed and approved
- [ ] All features tested on testnet
- [ ] Production private key secured and backed up
- [ ] RPC endpoints configured
- [ ] Explorer API keys configured
- [ ] Sufficient funds in deployment account (0.5+ ETH for Arbitrum, 1+ ETH for Ethereum)

## Step 1: Prepare Environment

### 1.1 Create Production Environment File

```bash
cp .env.production.template .env.production
```

### 1.2 Configure Production Credentials

Edit `.env.production` with your production values:

```env
# Your production private key (has sufficient funds)
PRODUCTION_PRIVATE_KEY=0x...

# Arbitrum RPC endpoint
ARBITRUM_MAINNET_RPC=https://arb1.arbitrum.io/rpc

# Ethereum RPC endpoint (Alchemy, Infura, etc.)
ETHEREUM_MAINNET_RPC=https://eth-mainnet.g.alchemy.com/v2/YOUR_KEY

# Explorer API keys (for auto-verification)
ARBISCAN_API_KEY=your_key
ETHERSCAN_API_KEY=your_key
```

### 1.3 Load Production Environment

```bash
# For Arbitrum deployment
source .env.production

# For Ethereum deployment  
source .env.production
```

## Step 2: Run Safety Checks

### 2.1 Arbitrum Mainnet Safety Check

```bash
npm run safety-check:arbitrum
```

This verifies:
- ✓ Private key is configured
- ✓ RPC endpoint is accessible
- ✓ All contracts exist
- ✓ Deployment script is ready
- ✓ Explorer API key is set

### 2.2 Ethereum Mainnet Safety Check

```bash
npm run safety-check:ethereum
```

Expected output:
```
================================================================================
PRODUCTION SAFETY CHECKS - ETHEREUM-MAINNET
================================================================================

Safety Check Results:
────────────────────────────────────────────────────────────────────────────
✅ Production Private Key: ✓ PRODUCTION_PRIVATE_KEY is set
✅ RPC Endpoint: ✓ ETHEREUM_MAINNET_RPC is configured
✅ Contract Verification: ✓ ETHERSCAN_API_KEY is set
✅ Hardhat Configuration: ✓ hardhat.config.ts exists
✅ Smart Contracts: ✓ All required contracts found
✅ Deployment Script: ✓ Deployment script found

────────────────────────────────────────────────────────────────────────────
✅ All critical checks passed. Ready for deployment.
================================================================================
```

## Step 3: Deploy to Testnet First (Recommended)

### 3.1 Deploy to Arbitrum Goerli Testnet

```bash
npx hardhat run scripts/deploy.ts --network RinkArby
```

### 3.2 Deploy to Ethereum Goerli Testnet

```bash
npx hardhat run scripts/deploy.ts --network Rinkeby
```

## Step 4: Production Deployment

### 4.1 Arbitrum Mainnet Deployment

```bash
npm run deploy:arbitrum
```

This will:
1. Connect to Arbitrum Mainnet
2. Deploy Vault contract
3. Deploy Cloak contract  
4. Deploy Seekers contract
5. Deploy SeasonOne contract
6. Set up role permissions
7. Provide contract addresses for verification

**Expected Timeline**: 10-20 minutes (including confirmations)

**Output**: Contract addresses and transaction hashes

### 4.2 Ethereum Mainnet Deployment

```bash
npm run deploy:ethereum
```

⚠️ **WARNING**: Gas fees on Ethereum mainnet are significantly higher

**Expected Timeline**: 20-40 minutes (including confirmations)

**Gas Estimate**: ~20-30 ETH equivalent in gas (check before deploying)

## Step 5: Verify Contracts on Explorers

### 5.1 Verify on Arbiscan (Arbitrum)

```bash
npx hardhat verify --network arbitrum-mainnet SEEKERS_ADDRESS "0xCLOAK_ADDRESS"
npx hardhat verify --network arbitrum-mainnet VAULT_ADDRESS
npx hardhat verify --network arbitrum-mainnet SEASONONE_ADDRESS "0xSEEKERS_ADDRESS" "0xVAULT_ADDRESS" "0x0000000000000000000000000000000000000000"
```

Or manually:
1. Go to https://arbiscan.io
2. Search for contract address
3. Click "Contract" tab
4. Click "Verify and Publish"
5. Paste contract code and ABI

### 5.2 Verify on Etherscan (Ethereum)

```bash
npx hardhat verify --network ethereum-mainnet SEEKERS_ADDRESS "0xCLOAK_ADDRESS"
npx hardhat verify --network ethereum-mainnet VAULT_ADDRESS
npx hardhat verify --network ethereum-mainnet SEASONONE_ADDRESS "0xSEEKERS_ADDRESS" "0xVAULT_ADDRESS" "0x0000000000000000000000000000000000000000"
```

Or manually:
1. Go to https://etherscan.io
2. Search for contract address
3. Click "Contract" tab  
4. Click "Verify and Publish"
5. Paste contract code and ABI

## Step 6: Post-Deployment

### 6.1 Save Deployment Record

Create `deployments/DEPLOYMENT_RECORD.json`:

```json
{
  "network": "arbitrum-mainnet",
  "timestamp": "2026-07-03T12:00:00Z",
  "deployer": "0x...",
  "contracts": {
    "Cloak": "0x...",
    "Vault": "0x...",
    "Seekers": "0x...",
    "SeasonOne": "0x..."
  },
  "transactionHashes": [
    "0x...",
    "0x...",
    "0x...",
    "0x..."
  ],
  "verified": {
    "Seekers": true,
    "Vault": true,
    "SeasonOne": true
  }
}
```

### 6.2 Update Application Configuration

Update your frontend/backend with new contract addresses:

```typescript
// config/contracts.ts
export const PRODUCTION_CONTRACTS = {
  arbitrum: {
    seekers: "0x...",
    vault: "0x...",
    seasonOne: "0x...",
  },
  ethereum: {
    seekers: "0x...",
    vault: "0x...",
    seasonOne: "0x...",
  }
}
```

### 6.3 Monitor Contract Activity

1. **Arbiscan**: https://arbiscan.io/address/0x...
2. **Etherscan**: https://etherscan.io/address/0x...
3. Set up alerts for contract events

## Troubleshooting

### Error: "Insufficient balance for deployment"

**Solution**: Send more ETH to deployer account
- Arbitrum: Need 0.5+ ETH
- Ethereum: Need 1+ ETH

### Error: "RPC endpoint not responding"

**Solution**: 
- Check RPC URL in .env.production
- Try alternative RPC provider
- Check internet connection

### Error: "Nonce too low"

**Solution**:
```bash
# Restart the blockchain node or use a fresh account
```

### Error: "Contract verification failed"

**Solution**:
- Verify Etherscan/Arbiscan API key
- Ensure contract code matches deployed bytecode
- Verify constructor arguments are correct

## Rollback Plan

If deployment fails or critical bugs found:

1. **Do NOT call any functions** on the contracts
2. **Redeploy to testnet** and validate
3. **Contact team** for emergency procedures
4. **Deploy new versions** if needed

## Security Best Practices

✅ **DO**:
- Use hardware wallet for production key
- Never commit private keys to git
- Verify all contracts on explorer
- Test on testnet first
- Document all deployments
- Set up monitoring and alerts
- Backup deployment records

❌ **DON'T**:
- Share private keys
- Commit .env.production to git
- Deploy without testing
- Reuse testnet keys for production
- Deploy during high gas times without planning
- Leave unverified contracts in production

## Support

For deployment issues:
1. Check this guide
2. Review error messages carefully
3. Check Hardhat documentation: https://hardhat.org/docs
4. Check network status pages
5. Contact development team

## Deployment History

### Production Deployments

| Date | Network | Deployer | Status | Contracts |
|------|---------|----------|--------|-----------|
| TBD | Arbitrum | - | Pending | - |
| TBD | Ethereum | - | Pending | - |

---

**Last Updated**: 2026-07-03  
**Document Version**: 1.0  
**Maintained By**: Development Team
