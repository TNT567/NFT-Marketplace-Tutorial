const { ethers } = require("hardhat");
const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  let pk = process.env.PRIVATE_KEY;
  const devEnvPath = path.join(__dirname, "../dev.env");
  if (!pk && fs.existsSync(devEnvPath)) {
    try {
      const raw = fs.readFileSync(devEnvPath);
      let content = raw.toString("utf8");
      if (!/PRIVATE_KEY\s*=/.test(content)) {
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
    } catch (e) {}
  }
  if (!pk) throw new Error("PRIVATE_KEY not found");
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
