const fs = require("fs");
const path = require("path");
const hre = require("hardhat");

async function main() {
  const Registry = await hre.ethers.getContractFactory("MateOnChainRegistry");
  const registry = await Registry.deploy();
  await registry.waitForDeployment();

  const address = await registry.getAddress();
  console.log(`MateOnChainRegistry deployed to: ${address}`);

  const artifact = await hre.artifacts.readArtifact("MateOnChainRegistry");
  const contractsDir = path.join(__dirname, "..", "frontend", "src", "contracts");

  if (!fs.existsSync(contractsDir)) {
    fs.mkdirSync(contractsDir, { recursive: true });
  }

  fs.writeFileSync(
    path.join(contractsDir, "contract-address.json"),
    JSON.stringify({ MateOnChainRegistry: address }, null, 2)
  );

  fs.writeFileSync(
    path.join(contractsDir, "MateOnChainRegistry.json"),
    JSON.stringify({ abi: artifact.abi }, null, 2)
  );

  console.log("Frontend contract files written to frontend/src/contracts");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
