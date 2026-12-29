const AttachmentsService = require("../../srv/attachments/basic")

const svc = new AttachmentsService()

describe("traverseDataByPath", () => {
  it("returns an array for a composition-of-one (single object at path leaf)", () => {
    // Regression for https://github.com/cap-js/attachments/issues/536
    // traverseDataByPath returned a plain object when the composition held a single item,
    // causing .filter() to throw at the call site in urlsFromCompositions.
    const data = { attachment: { ID: "1", url: "file://a" } }
    const result = svc.traverseDataByPath(data, ["attachment"])
    expect(Array.isArray(result)).toBe(true)
    expect(result).toEqual([{ ID: "1", url: "file://a" }])
  })

  it("returns an array without null entries for composition-of-many children lacking files", () => {
    // Regression for https://github.com/cap-js/attachments/issues/536
    // When children had no url, traverseDataByPath could surface null entries that caused
    // .url access to throw at the call site.
    const data = {
      chapters: [
        { ID: "1", attachments: [{ ID: "a1", url: null }] },
        { ID: "2", attachments: null },
        { ID: "3", attachments: [{ ID: "a3", url: "file://b" }] },
      ],
    }
    const result = svc.traverseDataByPath(data, ["chapters", "attachments"])
    expect(Array.isArray(result)).toBe(true)
    result.forEach((item) => expect(item).not.toBeNull())
  })

  it("returns an empty array when path is not found", () => {
    const result = svc.traverseDataByPath({ foo: "bar" }, ["missing"])
    expect(result).toEqual([])
  })

  it("returns an empty array for a falsy root", () => {
    expect(svc.traverseDataByPath(null, ["x"])).toEqual([])
    expect(svc.traverseDataByPath(undefined, ["x"])).toEqual([])
  })
})
