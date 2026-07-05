const hre = require("hardhat");
const contractAddress = require("../frontend/src/contracts/contract-address.json");

const BATCH_ID = "MATE-2026-001";

async function main() {
  const [owner] = await hre.ethers.getSigners();
  const registry = await hre.ethers.getContractAt(
    "MateOnChainRegistry",
    contractAddress.MateOnChainRegistry
  );

  if (!(await registry.isAuthorized(owner.address))) {
    await (await registry.authorizeActor(owner.address)).wait();
  }

  try {
    await registry.getBatch(BATCH_ID);
    console.log(`Demo batch ${BATCH_ID} already exists. Skipping seed.`);
    return;
  } catch (_error) {
    // Batch is not registered yet.
  }

  await (
    await registry.createBatch(
      BATCH_ID,
      "Premium Organic Yerba Mate",
      "Misiones, Argentina",
      "Cooperativa Verde"
    )
  ).wait();

  const demoEvents = [
    ["HARVESTED", "Cooperativa Verde", "Oberá, Misiones", "hash_sample_harvest_001"],
    ["DRIED", "Secadero Norte", "Oberá, Misiones", "hash_sample_drying_001"],
    ["MILLED", "Molino Sur", "Misiones, Argentina", "hash_sample_milling_001"],
    ["CERTIFIED", "Organic Certifier Lab", "Posadas, Misiones", "hash_sample_certification_001"],
    ["PACKAGED", "MateOnChain Export Unit", "Misiones, Argentina", "hash_sample_packaging_001"],
  ];

  for (const event of demoEvents) {
    await (await registry.addTraceabilityEvent(BATCH_ID, ...event)).wait();
  }

  console.log(`Seeded demo batch ${BATCH_ID} with ${demoEvents.length} events.`);
  console.log(`Open http://localhost:5173/verify/${BATCH_ID}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
