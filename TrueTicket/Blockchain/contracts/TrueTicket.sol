// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract TrueTicket {

    address public admin;

    uint256 public ticketCount;
    uint256 public eventCount;

    struct EventInfo {
        string name;
        uint256 price;
        uint256 totalSeats;
        uint256 soldSeats;
    }

    struct Ticket {
        uint256 id;
        uint256 eventId;
        uint256 seatNumber;
        address owner;
        uint256 originalPrice;
        uint256 resalePrice;
        bool forSale;
        bool used;
    }

    mapping(uint256 => EventInfo) public events;
    mapping(uint256 => Ticket) public tickets;

    mapping(uint256 => mapping(uint256 => bool))
        public bookedSeats;

    mapping(address => uint256) public balances;

    event EventCreated(
        uint256 indexed eventId,
        string name
    );

    event TicketPurchased(
        uint256 indexed ticketId,
        address indexed buyer,
        uint256 eventId,
        uint256 seatNumber
    );

    event TicketListed(
        uint256 indexed ticketId,
        uint256 price
    );

    event TicketResold(
        uint256 indexed ticketId,
        address indexed newOwner
    );

    event TicketUsed(
        uint256 indexed ticketId
    );

    constructor() {
        admin = msg.sender;
    }

    modifier onlyAdmin() {
        require(msg.sender == admin, "Admin only");
        _;
    }

    function createEvent(
        string memory name,
        uint256 price,
        uint256 totalSeats
    ) public onlyAdmin {

        require(price > 0, "Invalid price");
        require(totalSeats > 0, "Invalid seats");

        eventCount++;

        events[eventCount] = EventInfo(
            name,
            price,
            totalSeats,
            0
        );

        emit EventCreated(eventCount, name);
    }

    function buyTicket(
        uint256 eventId,
        uint256 seatNumber
    ) public payable {

        require(
            eventId > 0 && eventId <= eventCount,
            "Invalid event"
        );

        EventInfo storage e = events[eventId];

        require(
            seatNumber > 0 && seatNumber <= e.totalSeats,
            "Invalid seat"
        );

        require(
            !bookedSeats[eventId][seatNumber],
            "Seat already booked"
        );

        require(msg.value == e.price, "Incorrect payment");

        ticketCount++;

        tickets[ticketCount] = Ticket(
            ticketCount,
            eventId,
            seatNumber,
            msg.sender,
            msg.value,
            0,
            false,
            false
        );

        bookedSeats[eventId][seatNumber] = true;

        e.soldSeats++;

        balances[admin] += msg.value;

        emit TicketPurchased(
            ticketCount,
            msg.sender,
            eventId,
            seatNumber
        );
    }

    function listForResale(
        uint256 ticketId,
        uint256 price
    ) public {

        Ticket storage t = tickets[ticketId];

        require(t.owner == msg.sender, "Not ticket owner");
        require(!t.used, "Ticket already used");
        require(price > 0, "Invalid price");

        require(
            price <= (t.originalPrice * 110) / 100,
            "Resale exceeds 10 percent limit"
        );

        t.resalePrice = price;
        t.forSale = true;

        emit TicketListed(ticketId, price);
    }

    function cancelResale(uint256 ticketId) public {

        Ticket storage t = tickets[ticketId];

        require(t.owner == msg.sender, "Not ticket owner");

        t.forSale = false;
        t.resalePrice = 0;
    }

    function buyResaleTicket(
        uint256 ticketId
    ) public payable {

        Ticket storage t = tickets[ticketId];

        require(t.forSale, "Ticket not for sale");
        require(!t.used, "Ticket already used");
        require(t.owner != msg.sender, "Already owner");

        require(
            msg.value == t.resalePrice,
            "Incorrect payment"
        );

        balances[t.owner] += msg.value;

        t.owner = msg.sender;
        t.forSale = false;
        t.resalePrice = 0;

        emit TicketResold(ticketId, msg.sender);
    }

    function verifyTicket(
        uint256 ticketId
    ) public view returns (bool) {

        return (
            ticketId > 0 &&
            ticketId <= ticketCount &&
            !tickets[ticketId].used
        );
    }

    function checkIn(
        uint256 ticketId,
        address expectedOwner
    ) public onlyAdmin {

        require(verifyTicket(ticketId), "Invalid or used ticket");

        Ticket storage t = tickets[ticketId];

        require(
            t.owner == expectedOwner,
            "Ticket ownership changed"
        );

        t.used = true;
        t.forSale = false;
        t.resalePrice = 0;

        emit TicketUsed(ticketId);
    }

    function withdraw() public {

        uint256 amount = balances[msg.sender];

        require(amount > 0, "No balance");

        balances[msg.sender] = 0;

        (bool success, ) = payable(msg.sender).call{
            value: amount
        }("");

        require(success, "Withdrawal failed");
    }
}