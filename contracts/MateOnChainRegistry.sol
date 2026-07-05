// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract MateOnChainRegistry {
    address public owner;

    struct Batch {
        string batchId;
        string productName;
        string origin;
        string producerName;
        uint256 createdAt;
        bool exists;
    }

    struct TraceabilityEvent {
        string eventType;
        string actorName;
        string location;
        string documentHash;
        uint256 timestamp;
        address sender;
    }

    mapping(address => bool) private authorizedActors;
    mapping(string => Batch) private batches;
    mapping(string => TraceabilityEvent[]) private batchEvents;

    event ActorAuthorized(address indexed actor);
    event ActorRevoked(address indexed actor);
    event BatchCreated(string indexed batchId, string productName, address indexed sender);
    event TraceabilityEventAdded(string indexed batchId, string eventType, address indexed sender);

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can perform this action");
        _;
    }

    modifier onlyAuthorized() {
        require(authorizedActors[msg.sender], "Only authorized actors can perform this action");
        _;
    }

    constructor() {
        owner = msg.sender;
        authorizedActors[msg.sender] = true;
        emit ActorAuthorized(msg.sender);
    }

    function authorizeActor(address actor) external onlyOwner {
        require(actor != address(0), "Invalid actor address");
        authorizedActors[actor] = true;
        emit ActorAuthorized(actor);
    }

    function revokeActor(address actor) external onlyOwner {
        require(actor != owner, "Owner authorization cannot be revoked");
        authorizedActors[actor] = false;
        emit ActorRevoked(actor);
    }

    function isAuthorized(address actor) external view returns (bool) {
        return authorizedActors[actor];
    }

    function createBatch(
        string calldata batchId,
        string calldata productName,
        string calldata origin,
        string calldata producerName
    ) external onlyAuthorized {
        _requireNotEmpty(batchId, "Batch ID is required");
        _requireNotEmpty(productName, "Product name is required");
        _requireNotEmpty(origin, "Origin is required");
        _requireNotEmpty(producerName, "Producer name is required");
        require(!batches[batchId].exists, "Batch already exists");

        batches[batchId] = Batch({
            batchId: batchId,
            productName: productName,
            origin: origin,
            producerName: producerName,
            createdAt: block.timestamp,
            exists: true
        });

        emit BatchCreated(batchId, productName, msg.sender);
    }

    function addTraceabilityEvent(
        string calldata batchId,
        string calldata eventType,
        string calldata actorName,
        string calldata location,
        string calldata documentHash
    ) external onlyAuthorized {
        _requireNotEmpty(batchId, "Batch ID is required");
        _requireNotEmpty(eventType, "Event type is required");
        _requireNotEmpty(actorName, "Actor name is required");
        _requireNotEmpty(location, "Location is required");
        _requireNotEmpty(documentHash, "Document hash is required");
        require(batches[batchId].exists, "Batch does not exist");
        require(_isValidNextEvent(batchId, eventType), "Invalid event sequence");

        batchEvents[batchId].push(
            TraceabilityEvent({
                eventType: eventType,
                actorName: actorName,
                location: location,
                documentHash: documentHash,
                timestamp: block.timestamp,
                sender: msg.sender
            })
        );

        emit TraceabilityEventAdded(batchId, eventType, msg.sender);
    }

    function getBatch(string calldata batchId) external view returns (Batch memory) {
        require(batches[batchId].exists, "Batch does not exist");
        return batches[batchId];
    }

    function getBatchEvents(string calldata batchId) external view returns (TraceabilityEvent[] memory) {
        require(batches[batchId].exists, "Batch does not exist");
        return batchEvents[batchId];
    }

    function _requireNotEmpty(string calldata value, string memory message) private pure {
        require(bytes(value).length > 0, message);
    }

    function _isValidNextEvent(string calldata batchId, string calldata eventType) private view returns (bool) {
        uint256 newStage = _stageFor(eventType);
        if (newStage == 0) {
            return false;
        }

        TraceabilityEvent[] storage eventsForBatch = batchEvents[batchId];
        if (eventsForBatch.length == 0) {
            return newStage == 1;
        }

        uint256 previousStage = _stageFor(eventsForBatch[eventsForBatch.length - 1].eventType);
        return newStage > previousStage;
    }

    function _stageFor(string memory eventType) private pure returns (uint256) {
        bytes32 eventHash = keccak256(bytes(eventType));

        if (eventHash == keccak256(bytes("HARVESTED"))) return 1;
        if (eventHash == keccak256(bytes("DRIED"))) return 2;
        if (eventHash == keccak256(bytes("MILLED"))) return 3;
        if (eventHash == keccak256(bytes("CERTIFIED"))) return 4;
        if (eventHash == keccak256(bytes("PACKAGED"))) return 5;
        if (eventHash == keccak256(bytes("EXPORTED"))) return 6;

        return 0;
    }
}
