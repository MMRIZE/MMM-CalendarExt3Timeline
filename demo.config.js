const config = {
  address: "0.0.0.0",
  ipWhitelist: [],
  logLevel: ["INFO", "LOG", "WARN", "ERROR", "DEBUG"],
  language: "de",
  locale: "de-DE",
  port: 8084,
  timeFormat: 24,
  units: "metric",
  modules: [
    {
      module: "clock",
      position: "top_left",
      config: {
        displaySeconds: false,
        showDate: true
      }
    },
    {
      module: "calendar",
      position: "top_left",
      config: {
        broadcastPastEvents: true,
        calendars: [
          {
            name: "Holidays DE",
            url: "https://calendar.google.com/calendar/ical/en.german%23holiday%40group.v.calendar.google.com/public/basic.ics",
            symbol: "calendar",
            color: "#4a90d9"
          }
        ]
      }
    },
    {
      module: "MMM-CalendarExt3Timeline",
      position: "bottom_bar",
      config: {
        instanceId: "demoTimeline",
        title: "Calendar",
        titleWidth: "120px",
        locale: "de-DE",
        staticMode: false,
        beginHour: -3,
        hourLength: 12,
        groupBy: "calendarName",
        maxSlots: null,
        useSymbol: true,
        displayLegend: true,
        calendarSet: []
      }
    }
  ]
};

/** ************* DO NOT EDIT THE LINE BELOW ***************/
if (typeof module !== "undefined") {
  module.exports = config;
}
