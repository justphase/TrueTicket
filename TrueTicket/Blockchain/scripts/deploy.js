const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {

  const TrueTicket = await hre.ethers.getContractFactory(
    "TrueTicket"
  );

  const contract = await TrueTicket.deploy();

  await contract.waitForDeployment();

  const address = await contract.getAddress();

  console.log("TrueTicket deployed at:", address);

  const events = [
    ["ECHONA 2027", "0.01", 60],
    ["Sunburn Arena", "0.02", 60],
    ["Jaipur Music Festival", "0.015", 60],
    ["Stand Up Comedy Night", "0.008", 60],
    ["Royal Cricket League", "0.025", 60],
    ["Startup Summit Jaipur", "0.005", 60]
  ];

  for (const [name, price, seats] of events) {

    const tx = await contract.createEvent(
      name,
      hre.ethers.parseEther(price),
      seats
    );

    await tx.wait();

    console.log("Created:", name);
  }

  const artifact = await hre.artifacts.readArtifact(
    "TrueTicket"
  );

  const frontendPath = path.join(
    __dirname,
    "../../frontend/src/blockchain"
  );

  fs.mkdirSync(frontendPath, { recursive: true });

  fs.writeFileSync(
    path.join(frontendPath, "contract.json"),
    JSON.stringify(
      {
        address,
        abi: artifact.abi
      },
      null,
      2
    )
  );

  console.log("Frontend contract configuration saved!");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});