import Navbar from "./Navbar";
import axie from "../tile.jpeg";
import { useLocation, useParams } from 'react-router-dom';
import MarketplaceJSON from "../Marketplace.json";
import axios from "axios";
import { useState, useEffect } from "react";
import { GetIpfsUrlFromPinata } from "../utils";
import BidModal from "./BidModal";

export default function NFTPage (props) {

const [data, updateData] = useState({});
const [dataFetched, updateDataFetched] = useState(false);
const [message, updateMessage] = useState("");
const [currAddress, updateCurrAddress] = useState("0x");
const [isBidModalOpen, setIsBidModalOpen] = useState(false);
const [timeLeft, setTimeLeft] = useState("");

async function getNFTData(tokenId) {
    const ethers = require("ethers");
    const provider = new ethers.providers.Web3Provider(window.ethereum);
    const signer = provider.getSigner();
    const addr = await signer.getAddress();
    let contract = new ethers.Contract(MarketplaceJSON.address, MarketplaceJSON.abi, signer)
    
    var tokenURI = await contract.tokenURI(tokenId);
    tokenURI = GetIpfsUrlFromPinata(tokenURI);
    let meta = await axios.get(tokenURI);
    meta = meta.data;

    // Try to get auction
    let isAuction = false;
    let auctionData;
    try {
        auctionData = await contract.getAuctionForId(tokenId);
        isAuction = auctionData.active;
    } catch (e) {
        console.log("Not an auction or error fetching auction");
    }

    let item;
    if (isAuction) {
        let price = auctionData.highestBid > 0 ? auctionData.highestBid : auctionData.startingPrice;
        price = ethers.utils.formatUnits(price.toString(), 'ether');
        item = {
            price,
            tokenId,
            seller: auctionData.seller,
            owner: auctionData.seller,
            image: meta.image,
            name: meta.name,
            description: meta.description,
            isAuction: true,
            endTime: auctionData.endTime.toNumber(),
            highestBidder: auctionData.highestBidder,
            rawHighestBid: auctionData.highestBid, // BigNumber
            rawStartingPrice: auctionData.startingPrice // BigNumber
        }
        // Calculate time left
        const now = Math.floor(Date.now() / 1000);
        const diff = item.endTime - now;
        if (diff > 0) {
            const hours = Math.floor(diff / 3600);
            const minutes = Math.floor((diff % 3600) / 60);
            setTimeLeft(`${hours}h ${minutes}m`);
        } else {
            setTimeLeft("Ended");
        }
    } else {
        const listedToken = await contract.getListedTokenForId(tokenId);
        let price = ethers.utils.formatUnits(listedToken.price.toString(), 'ether');
        item = {
            price: price,
            tokenId: tokenId,
            seller: listedToken.seller,
            owner: listedToken.owner,
            image: meta.image,
            name: meta.name,
            description: meta.description,
            isAuction: false
        }
    }
    
    updateData(item);
    updateDataFetched(true);
    updateCurrAddress(addr);
}

async function buyNFT(tokenId) {
    // ... (existing buyNFT logic)
    try {
        const ethers = require("ethers");
        const provider = new ethers.providers.Web3Provider(window.ethereum);
        const signer = provider.getSigner();
        let contract = new ethers.Contract(MarketplaceJSON.address, MarketplaceJSON.abi, signer);
        const salePrice = ethers.utils.parseUnits(data.price, 'ether')
        updateMessage("Buying the NFT... Please Wait (Upto 5 mins)")
        let transaction = await contract.executeSale(tokenId, {value:salePrice});
        await transaction.wait();
        alert('You successfully bought the NFT!');
        updateMessage("");
    }
    catch(e) {
        alert("Upload Error"+e)
    }
}

async function placeBid(bidAmount) {
    try {
        const ethers = require("ethers");
        const provider = new ethers.providers.Web3Provider(window.ethereum);
        const signer = provider.getSigner();
        let contract = new ethers.Contract(MarketplaceJSON.address, MarketplaceJSON.abi, signer);
        const bidValue = ethers.utils.parseUnits(bidAmount, 'ether');
        
        updateMessage("Placing bid... Please wait");
        let transaction = await contract.bid(data.tokenId, { value: bidValue });
        await transaction.wait();
        
        alert("Bid placed successfully!");
        updateMessage("");
        setIsBidModalOpen(false);
        getNFTData(data.tokenId); // Refresh data
    } catch (e) {
        alert("Bid Error: " + e.message);
    }
}

async function endAuction() {
    try {
        const ethers = require("ethers");
        const provider = new ethers.providers.Web3Provider(window.ethereum);
        const signer = provider.getSigner();
        let contract = new ethers.Contract(MarketplaceJSON.address, MarketplaceJSON.abi, signer);
        
        updateMessage("Ending auction...");
        let tx = await contract.endAuction(data.tokenId);
        await tx.wait();
        alert("Auction ended successfully!");
        window.location.reload();
    } catch (e) {
        alert("Error ending auction: " + e.message);
    }
}

async function cancelAuction() {
    try {
        const ethers = require("ethers");
        const provider = new ethers.providers.Web3Provider(window.ethereum);
        const signer = provider.getSigner();
        let contract = new ethers.Contract(MarketplaceJSON.address, MarketplaceJSON.abi, signer);
        
        updateMessage("Cancelling auction...");
        let tx = await contract.cancelAuction(data.tokenId);
        await tx.wait();
        alert("Auction cancelled!");
        window.location.reload();
    } catch (e) {
        alert("Error cancelling auction: " + e.message);
    }
}

    const params = useParams();
    const tokenId = params.tokenId;
    if(!dataFetched)
        getNFTData(tokenId);
    if(typeof data.image == "string")
        data.image = GetIpfsUrlFromPinata(data.image);

    return(
        <div style={{"minHeight":"100vh"}}>
            <Navbar></Navbar>
            <div className="flex ml-20 mt-20">
                <img src={data.image} alt="" className="w-2/5" />
                <div className="text-xl ml-20 space-y-8 text-white shadow-2xl rounded-lg border-2 p-5">
                    <div>
                        Name: {data.name}
                    </div>
                    <div>
                        Description: {data.description}
                    </div>
                    <div>
                        {data.isAuction ? 'Current Bid: ' : 'Price: '} <span className="">{data.price + " ETH"}</span>
                    </div>
                    {data.isAuction && (
                        <div>
                            Time Left: <span className="text-yellow-400">{timeLeft}</span>
                        </div>
                    )}
                    <div>
                        Owner: <span className="text-sm">{data.owner}</span>
                    </div>
                    <div>
                        Seller: <span className="text-sm">{data.seller}</span>
                    </div>
                    <div>
                    { currAddress != data.owner && currAddress != data.seller ?
                        (data.isAuction ? 
                            <button className="enableEthereumButton bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded text-sm" onClick={() => setIsBidModalOpen(true)}>Place Bid</button>
                            :
                            <button className="enableEthereumButton bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded text-sm" onClick={() => buyNFT(tokenId)}>Buy this NFT</button>
                        )
                        : <div className="text-emerald-700">You are the owner/seller of this NFT</div>
                    }
                    
                    {data.isAuction && currAddress == data.seller && (
                        <div className="flex gap-2 mt-2">
                            <button className="bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-4 rounded text-sm" onClick={endAuction}>End Auction</button>
                            <button className="bg-gray-500 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded text-sm" onClick={cancelAuction}>Cancel</button>
                        </div>
                    )}

                    <div className="text-green-500 text-center mt-3">{message}</div>
                    </div>
                </div>
            </div>
            <BidModal 
                isOpen={isBidModalOpen} 
                onClose={() => setIsBidModalOpen(false)} 
                onSubmit={placeBid}
                currentBid={data.price}
                minBid={data.price}
            />
        </div>
    )
}