const { ethers } = require("hardhat");
const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  let pk = process.env.PRIVATE_KEY;
  console.log("Initial process.env.PRIVATE_KEY:", pk ? "Found" : "Not Found");
  
  const devEnvPath = path.join(__dirname, "../dev.env");
  console.log("Looking for dev.env at:", devEnvPath);
  
  if (!pk && fs.existsSync(devEnvPath)) {
    console.log("dev.env exists, reading...");
    try {
      const raw = fs.readFileSync(devEnvPath);
      let content = raw.toString("utf8");
      console.log("Read content length (utf8):", content.length);
      
      if (!/PRIVATE_KEY\s*=/.test(content)) {
        console.log("Trying utf16le...");
        content = raw.toString("utf16le");
      }
      
      const lines = content.split(/\r?\n/).filter(Boolean);
      for (const l of lines) {
        const idx = l.indexOf("=");
        if (idx > 0) {
          const k = l.slice(0, idx).trim();
          const v = l.slice(idx + 1).trim();
          if (k === "PRIVATE_KEY") pk = v;
        }
      }
    } catch (e) {
      console.error("Error reading dev.env:", e);
    }
  }
  
  if (!pk) {
    console.error("Final check: PRIVATE_KEY is missing");
    throw new Error("PRIVATE_KEY not found");
  } else {
    console.log("PRIVATE_KEY found (length):", pk.length);
  }
  
  const wallet = new hre.ethers.Wallet(pk, hre.ethers.provider);
  const Marketplace = await hre.ethers.getContractFactory("NFTMarketplace", wallet);
  const marketplace = await Marketplace.deploy();

  await marketplace.deployed();

  const data = {
    address: marketplace.address,
    abi: JSON.parse(marketplace.interface.format('json'))
  }

  //This writes the ABI and address to the mktplace.json
  fs.writeFileSync('./src/Marketplace.json', JSON.stringify(data))
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
