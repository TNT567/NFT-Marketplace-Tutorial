const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("NFTMarketplace Auction", function () {
  let marketplace;
  let owner;
  let seller;
  let bidder1;
  let bidder2;
  let addrs;

  beforeEach(async function () {
    [owner, seller, bidder1, bidder2, ...addrs] = await ethers.getSigners();
    const Marketplace = await ethers.getContractFactory("NFTMarketplace");
    marketplace = await Marketplace.deploy();
    await marketplace.deployed();
  });

  it("Should create an auction", async function () {
    const tokenURI = "https://ipfs.io/ipfs/test";
    const startingPrice = ethers.utils.parseEther("1");
    const duration = 3600; // 1 hour

    await marketplace.connect(seller).createTokenAuction(tokenURI, startingPrice, duration);
    
    const auction = await marketplace.getAuctionForId(1);
    expect(auction.active).to.equal(true);
    expect(auction.seller).to.equal(seller.address);
    expect(auction.startingPrice).to.equal(startingPrice);
  });

  it("Should allow bidding", async function () {
    const tokenURI = "https://ipfs.io/ipfs/test";
    const startingPrice = ethers.utils.parseEther("1");
    const duration = 3600;

    await marketplace.connect(seller).createTokenAuction(tokenURI, startingPrice, duration);

    const bidAmount1 = ethers.utils.parseEther("1.1");
    await marketplace.connect(bidder1).bid(1, { value: bidAmount1 });

    let auction = await marketplace.getAuctionForId(1);
    expect(auction.highestBid).to.equal(bidAmount1);
    expect(auction.highestBidder).to.equal(bidder1.address);

    const bidAmount2 = ethers.utils.parseEther("1.5");
    await marketplace.connect(bidder2).bid(1, { value: bidAmount2 });

    auction = await marketplace.getAuctionForId(1);
    expect(auction.highestBid).to.equal(bidAmount2);
    expect(auction.highestBidder).to.equal(bidder2.address);
  });

  it("Should end auction and transfer funds/NFT", async function () {
    const tokenURI = "https://ipfs.io/ipfs/test";
    const startingPrice = ethers.utils.parseEther("1");
    const duration = 3600;

    await marketplace.connect(seller).createTokenAuction(tokenURI, startingPrice, duration);

    const bidAmount = ethers.utils.parseEther("2");
    await marketplace.connect(bidder1).bid(1, { value: bidAmount });

    // Increase time
    await ethers.provider.send("evm_increaseTime", [3601]);
    await ethers.provider.send("evm_mine");

    const sellerBalanceBefore = await seller.getBalance();

    await marketplace.connect(seller).endAuction(1);

    const sellerBalanceAfter = await seller.getBalance();
    expect(sellerBalanceAfter).to.be.gt(sellerBalanceBefore); // Should receive bid amount (minus gas)
    
    const newOwner = await marketplace.ownerOf(1);
    expect(newOwner).to.equal(bidder1.address);
  });

  it("Should cancel auction if no bids", async function () {
    const tokenURI = "https://ipfs.io/ipfs/test";
    const startingPrice = ethers.utils.parseEther("1");
    const duration = 3600;

    await marketplace.connect(seller).createTokenAuction(tokenURI, startingPrice, duration);

    await marketplace.connect(seller).cancelAuction(1);

    const auction = await marketplace.getAuctionForId(1);
    expect(auction.active).to.equal(false);

    const ownerOfToken = await marketplace.ownerOf(1);
    expect(ownerOfToken).to.equal(seller.address);
  });
});
