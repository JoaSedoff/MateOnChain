import { ethers } from "ethers";
import contractAddress from "../contracts/contract-address.json";

export const registryAddress = contractAddress.MateOnChainRegistry;

export const registryAbi = [
  "function authorizeActor(address actor)",
  "function revokeActor(address actor)",
  "function isAuthorized(address actor) view returns (bool)",
  "function createBatch(string batchId, string productName, string origin, string producerName)",
  "function addTraceabilityEvent(string batchId, string eventType, string actorName, string location, string documentHash)",
  "function getBatch(string batchId) view returns ((string batchId,string productName,string origin,string producerName,uint256 createdAt,bool exists))",
  "function getBatchEvents(string batchId) view returns ((string eventType,string actorName,string location,string documentHash,uint256 timestamp,address sender)[])"
];

export function getReadContract() {
  if (!registryAddress) {
    throw new Error("Contract address not found. Run npm run deploy:local first.");
  }

  const provider = new ethers.JsonRpcProvider("http://127.0.0.1:8545");
  return new ethers.Contract(registryAddress, registryAbi, provider);
}

export async function getWriteContract() {
  if (!registryAddress) {
    throw new Error("Contract address not found. Run npm run deploy:local first.");
  }

  if (!window.ethereum) {
    throw new Error("MetaMask is required to create batches and add events.");
  }

  const provider = new ethers.BrowserProvider(window.ethereum);
  await provider.send("eth_requestAccounts", []);
  const signer = await provider.getSigner();
  return new ethers.Contract(registryAddress, registryAbi, signer);
}

export function formatBatch(rawBatch) {
  return {
    batchId: rawBatch.batchId,
    productName: rawBatch.productName,
    origin: rawBatch.origin,
    producerName: rawBatch.producerName,
    createdAt: Number(rawBatch.createdAt),
    exists: rawBatch.exists
  };
}

export function formatEvent(rawEvent) {
  return {
    eventType: rawEvent.eventType,
    actorName: rawEvent.actorName,
    location: rawEvent.location,
    documentHash: rawEvent.documentHash,
    timestamp: Number(rawEvent.timestamp),
    sender: rawEvent.sender
  };
}

export function formatTimestamp(timestamp) {
  if (!timestamp) return "Pending timestamp";
  return new Date(timestamp * 1000).toLocaleString();
}

export function shortAddress(address) {
  if (!address) return "";
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}
