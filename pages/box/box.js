const app = getApp()

Page({
  data: {
    box: {},
    cards: [],
    memberStats: [],
    memberStatsLine: '',
    headerSummary: '',
    cardTypes: ['路线', '提醒', '任务', '备选', '物品'],
    showAddForm: false,
    showMoreSettings: false,
    expandedId: '',
    isThrowingCard: false,
    isBoxBouncing: false,
    flyCardTitle: '',
    newTitle: '',
    newDesc: '',
    newType: '任务',
    newSuggestTime: '',
    newImportant: false,
    editingId: '',
    editTitle: '',
    editDesc: ''
  },

  onShow() {
    this.loadBox()
  },

  loadBox() {
    const box = app.getBox()
    const cards = box.cards
    const memberStats = app.getCreatorStats()

    this.setData({
      box,
      cards,
      memberStats,
      memberStatsLine: this.buildMemberStatsLine(memberStats),
      headerSummary: `${memberStats.length}人参与｜${cards.length}张卡片｜${box.status || '收集中'}`
    })
  },

  saveCards(cards) {
    const box = app.getBox()
    box.cards = cards
    app.saveBox(box)
    const memberStats = app.getCreatorStats()

    this.setData({
      box,
      cards,
      memberStats,
      memberStatsLine: this.buildMemberStatsLine(memberStats),
      headerSummary: `${memberStats.length}人参与｜${cards.length}张卡片｜${box.status || '收集中'}`
    })
  },

  buildMemberStatsLine(memberStats) {
    return memberStats.map((item) => `${item.name}${item.count}张`).join('｜')
  },

  toggleAddForm() {
    this.setData({
      showAddForm: !this.data.showAddForm
    })
  },

  toggleMoreSettings() {
    this.setData({
      showMoreSettings: !this.data.showMoreSettings
    })
  },

  toggleCardDetail(event) {
    const id = event.currentTarget.dataset.id
    this.setData({
      expandedId: this.data.expandedId === id ? '' : id
    })
  },

  onNewTitleInput(event) {
    this.setData({
      newTitle: event.detail.value
    })
  },

  onNewDescInput(event) {
    this.setData({
      newDesc: event.detail.value
    })
  },

  selectNewType(event) {
    this.setData({
      newType: event.currentTarget.dataset.type
    })
  },

  onNewTimeInput(event) {
    this.setData({
      newSuggestTime: event.detail.value
    })
  },

  toggleImportant() {
    this.setData({
      newImportant: !this.data.newImportant
    })
  },

  addCard() {
    const title = this.data.newTitle.trim()
    const desc = this.data.newDesc.trim()

    if (!title) {
      wx.showToast({
        title: '先写标题',
        icon: 'none'
      })
      return
    }

    const card = app.createCard({
      title,
      desc: desc || '这张卡片先占位，大家可以稍后补充。',
      type: this.data.newType,
      creator: '我',
      likes: 1,
      important: this.data.newImportant ? 1 : 0,
      discuss: 0,
      suggestTime: this.data.newSuggestTime.trim() || '待定',
      importantFlag: this.data.newImportant
    })

    const cards = this.data.cards.concat(card)
    this.setData({
      isThrowingCard: true,
      isBoxBouncing: true,
      flyCardTitle: title
    })
    this.saveCards(cards)
    this.setData({
      newTitle: '',
      newDesc: '',
      newType: '任务',
      newSuggestTime: '',
      newImportant: false,
      showMoreSettings: false,
      showAddForm: false
    })

    setTimeout(() => {
      this.setData({
        isThrowingCard: false,
        isBoxBouncing: false,
        flyCardTitle: ''
      })
    }, 650)

    wx.showToast({
      title: '已投进卡片箱',
      icon: 'success'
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

  reactCard(event) {
    const index = Number(event.currentTarget.dataset.index)
    const action = event.currentTarget.dataset.action
    const cards = this.data.cards.slice()

    if (!cards[index].reactions) {
      cards[index].reactions = {
        want: cards[index].likes || 0,
        important: 0,
        discuss: 0
      }
    }

    cards[index].reactions[action] += 1
    cards[index].likes = cards[index].reactions.want
    this.saveCards(cards)
  },

  likeCard(event) {
    event.currentTarget.dataset.action = 'want'
    this.reactCard(event)
  },

  startEdit(event) {
    const index = Number(event.currentTarget.dataset.index)
    const card = this.data.cards[index]

    this.setData({
      editingId: card.id,
      editTitle: card.title,
      editDesc: card.desc
    })
  },

  onEditTitleInput(event) {
    this.setData({
      editTitle: event.detail.value
    })
  },

  onEditDescInput(event) {
    this.setData({
      editDesc: event.detail.value
    })
  },

  cancelEdit() {
    this.setData({
      editingId: '',
      editTitle: '',
      editDesc: ''
    })
  },

  saveEdit(event) {
    const index = Number(event.currentTarget.dataset.index)
    const title = this.data.editTitle.trim()

    if (!title) {
      wx.showToast({
        title: '标题不能为空',
        icon: 'none'
      })
      return
    }

    const cards = this.data.cards.slice()
    cards[index].title = title
    cards[index].desc = this.data.editDesc.trim() || '这张卡片先占位，大家可以稍后补充。'
    this.saveCards(cards)
    this.cancelEdit()
  },

  deleteCard(event) {
    const index = Number(event.currentTarget.dataset.index)
    const cards = this.data.cards.slice()
    cards.splice(index, 1)
    this.saveCards(cards)
  },

  inviteFriends() {
    wx.showToast({
      title: '已生成邀请文案',
      icon: 'none'
    })
  },

  goConfirm() {
    if (!this.data.cards.length) {
      wx.showToast({
        title: '至少保留一张卡片',
        icon: 'none'
      })
      return
    }

    const box = app.getBox()
    box.status = '一起理顺序中'
    box.currentIndex = 0
    app.saveBox(box)

    wx.navigateTo({
      url: '/pages/confirm/confirm'
    })
  }
})
