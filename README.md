# Basic NFT Marketplace end to end

This code is for the Tutorial [Build your own NFT Marketplace from Scratch](https://docs.alchemy.com/alchemy/) built by [alchemy.com](https://alchemy.com)

To set up the repository and run the marketplace locally, run the below
```bash
git clone https://github.com/OMGWINNING/NFT-Marketplace-Tutorial
cd NFT-Marketplace-Tutorial
npm install
npm start
```

## Auction Feature

This marketplace now supports English-style auctions!

### Features
- **Create Auction**: Sellers can list NFTs for auction with a starting price and duration.
- **Bidding**: Users can place bids higher than the current highest bid (or starting price).
- **End Auction**: Once the duration expires, the seller or highest bidder can end the auction to transfer the NFT and funds.
- **Cancel Auction**: Sellers can cancel an auction if no bids have been placed.
- **Views**: Browse "Fixed Price" and "Auction" listings separately.

### Usage
1. **Mint & List**: Go to "List My NFT", upload image/metadata. Select "Auction" as Sale Type, enter Starting Price and Duration (in hours).
2. **Bid**: Go to "Marketplace" -> "Auctions". Click on an NFT. Click "Place Bid" and enter an amount.
3. **End/Cancel**: If you are the seller, you can cancel (if no bids) or end (after time expires) from the NFT detail page.

### Smart Contract
The `NFTMarketplace` contract has been extended with:
- `createAuction`: Starts an auction.
- `bid`: Places a bid, refunds previous highest bidder.
- `endAuction`: Finalizes the auction.
- `cancelAuction`: Cancels an active auction.

### Testing
Run the auction tests:
```bash
npx hardhat test test/AuctionTest.js
```

### Deployment
To deploy to Sepolia testnet:
1. Set `SEPOLIA_RPC_URL` and `PRIVATE_KEY` in `dev.env`.
2. Run:
```bash
npx hardhat run scripts/deploy.js --network sepolia
```
