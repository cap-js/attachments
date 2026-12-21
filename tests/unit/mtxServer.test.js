const cds = require("@sap/cds")

describe("mtx/server.js - handler registration on served vs listening", () => {
  let onSpy, servedHandler, originalRequires, originalCdsEnv

  beforeAll(() => {
    originalCdsEnv = process.env.CDS_ENV
    process.env.CDS_ENV = "mtx-sidecar"
    originalRequires = cds.env.requires
    onSpy = jest.spyOn(cds, "on")
    require("../../lib/mtx/server")
    servedHandler = onSpy.mock.calls.find(([event]) => event === "served")?.[1]
  })

  afterEach(() => {
    jest.restoreAllMocks()
    cds.env.requires = originalRequires
  })

  afterAll(() => {
    if (servedHandler) cds.removeListener("served", servedHandler)
    if (originalCdsEnv === undefined) delete process.env.CDS_ENV
    else process.env.CDS_ENV = originalCdsEnv
  })

  it("registers its handler on 'served', not 'listening'", () => {
    expect(onSpy).toHaveBeenCalledWith("served", expect.any(Function))
    expect(onSpy).not.toHaveBeenCalledWith("listening", expect.any(Function))
  })

  it("registers subscribe and unsubscribe handlers when served is emitted", async () => {
    const afterCalls = []

    cds.env.requires = {
      ...cds.env.requires,
      attachments: { kind: "s3", objectStore: { kind: "separate" } },
    }
    jest
      .spyOn(cds.connect, "to")
      .mockResolvedValue({ after: (event) => afterCalls.push(event) })

    await cds.emit("served", cds.services)

    expect(afterCalls).toContain("subscribe")
    expect(afterCalls).toContain("unsubscribe")
  })
})
