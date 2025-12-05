import Navbar from "./Navbar";
import NFTTile from "./NFTTile";
import MarketplaceJSON from "../Marketplace.json";
import axios from "axios";
import { useState } from "react";
import { GetIpfsUrlFromPinata } from "../utils";

export default function Marketplace() {
const [data, updateData] = useState([]);
const [dataFetched, updateFetched] = useState(false);
const [viewType, setViewType] = useState("fixed"); // 'fixed' or 'auction'

async function getNFTs() {
    const ethers = require("ethers");
    const provider = new ethers.providers.Web3Provider(window.ethereum);
    const signer = provider.getSigner();
    let contract = new ethers.Contract(MarketplaceJSON.address, MarketplaceJSON.abi, signer)
    
    let transaction;
    if (viewType === "fixed") {
        transaction = await contract.getAllNFTs()
    } else {
        transaction = await contract.getActiveAuctions()
    }

    const items = await Promise.all(transaction.map(async i => {
        var tokenURI = await contract.tokenURI(i.tokenId);
        tokenURI = GetIpfsUrlFromPinata(tokenURI);
        let meta = await axios.get(tokenURI);
        meta = meta.data;

        let price;
        if (viewType === "fixed") {
            price = ethers.utils.formatUnits(i.price.toString(), 'ether');
        } else {
            // For auction, price is highestBid if > 0, else startingPrice
            let val = i.highestBid > 0 ? i.highestBid : i.startingPrice;
            price = ethers.utils.formatUnits(val.toString(), 'ether');
        }

        let item = {
            price,
            tokenId: i.tokenId.toNumber(),
            seller: i.seller,
            // owner might not be present in Auction struct if I didn't add it, but i.seller is there.
            // In my contract, Auction has seller. ListedToken has seller and owner.
            owner: i.owner || i.seller, 
            image: meta.image,
            name: meta.name,
            description: meta.description,
            isAuction: viewType === "auction",
            endTime: i.endTime ? i.endTime.toNumber() : 0
        }
        return item;
    }))

    updateFetched(true);
    updateData(items);
}

if(!dataFetched)
    getNFTs();

return (
    <div>
        <Navbar></Navbar>
        <div className="flex flex-col place-items-center mt-20">
            <div className="md:text-xl font-bold text-white mb-5">
                Top NFTs
            </div>
            
            <div className="flex space-x-4 mb-5">
                <button 
                    className={`px-4 py-2 rounded ${viewType === 'fixed' ? 'bg-purple-600 text-white' : 'bg-gray-200'}`}
                    onClick={() => { setViewType('fixed'); updateFetched(false); }}
                >
                    Fixed Price
                </button>
                <button 
                    className={`px-4 py-2 rounded ${viewType === 'auction' ? 'bg-purple-600 text-white' : 'bg-gray-200'}`}
                    onClick={() => { setViewType('auction'); updateFetched(false); }}
                >
                    Auctions
                </button>
            </div>

            <div className="flex mt-5 justify-between flex-wrap max-w-screen-xl text-center">
                {data.map((value, index) => {
                    return <NFTTile data={value} key={index}></NFTTile>;
                })}
            </div>
        </div>            
    </div>
);

}