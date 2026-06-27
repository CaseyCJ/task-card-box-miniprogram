const DEFAULT_PARTICIPANTS = ['我', '小王', '小李', '小佳']

const DEFAULT_CARDS = [
  {
    title: '买水和零食',
    desc: '集合前买好水、巧克力和一点路上能分着吃的小零食。',
    type: '任务',
    creator: '我',
    likes: 3,
    important: 2,
    discuss: 3,
    suggestTime: '出发前',
    importantFlag: true
  },
  {
    title: '第一站坐云谷索道上山',
    desc: '减少一开始的体力消耗，把精力留给山上路线。',
    type: '路线',
    creator: '小王',
    likes: 4,
    important: 1,
    discuss: 1,
    suggestTime: '上午',
    importantFlag: false
  },
  {
    title: '带雨衣和充电宝',
    desc: '山上天气变化快，手机也容易没电。',
    type: '物品',
    creator: '小李',
    likes: 2,
    important: 3,
    discuss: 0,
    suggestTime: '出发前',
    importantFlag: true
  },
  {
    title: '到山顶后拍合照',
    desc: '如果天气好，就在视野最开阔的位置拍合照。',
    type: '提醒',
    creator: '小李',
    likes: 3,
    important: 1,
    discuss: 2,
    suggestTime: '山顶',
    importantFlag: false
  },
  {
    title: '下山后吃徽菜',
    desc: '提前找一家离返程交通比较近的店。',
    type: '备选',
    creator: '我',
    likes: 2,
    important: 1,
    discuss: 1,
    suggestTime: '下山后',
    importantFlag: false
  }
]

const TYPE_KEYS = {
  路线: 'route',
  提醒: 'notice',
  任务: 'task',
  备选: 'backup',
  物品: 'item'
}

function clone(value) {
  return JSON.parse(JSON.stringify(value))
}

function buildCard(card, index, isTemp) {
  const type = card.type || '任务'
  const wantCount = Number(card.want || card.likes || 0)

  return {
    id: card.id || `card_${Date.now()}_${index}`,
    title: card.title || '新的卡片',
    desc: card.desc || '先把这件事记下来，之后再补充细节。',
    type,
    typeKey: TYPE_KEYS[type] || 'task',
    creator: card.creator || '我',
    likes: wantCount,
    reactions: {
      want: wantCount,
      important: Number(card.important || (card.reactions && card.reactions.important) || 0),
      discuss: Number(card.discuss || (card.reactions && card.reactions.discuss) || 0)
    },
    suggestTime: card.suggestTime || '待定',
    importantFlag: Boolean(card.importantFlag),
    completed: Boolean(card.completed),
    isTemp: Boolean(isTemp || card.isTemp),
    completedOrder: card.completedOrder || 0
  }
}

App({
  globalData: {
    box: null,
    nextCardId: 100,
    completedOrderCounter: 0
  },

  onLaunch() {
    this.resetDemoBox()
  },

  resetDemoBox() {
    this.globalData.nextCardId = 100
    this.globalData.completedOrderCounter = 0

    const box = {
      name: '周六爬山卡片箱',
      subtitle: '把大家的操心，装进一只活动指令箱',
      code: 'BOX2026',
      scene: '朋友出游',
      participants: clone(DEFAULT_PARTICIPANTS),
      status: '收集中',
      currentIndex: 0,
      checkins: {},
      cards: DEFAULT_CARDS.map((card, index) => buildCard(card, index, false))
    }

    this.globalData.box = box
    return box
  },

  createBox(options) {
    const box = this.resetDemoBox()
    box.name = options.name || '周六爬山卡片箱'
    box.scene = options.scene || '朋友出游'
    box.status = '收集中'
    return box
  },

  getBox() {
    if (!this.globalData.box) {
      return this.resetDemoBox()
    }

    return this.globalData.box
  },

  saveBox(box) {
    this.globalData.box = box
  },

  createCard(card, isTemp) {
    const id = `card_${this.globalData.nextCardId}`
    this.globalData.nextCardId += 1
    return buildCard(Object.assign({}, card, { id }), this.globalData.nextCardId, isTemp)
  },

  getNextActiveIndex(fromIndex) {
    const box = this.getBox()
    const start = typeof fromIndex === 'number' ? fromIndex : 0

    for (let i = start; i < box.cards.length; i += 1) {
      if (!box.cards[i].completed) {
        return i
      }
    }

    return -1
  },

  markCardCompleted(index) {
    const box = this.getBox()

    if (!box.cards[index]) {
      return -1
    }

    this.globalData.completedOrderCounter += 1
    box.cards[index].completed = true
    box.cards[index].completedOrder = this.globalData.completedOrderCounter
    box.currentIndex = this.getNextActiveIndex(index + 1)
    this.saveBox(box)

    return box.currentIndex
  },

  getCheckinsForCard(cardId, cardIndex) {
    const box = this.getBox()

    if (!box.checkins) {
      box.checkins = {}
    }

    if (!box.checkins[cardId]) {
      box.checkins[cardId] = box.participants.map((name, index) => ({
        name,
        done: name !== '我' && (cardIndex + index) % 2 === 0
      }))
      this.saveBox(box)
    }

    return box.checkins[cardId]
  },

  setMemberCheckin(cardId, memberName, done) {
    const box = this.getBox()

    if (!box.checkins || !box.checkins[cardId]) {
      return
    }

    box.checkins[cardId] = box.checkins[cardId].map((member) => {
      if (member.name === memberName) {
        return Object.assign({}, member, { done })
      }

      return member
    })
    this.saveBox(box)
  },

  getCreatorStats() {
    const box = this.getBox()
    const statsMap = {}

    box.cards.forEach((card) => {
      statsMap[card.creator] = (statsMap[card.creator] || 0) + 1
    })

    return Object.keys(statsMap).map((name) => ({
      name,
      count: statsMap[name]
    }))
  },

  buildSummaryText() {
    const box = this.getBox()
    const completedCards = box.cards
      .filter((card) => card.completed)
      .sort((a, b) => a.completedOrder - b.completedOrder)
    const lines = completedCards.map((card, index) => `${index + 1}. ${card.title}`)

    return `${box.name}活动总结：\n本次共投递 ${box.cards.length} 张指令卡，已完成 ${completedCards.length} 张，参与 ${box.participants.length} 人。\n大家按照卡片箱吐出的当前指令一路打卡完成。\n执行顺序：\n\n${lines.join('\n')}`
  }
})
