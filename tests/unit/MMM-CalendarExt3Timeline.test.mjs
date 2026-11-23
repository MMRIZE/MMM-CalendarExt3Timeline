import test from "node:test"
import assert from "node:assert/strict"
import { createRequire } from "node:module"

const require = createRequire(import.meta.url)

const loadModuleDefinition = () => {
  delete require.cache[require.resolve("../../MMM-CalendarExt3Timeline.js")]

  let registered
  globalThis.config = { language: "en" }
  globalThis.Log = { warn: () => {}, error: () => {}, log: () => {} }
  globalThis.Module = {
    register: (_name, definition) => {
      registered = definition
    }
  }

  require("../../MMM-CalendarExt3Timeline.js")

  assert.ok(registered, "Module should be registered")
  return registered
}

test("groups events by a property", () => {
  const definition = loadModuleDefinition()
  const groups = definition.groupEvents([
    { title: "Work", calendarName: "work" },
    { title: "Private", calendarName: "private" },
    { title: "Work 2", calendarName: "work" }
  ], "calendarName")

  assert.deepEqual([...groups.keys()], ["work", "private"])
  assert.equal(groups.get("work").length, 2)
  assert.equal(groups.get("private").length, 1)
})

test("groups events by callback", () => {
  const definition = loadModuleDefinition()
  const groups = definition.groupEvents([
    { title: "First", location: "Berlin" },
    { title: "Second", location: "Berlin" },
    { title: "Third" }
  ], event => event.location || "Other")

  assert.equal(groups.get("Berlin").length, 2)
  assert.equal(groups.get("Other").length, 1)
})

test("uses a flat group when grouping is disabled", () => {
  const definition = loadModuleDefinition()
  const groups = definition.groupEvents([
    { title: "One", calendarName: "work" },
    { title: "Two", calendarName: "private" }
  ], null)

  assert.deepEqual([...groups.keys()], ["Other"])
  assert.equal(groups.get("Other").length, 2)
})

test("stacks only non-overlapping events in the same lane", () => {
  const definition = loadModuleDefinition()
  const stacks = definition.stackEvents([
    { title: "First", startDate: 1000, endDate: 2000 },
    { title: "Overlapping", startDate: 1500, endDate: 2500 },
    { title: "Next", startDate: 2000, endDate: 3000 }
  ])

  assert.equal(stacks.length, 2)
  assert.equal(stacks[0].length, 2)
  assert.equal(stacks[1].length, 1)
})
