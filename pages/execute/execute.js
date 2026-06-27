const app = getApp()

Page({
  data: {
    box: {},
    cards: [],
    currentCard: null,
    currentIndex: 0,
    displayIndex: 1,
    totalCount: 0,
    progressPercent: 0,
    memberCheckins: [],
    isBoxOpening: false,
    isCardPopping: false,
    cardTypes: ['路线', '提醒', '任务', '备选', '物品'],
    showTempForm: false,
    showAllCards: false,
    tempTitle: '',
    tempDesc: '',
    tempType: '任务'
  },

  onShow() {
    this.loadExecution()
    this.triggerCardPop()
  },

  loadExecution() {
    const box = app.getBox()
    let currentIndex = box.currentIndex

    if (currentIndex < 0 || !box.cards[currentIndex] || box.cards[currentIndex].completed) {
      currentIndex = app.getNextActiveIndex(0)
      box.currentIndex = currentIndex
      app.saveBox(box)
    }

    const completedCount = box.cards.filter((card) => card.completed).length
    const totalCount = box.cards.length
    const currentCard = currentIndex >= 0 ? box.cards[currentIndex] : null
    const displayIndex = currentIndex >= 0 ? currentIndex + 1 : totalCount
    const progressPercent = totalCount ? Math.round((completedCount / totalCount) * 100) : 0
    const memberCheckins = currentCard ? app.getCheckinsForCard(currentCard.id, currentIndex) : []

    this.setData({
      box,
      cards: box.cards,
      currentIndex,
      currentCard,
      displayIndex,
      totalCount,
      progressPercent,
      memberCheckins
    })
  },

  triggerCardPop() {
    this.setData({
      isBoxOpening: false,
      isCardPopping: false
    })

    setTimeout(() => {
      this.setData({
        isBoxOpening: true,
        isCardPopping: true
      })
    }, 20)

    setTimeout(() => {
      this.setData({
        isBoxOpening: false,
        isCardPopping: false
      })
    }, 720)
  },

  checkMeIn() {
    if (!this.data.currentCard) {
      return
    }

    app.setMemberCheckin(this.data.currentCard.id, '我', true)
    this.loadExecution()

    wx.showToast({
      title: '你已完成当前指令',
      icon: 'success'
    })
  },

  remindMembers() {
    const pending = this.data.memberCheckins.filter((member) => !member.done)

    wx.showToast({
      title: pending.length ? '已提醒还没打卡的成员' : '大家都打卡啦',
      icon: 'none'
    })
  },

  nextInstruction() {
    if (!this.data.currentCard) {
      return
    }

    const nextIndex = app.markCardCompleted(this.data.currentIndex)

    if (nextIndex === -1) {
      const box = app.getBox()
      box.status = '已封存'
      app.saveBox(box)

      wx.redirectTo({
        url: '/pages/summary/summary'
      })
      return
    }

    this.loadExecution()
    this.triggerCardPop()
  },

  completeCurrent() {
    this.nextInstruction()
  },

  showTempCardForm() {
    this.setData({
      showTempForm: true,
      tempTitle: '',
      tempDesc: '',
      tempType: '任务'
    })
  },

  cancelTempCard() {
    this.setData({
      showTempForm: false,
      tempTitle: '',
      tempDesc: '',
      tempType: '任务'
    })
  },

  onTempTitleInput(event) {
    this.setData({
      tempTitle: event.detail.value
    })
  },

  onTempDescInput(event) {
    this.setData({
      tempDesc: event.detail.value
    })
  },

  selectTempType(event) {
    this.setData({
      tempType: event.currentTarget.dataset.type
    })
  },

  saveTempCard() {
    const title = this.data.tempTitle.trim()

    if (!title) {
      wx.showToast({
        title: '先写标题',
        icon: 'none'
      })
      return
    }

    const box = app.getBox()
    const tempCard = app.createCard({
      title,
      desc: this.data.tempDesc.trim() || '临时出现的新情况，先接到当前卡片后面。',
      type: this.data.tempType,
      creator: '我',
      likes: 1,
      important: 0,
      discuss: 0
    }, true)

    box.cards.splice(this.data.currentIndex + 1, 0, tempCard)
    app.saveBox(box)

    this.setData({
      showTempForm: false,
      tempTitle: '',
      tempDesc: '',
      tempType: '任务'
    })
    this.loadExecution()

    wx.showToast({
      title: '已插入',
      icon: 'success'
    })
  },

  toggleAllCards() {
    this.setData({
      showAllCards: !this.data.showAllCards
    })
  }
})
