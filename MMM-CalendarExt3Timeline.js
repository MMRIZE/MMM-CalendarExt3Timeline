Module.register('MMM-CalendarExt3Timeline', {
  defaults: {
    instanceId: null,
    title: null,
    titleWidth: '120px',
    locale: null,
    staticMode: true,
    refreshInterval: 1000 * 60,
    waitFetch: 1000 * 5,
    animationSpeed: 1000,
    beginHour: 0,
    hourLength: 24,
    hourIndexOptions: {
      hour: 'numeric',
    },
    dateIndexOptions: {
      dayStyle: 'short'
    },
    calendarSet: [],
    groupBy: 'calendarName',
    eventFilter: null,
    eventTransformer: null,
    preProcessor: null,
    useSymbol: true,
    notification: 'CALENDAR_EVENTS', /* reserved */
    maxSlots: null,
    displayLegend: false,
  },

  getStyles: function () {
    return ['MMM-CalendarExt3Timeline.css']
  },

  groupEvents: function(events, groupBy) {
    const groups = new Map()
    for (let event of events) {
      let groupName = 'Other'
      if (typeof groupBy === 'function') {
        try {
          groupName = groupBy(event) ?? 'Other'
        } catch (error) {
          Log.warn('[CX3T] groupBy callback failed:', error)
        }
      } else if (typeof groupBy === 'string' && groupBy) {
        groupName = event[groupBy] ?? 'Other'
      }
      groupName = String(groupName)
      if (!groups.has(groupName)) groups.set(groupName, [])
      groups.get(groupName).push(event)
    }
    return groups
  },

  stackEvents: function(events) {
    const stacks = []
    for (let event of events) {
      const availableStack = stacks.find((stack) => {
        return stack.every((existingEvent) => {
          return ((existingEvent.startDate <= event.startDate)
            ? (existingEvent.endDate <= event.startDate)
            : (event.endDate <= existingEvent.startDate)
          )
        })
      })
      if (availableStack) {
        availableStack.push(event)
      } else {
        stacks.push([event])
      }
    }
    return stacks
  },

  limitStacks: function(stacks, maxSlots) {
    if (maxSlots === null || maxSlots === undefined) return stacks
    if (!Number.isInteger(maxSlots) || maxSlots < 1) return stacks
    return stacks.slice(0, maxSlots)
  },

  normalizeHourLength: function(hourLength) {
    return Math.ceil((hourLength <= 1) ? 6 : hourLength)
  },

  normalizeTitleWidth: function(titleWidth) {
    return typeof titleWidth === 'string' ? titleWidth : '120px'
  },

  start: function() {
    this.instanceId = this.config.instanceId ?? this.identifier
    this.hourLength = this.normalizeHourLength(this.config.hourLength)
    this.eventPool = new Map()
    this.storedEvents = []
    this.refreshTimer = null
    this.locale = Intl.getCanonicalLocales(this.config.locale ?? config.language)?.[0] ?? ''
    this._ready = false

    let _moduleLoaded = new Promise((resolve, reject) => {
      import(new URL(this.file('CX3_Shared/CX3_shared.js'), document.baseURI).href).then((m) => {
        this.library = m
        resolve()
      }).catch((err) => {
        console.error(err)
        reject(err)
      })
    })

    let _firstData = new Promise((resolve) => {
      this._receiveFirstData = resolve
    })

    let _firstFetched = new Promise((resolve) => {
      this._firstDataFetched = resolve
    })

    let _domCreated = new Promise((resolve) => {
      this._domReady = resolve
    })

    Promise.allSettled([_moduleLoaded, _firstData, _domCreated]).then ((result) => {
      this._ready = true
      this.library.prepareMagic()
      let {payload, sender} = result[1].value
      this.fetch(payload, sender)
      this._firstDataFetched()
    })

    Promise.allSettled([_firstFetched]).then (() => {
      setTimeout(() => {
        this.updateDom(this.config.animationSpeed)
      }, this.config.waitFetch)
      
    })
  },

  notificationReceived: function(notification, payload, sender) {
    if (notification === this.config.notification) {
      if (this?.storedEvents?.length == 0 && payload.length > 0) {
        this._receiveFirstData({payload, sender})
      }
      if (this?.library?.loaded) {
        this.fetch(payload, sender)  
      } else {
        Log.warn('[CX3T] Module is not prepared yet, wait a while.')
      }
    }

    if (notification === 'DOM_OBJECTS_CREATED') {
      this._domReady()
    }
  },

  fetch: function(payload, sender) {
    this.eventPool.set(sender.identifier, structuredClone(payload))
    this.storedEvents = this.library.regularizeEvents({
      eventPool: this.eventPool,
      config: this.config
    })
  },

  getDom: function() {
    let dom = document.createElement('div')
    dom.classList.add('bodice', 'CX3T_' + this.instanceId, 'CX3T')
    dom = this.draw(dom, this.config)
    if (this.library?.loaded) {
      if (this.refreshTimer) {
        clearTimeout(this.refreshTimer)
        this.refreshTimer = null
      }
      this.refreshTimer = setTimeout(() => {
        clearTimeout(this.refreshTimer)
        this.refreshTimer = null
        this.updateDom(this.config.animationSpeed)
      }, this.config.refreshInterval)
    } else {
      Log.warn('[CX3T] Module is not prepared yet, wait a while.')
    }
    return dom
  },

  draw: function (dom, config) {
    if (!this.library?.loaded) return dom
    let thisMoment = new Date()

    let startFrame = (config.staticMode) 
      ? (new Date(thisMoment.getFullYear(), thisMoment.getMonth(), thisMoment.getDate(), config.beginHour))
      : (new Date(thisMoment.getFullYear(), thisMoment.getMonth(), thisMoment.getDate(), thisMoment.getHours() + config.beginHour))
    let endFrame = new Date(new Date(startFrame).setHours(startFrame.getHours() + this.hourLength))

    let sv = startFrame.valueOf()
    let ev = endFrame.valueOf()

    let ni = Math.round((thisMoment.valueOf() - sv) / (ev - sv) * 10000) / 100

    if (ni >= 100) ni = 100

    dom.style.setProperty('--nowIndex', ni + '%')

    let events = this.library.prepareEvents({
      targetEvents: this.storedEvents,
      range: [sv, ev],
      config: config
    })
  
    dom.dataset.events = events.length

    const groups = this.groupEvents(events, config.groupBy)
    dom.innerHTML = ''

    let content = document.createElement('div')
    content.classList.add('timelineContent')

    const title = typeof config.title === 'string' ? config.title.trim() : ''
    if (title) {
      const titleWidth = CSS.supports('width', this.normalizeTitleWidth(config.titleWidth))
        ? this.normalizeTitleWidth(config.titleWidth)
        : '120px'
      dom.style.setProperty('--timelineTitleWidth', titleWidth)
      let titleRow = document.createElement('div')
      titleRow.classList.add('titleRow')

      let titleElement = document.createElement('div')
      titleElement.classList.add('timelineTitle')
      titleElement.textContent = title
      titleElement.title = title
      titleRow.appendChild(titleElement)
      titleRow.appendChild(content)
      dom.appendChild(titleRow)
    } else {
      dom.appendChild(content)
    }

    let lines = document.createElement('div')
    lines.classList.add('timelines')

    let frameLength = ev - sv

    // dateIndices
    let di = document.createElement('div')
    di.classList.add('indexContainer', 'dateIndices')
    
    // hourIndices
    let hi = document.createElement('div')
    hi.classList.add('indexContainer', 'hourIndices')

    let dxPool = new Map()
    for (let hx = 0; hx < this.hourLength; hx++) {
      let d = new Date(startFrame.getFullYear(), startFrame.getMonth(), startFrame.getDate(), startFrame.getHours() + hx)
      let hxd = document.createElement('div')
      hxd.classList.add('hourIndex', 'index')
      hxd.dataset.hour = d.getHours()
      hxd.innerHTML = new Intl.DateTimeFormat(this.locale, config.hourIndexOptions).formatToParts(d).reduce((prev, cur, curIndex) => {
        prev = prev + `<span class="cellTimeIndexParts ${cur.type} seq_${curIndex}">${cur.value}</span>`
        return prev
      }, '')
      hi.appendChild(hxd)

      let id = new Date(d.getFullYear(), d.getMonth(), d.getDate()).valueOf()

      let dx = (dxPool.has(id)) ? dxPool.get(id) : 0
      dxPool.set(id, dx + 1)
    }

    [...dxPool.entries()].sort((a, b) => {
      return a[0] - b[0]
    }).forEach((dd) => {
      let dxd = document.createElement('div')
      dxd.classList.add('dateIndex', 'index')
      dxd.dataset.datetime = dd[0]
      dxd.dataset.length = dd[1]
      dxd.style.gridColumn = 'span ' + dd[1]
      dxd.innerHTML = new Intl.DateTimeFormat(this.locale, config.dateIndexOptions).formatToParts(new Date(dd[0])).reduce((prev, cur, curIndex) => {
        prev = prev + `<span class="cellDateIndexParts ${cur.type} seq_${curIndex}">${cur.value}</span>`
        return prev
      }, '')
      di.appendChild(dxd)
    })
    content.appendChild(di)
    content.appendChild(hi)

    let groupIndex = 0
    for (let [groupName, groupEvents] of groups) {
      if (config.groupBy) {
        let groupTitle = document.createElement('div')
        groupTitle.classList.add('timelineGroupTitle')
        groupTitle.textContent = groupName
        lines.appendChild(groupTitle)
      }

      const stacks = this.stackEvents(groupEvents)

      const visibleStacks = this.limitStacks(stacks, config.maxSlots)
      let i = 0
      for (let stack of visibleStacks) {
        let tl = document.createElement('div')
        tl.classList.add('timeline', 'timeline_' + i++)
        tl.classList.add('timelineGroup_' + groupIndex)
        for (let event of stack) {
          let e = this.library.renderEvent(event, {
            useSymbol: config.useSymbol
          })
          if (event.startDate < sv) e.classList.add('fromPast')
          if (event.endDate > ev) e.classList.add('toFuture')
          e.style.setProperty('--startPosition', (event.startDate <= sv) ? '0%' : Math.round((event.startDate - sv) / frameLength * 10000) / 100 + '%')
          e.style.setProperty('--endPosition', (event.endDate >= ev) ? '0%' : Math.round((ev - event.endDate) / frameLength * 10000) / 100 + '%')
          if (e) tl.appendChild(e)
        }
        lines.appendChild(tl)
      }
      groupIndex++
    }

    content.appendChild(lines)
    if (config.displayLegend) this.library.displayLegend(content, events, {useSymbol: config.useSymbol})
    return dom
  },

})