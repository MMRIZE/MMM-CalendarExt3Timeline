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

test("uses useful defaults", () => {
  const definition = loadModuleDefinition()

  assert.equal(definition.defaults.title, null)
  assert.equal(definition.defaults.titleWidth, "120px")
  assert.equal(definition.defaults.groupBy, "calendarName")
  assert.equal(definition.defaults.maxSlots, null)
  assert.equal(definition.defaults.hourLength, 24)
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

test("groups events with missing properties as Other", () => {
  const definition = loadModuleDefinition()
  const groups = definition.groupEvents([
    { title: "No location" },
    { title: "Berlin", location: "Berlin" }
  ], "location")

  assert.equal(groups.get("Other").length, 1)
  assert.equal(groups.get("Berlin").length, 1)
})

test("falls back when a grouping callback throws", () => {
  const warnings = []
  const definition = loadModuleDefinition()
  globalThis.Log.warn = (_message, error) => warnings.push(error)

  const groups = definition.groupEvents([
    { title: "Event" }
  ], () => {
    throw new Error("invalid grouping")
  })

  assert.equal(groups.get("Other").length, 1)
  assert.equal(warnings.length, 1)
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

test("allows touching events to share or start lanes consistently", () => {
  const definition = loadModuleDefinition()
  const stacks = definition.stackEvents([
    { title: "First", startDate: 1000, endDate: 2000 },
    { title: "Immediately after", startDate: 2000, endDate: 3000 },
    { title: "Overlapping", startDate: 1500, endDate: 2500 }
  ])

  assert.equal(stacks.length, 2)
  assert.equal(stacks[0].length, 2)
  assert.equal(stacks[1].length, 1)
})

test("does not hide stacks when maxSlots is null", () => {
  const definition = loadModuleDefinition()
  const stacks = [[{ title: "One" }], [{ title: "Two" }], [{ title: "Three" }]]

  assert.equal(definition.limitStacks(stacks, null).length, 3)
  assert.equal(definition.limitStacks(stacks, undefined).length, 3)
})

test("limits visible stacks and rejects invalid limits", () => {
  const definition = loadModuleDefinition()
  const stacks = [[{ title: "One" }], [{ title: "Two" }], [{ title: "Three" }]]

  assert.equal(definition.limitStacks(stacks, 2).length, 2)
  assert.equal(definition.limitStacks(stacks, 0).length, 3)
  assert.equal(definition.limitStacks(stacks, 1.5).length, 3)
})

test("normalizes short hour lengths", () => {
  const definition = loadModuleDefinition()

  assert.equal(definition.normalizeHourLength(24), 24)
  assert.equal(definition.normalizeHourLength(12.2), 13)
  assert.equal(definition.normalizeHourLength(1), 6)
  assert.equal(definition.normalizeHourLength(0), 6)
})

test("normalizes title widths with a safe default", () => {
  const definition = loadModuleDefinition()

  assert.equal(definition.normalizeTitleWidth("15rem"), "15rem")
  assert.equal(definition.normalizeTitleWidth(null), "120px")
  assert.equal(definition.normalizeTitleWidth(120), "120px")
})

test("stores and replaces payloads per calendar sender", () => {
  const definition = loadModuleDefinition()
  const instance = {
    eventPool: new Map(),
    library: {
      regularizeEvents: ({ eventPool }) => [...eventPool.values()].flat()
    },
    config: {}
  }

  definition.fetch.call(instance, [{ title: "Old" }], { identifier: "A" })
  definition.fetch.call(instance, [{ title: "New" }], { identifier: "A" })
  definition.fetch.call(instance, [{ title: "Other" }], { identifier: "B" })

  assert.equal(instance.eventPool.size, 2)
  assert.deepEqual(instance.eventPool.get("A"), [{ title: "New" }])
  assert.deepEqual(instance.eventPool.get("B"), [{ title: "Other" }])
})

test("ignores notifications for another module", () => {
  const definition = loadModuleDefinition()
  let fetched = false
  const instance = {
    config: { notification: "CALENDAR_EVENTS" },
    storedEvents: [{ title: "Existing" }],
    library: { loaded: true },
    fetch: () => {
      fetched = true
    },
    _receiveFirstData: () => {},
    _domReady: () => {}
  }

  definition.notificationReceived.call(instance, "SOME_OTHER_EVENT", [], { identifier: "A" })
  assert.equal(fetched, false)
})
