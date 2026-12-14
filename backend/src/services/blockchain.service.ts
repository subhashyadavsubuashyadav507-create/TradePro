
import { ethers } from 'ethers';
import * as dotenv from 'dotenv';

dotenv.config();

const contractJSON = require('../abis/TradeVerifier.json');
const contractABI = contractJSON.abi || contractJSON;

export class BlockchainService {
  private provider: ethers.JsonRpcProvider;
  private contract: ethers.Contract;

  constructor() {
    const rpcUrl = process.env.RPC_URL;
    const contractAddress = process.env.CONTRACT_ADDRESS;

    if (!rpcUrl) {
      throw new Error('RPC_URL is required');
    }

    if (!contractAddress || !ethers.isAddress(contractAddress)) {
      throw new Error('A valid CONTRACT_ADDRESS is required');
    }

    this.provider = new ethers.JsonRpcProvider(rpcUrl);

    this.contract = new ethers.Contract(
      contractAddress,
      contractABI,
      this.provider
    );

    console.log('India Trade Pro: Read-only blockchain service initialized');
  }

  // Demo mode: no real blockchain trade transactions.
  async verifyTrade(_tradeData: unknown): Promise<never> {
    throw new Error(
      'Real blockchain trade verification is disabled in demo mode'
    );
  }

  // Demo mode: never send ETH from the backend wallet.
  async fundWallet(
    _address: string,
    _amountEth: string = '5.0'
  ): Promise<never> {
    throw new Error(
      'ETH transfers are disabled in demo mode'
    );
  }

  async getTradeProof(tradeHash: string): Promise<any> {
    if (!ethers.isHexString(tradeHash, 32)) {
      throw new Error('Invalid trade hash');
    }

    const proof = await this.contract.getTradeProof(tradeHash);

    return {
      exists: Boolean(proof.exists),
      trader: proof.trader,
      timestamp: proof.timestamp.toString(),
      blockNumber: proof.blockNumber.toString(),
      previousHash: proof.previousHash
    };
  }

  async isTradeVerified(tradeHash: string): Promise<boolean> {
    try {
      if (!ethers.isHexString(tradeHash, 32)) {
        return false;
      }

      const proof = await this.contract.getTradeProof(tradeHash);
      return Boolean(proof.exists);
    } catch (error) {
      console.error('Blockchain verification lookup failed:', error);
      return false;
    }
  }

  async getStats(): Promise<any> {
    const stats = await this.contract.getStats();

    return {
      totalTrades: stats[0].toString(),
      totalUsers: stats[1].toString(),
      lastTradeHash: stats[2],
      lastTimestamp: stats[3].toString()
    };
  }
}
