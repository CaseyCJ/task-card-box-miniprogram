const app = getApp()

Page({
  data: {
    box: {},
    completedCards: [],
    totalCount: 0,
    completedCount: 0,
    tempCount: 0,
    participantCount: 0,
    summaryLine: '',
    bestWorryKing: '',
    activeChecker: '',
    hotDiscussionCard: '',
    expandedId: ''
  },

  onShow() {
    const box = app.getBox()
    const completedCards = box.cards
      .filter((card) => card.completed)
      .sort((a, b) => a.completedOrder - b.completedOrder)
    const creatorStats = app.getCreatorStats().sort((a, b) => {
      if (b.count !== a.count) {
        return b.count - a.count
      }

      if (a.name === '我') {
        return -1
      }

      if (b.name === '我') {
        return 1
      }

      return 0
    })
    const bestCreator = creatorStats[0] || { name: '我', count: 0 }
    const discussionCard = box.cards
      .slice()
      .sort((a, b) => {
        const bCount = b.reactions ? b.reactions.discuss : 0
        const aCount = a.reactions ? a.reactions.discuss : 0
        return bCount - aCount
      })[0]

    this.setData({
      box,
      completedCards,
      totalCount: box.cards.length,
      completedCount: completedCards.length,
      tempCount: box.cards.filter((card) => card.isTemp).length,
      participantCount: box.participants.length,
      summaryLine: `这次活动完成了 ${completedCards.length} 张指令卡`,
      bestWorryKing: bestCreator.name,
      activeChecker: '小王',
      hotDiscussionCard: discussionCard ? discussionCard.title : '买水和零食'
    })
  },

  toggleCompletedDetail(event) {
    const id = event.currentTarget.dataset.id
    this.setData({
      expandedId: this.data.expandedId === id ? '' : id
    })
  },

  copySummary() {
    wx.setClipboardData({
      data: app.buildSummaryText(),
      success() {
        wx.showToast({
          title: '已复制总结',
          icon: 'success'
        })
      }
    })
  },

  backHome() {
    wx.reLaunch({
      url: '/pages/index/index'
    })
  }
})
