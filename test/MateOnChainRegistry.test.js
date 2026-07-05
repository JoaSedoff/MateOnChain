const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("MateOnChainRegistry", function () {
  const batchId = "MATE-2026-TEST";

  async function deployRegistryFixture() {
    const [owner, actor, stranger] = await ethers.getSigners();
    const Registry = await ethers.getContractFactory("MateOnChainRegistry");
    const registry = await Registry.deploy();

    return { registry, owner, actor, stranger };
  }

  async function createAuthorizedBatch() {
    const fixture = await deployRegistryFixture();
    const { registry, owner, actor } = fixture;

    await registry.connect(owner).authorizeActor(actor.address);
    await registry.connect(actor).createBatch(
      batchId,
      "Premium Organic Yerba Mate",
      "Misiones, Argentina",
      "Cooperativa Verde"
    );

    return fixture;
  }

  it("owner can authorize actors", async function () {
    const { registry, owner, actor } = await deployRegistryFixture();

    await expect(registry.connect(owner).authorizeActor(actor.address))
      .to.emit(registry, "ActorAuthorized")
      .withArgs(actor.address);

    expect(await registry.isAuthorized(actor.address)).to.equal(true);
  });

  it("unauthorized actor cannot create a batch", async function () {
    const { registry, stranger } = await deployRegistryFixture();

    await expect(
      registry.connect(stranger).createBatch(batchId, "Product", "Origin", "Producer")
    ).to.be.revertedWith("Only authorized actors can perform this action");
  });

  it("authorized actor can create a batch", async function () {
    const { registry, owner, actor } = await deployRegistryFixture();

    await registry.connect(owner).authorizeActor(actor.address);

    await expect(
      registry.connect(actor).createBatch(batchId, "Product", "Origin", "Producer")
    )
      .to.emit(registry, "BatchCreated")
      .withArgs(batchId, "Product", actor.address);

    const batch = await registry.getBatch(batchId);
    expect(batch.batchId).to.equal(batchId);
    expect(batch.exists).to.equal(true);
  });

  it("duplicate batch ID is rejected", async function () {
    const { registry, actor } = await createAuthorizedBatch();

    await expect(
      registry.connect(actor).createBatch(batchId, "Other", "Other", "Other")
    ).to.be.revertedWith("Batch already exists");
  });

  it("authorized actor can add an event", async function () {
    const { registry, actor } = await createAuthorizedBatch();

    await expect(
      registry
        .connect(actor)
        .addTraceabilityEvent(batchId, "HARVESTED", "Cooperativa Verde", "Obera", "hash_001")
    )
      .to.emit(registry, "TraceabilityEventAdded")
      .withArgs(batchId, "HARVESTED", actor.address);
  });

  it("events can be retrieved", async function () {
    const { registry, actor } = await createAuthorizedBatch();

    await registry
      .connect(actor)
      .addTraceabilityEvent(batchId, "HARVESTED", "Cooperativa Verde", "Obera", "hash_001");
    await registry
      .connect(actor)
      .addTraceabilityEvent(batchId, "DRIED", "Secadero Norte", "Obera", "hash_002");

    const events = await registry.getBatchEvents(batchId);
    expect(events).to.have.lengthOf(2);
    expect(events[0].eventType).to.equal("HARVESTED");
    expect(events[1].eventType).to.equal("DRIED");
  });

  it("adding event to non-existing batch fails", async function () {
    const { registry, owner, actor } = await deployRegistryFixture();
    await registry.connect(owner).authorizeActor(actor.address);

    await expect(
      registry.connect(actor).addTraceabilityEvent("UNKNOWN", "HARVESTED", "Actor", "Place", "hash")
    ).to.be.revertedWith("Batch does not exist");
  });
});
