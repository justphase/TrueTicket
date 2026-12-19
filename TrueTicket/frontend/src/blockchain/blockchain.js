import { ethers } from "ethers";
import contractData from "./contract.json";

export const provider = new ethers.JsonRpcProvider(
  "http://127.0.0.1:8545"
);

export async function getContract(accountIndex = 1) {
  const signer = await provider.getSigner(accountIndex);

  return new ethers.Contract(
    contractData.address,
    contractData.abi,
    signer
  );
}

export async function getWallet(index = 1) {
  const signer = await provider.getSigner(index);
  const address = await signer.getAddress();
  const balance = await provider.getBalance(address);

  return {
    address,
    balance: Number(ethers.formatEther(balance)).toFixed(3),
  };
}

export async function getEvents() {
  const contract = await getContract();

  const count = Number(await contract.eventCount());

  const events = [];

  for (let i = 1; i <= count; i++) {
    const event = await contract.events(i);

    events.push({
      id: i,
      name: event.name,
      price: ethers.formatEther(event.price),
      totalSeats: Number(event.totalSeats),
      soldSeats: Number(event.soldSeats),
    });
  }

  return events;
}
export async function getAllTickets(account = 1) {
  const contract = await getContract(account);

  const count = Number(await contract.ticketCount());

  const result = [];

  for (let i = 1; i <= count; i++) {
    const ticket = await contract.tickets(i);

    const event = await contract.events(ticket.eventId);

    result.push({
      id: Number(ticket.id),
      eventId: Number(ticket.eventId),
      name: event.name,
      seat: Number(ticket.seatNumber),
      owner: ticket.owner,
      price: ethers.formatEther(ticket.originalPrice),
      resalePrice: ethers.formatEther(ticket.resalePrice),
      forSale: ticket.forSale,
      used: ticket.used,
    });
  }

  return result;
}