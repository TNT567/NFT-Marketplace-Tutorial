require("@nomiclabs/hardhat-waffle");
require("@nomiclabs/hardhat-ethers");
const fs = require('fs');
const path = require('path');
const devEnvPath = path.join(__dirname, 'dev.env');
if (fs.existsSync(devEnvPath)) {
  try {
    require('dotenv').config({ path: devEnvPath, override: true });
  } catch (e) {}
  try {
    const raw = fs.readFileSync(devEnvPath);
    const utf8 = raw.toString('utf8');
    const lines = utf8.split(/\r?\n/).filter(Boolean);
    if (lines.length === 0) {
      const utf16 = raw.toString('utf16le');
      const lines16 = utf16.split(/\r?\n/).filter(Boolean);
      for (const l of lines16) {
        const idx = l.indexOf('=');
        if (idx > 0) {
          const k = l.slice(0, idx).trim();
          const v = l.slice(idx + 1).trim();
          if (!process.env[k]) process.env[k] = v;
        }
      }
    } else {
      for (const l of lines) {
        const idx = l.indexOf('=');
        if (idx > 0) {
          const k = l.slice(0, idx).trim();
          const v = l.slice(idx + 1).trim();
          if (!process.env[k]) process.env[k] = v;
        }
      }
    }
  } catch (e) {}
} else {
  require('dotenv').config({ override: true });
}
// const infuraId = fs.readFileSync(".infuraid").toString().trim() || "";

task("accounts", "Prints the list of accounts", async (taskArgs, hre) => {
  const accounts = await hre.ethers.getSigners();

  for (const account of accounts) {
    console.log(account.address);
  }
});

module.exports = {
  defaultNetwork: "hardhat",
  networks: {
    hardhat: {
      chainId: 1337
    },
    mumbai: {
      url: `https://polygon-mumbai.g.alchemy.com/v2/nAhiCHKvZkhkp4A7PkkCIBON0-BXW26d`,
      //accounts: [process.env.privateKey]
    },
    matic: {
      url: "https://polygon-mainnet.g.alchemy.com/v2/nAhiCHKvZkhkp4A7PkkCIBON0-BXW26d",
      //accounts: [process.env.privateKey]
    },
    sepolia: {
      url: process.env.SEPOLIA_RPC_URL || "https://rpc.sepolia.org",
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : []
    },
    ...(process.env.REACT_APP_ALCHEMY_API_URL && process.env.REACT_APP_PRIVATE_KEY ? {
      goerli: {
        url: process.env.REACT_APP_ALCHEMY_API_URL,
        accounts: [process.env.REACT_APP_PRIVATE_KEY]
      }
    } : {}),
  },
  solidity: {
    version: "0.8.4",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200
      }
    }
  }
};
