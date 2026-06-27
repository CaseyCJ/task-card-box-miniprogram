const app = getApp()

Page({
  data: {
    box: {},
    cards: [],
    showAdventureResult: false,
    adventureAdopted: false,
    expandedId: '',
    isShaking: false,
    isGenerating: false
  },

  onShow() {
    this.loadBox()
  },

  loadBox() {
    const box = app.getBox()
    this.setData({
      box,
      cards: box.cards
    })
  },

  saveCards(cards) {
    const box = app.getBox()
    box.cards = cards
    app.saveBox(box)
    this.setData({
      box,
      cards
    })
  },

  toggleStepDetail(event) {
    const id = event.currentTarget.dataset.id
    this.setData({
      expandedId: this.data.expandedId === id ? '' : id
    })
  },

  getAdventureScore(card, index) {
    const text = `${card.title}${card.desc}${card.type}`
    const has = (words) => words.some((word) => text.indexOf(word) >= 0)

    if (has(['集合', '准备', '物品', '雨衣', '充电宝', '买水', '零食', '高铁', '身份证', '票'])) {
      return 10 + index * 0.01
    }

    if (has(['路线', '行程', '第一站', '索道', '上山', '出发', '到达'])) {
      return 30 + index * 0.01
    }

    if (has(['拍照', '合照', '体验', '打卡', '看日出', '游玩'])) {
      return 50 + index * 0.01
    }

    if (has(['吃饭', '徽菜', '收尾', '返程', '备选', '下山后', '回家'])) {
      return 70 + index * 0.01
    }

    return 42 + ((card.title.length + index * 3) % 7)
  },

  shakeAdventureOrder() {
    this.setData({
      isShaking: true,
      isGenerating: true,
      showAdventureResult: false,
      adventureAdopted: false,
      expandedId: ''
    })

    setTimeout(() => {
      const cards = this.data.cards
        .map((card, index) => ({
          card,
          score: this.getAdventureScore(card, index)
        }))
        .sort((a, b) => a.score - b.score)
        .map((item) => item.card)

      this.saveCards(cards)
      this.setData({
        isShaking: false,
        isGenerating: false,
        showAdventureResult: true
      })
    }, 560)
  },

  acceptAdventureOrder() {
    this.setData({
      adventureAdopted: true
    })

    wx.showToast({
      title: '已采用探险路线',
      icon: 'success'
    })
  },

  tweakAdventureOrder() {
    this.setData({
      showAdventureResult: false,
      adventureAdopted: false
    })
  },

  moveUp(event) {
    const index = Number(event.currentTarget.dataset.index)

    if (index <= 0) {
      return
    }

    const cards = this.data.cards.slice()
    const temp = cards[index - 1]
    cards[index - 1] = cards[index]
    cards[index] = temp
    this.saveCards(cards)
  },

  moveDown(event) {
    const index = Number(event.currentTarget.dataset.index)

    if (index >= this.data.cards.length - 1) {
      return
    }

    const cards = this.data.cards.slice()
    const temp = cards[index + 1]
    cards[index + 1] = cards[index]
    cards[index] = temp
    this.saveCards(cards)
  },

  backToBox() {
    const box = app.getBox()
    box.status = '收集中'
    app.saveBox(box)
    wx.navigateBack()
  },

  goExecute() {
    const box = app.getBox()
    box.status = '执行中'
    box.currentIndex = app.getNextActiveIndex(0)
    app.saveBox(box)

    wx.navigateTo({
      url: '/pages/execute/execute'
    })
  }
})
