const app = getApp()

Page({
  data: {
    scenes: [
      {
        icon: '行',
        title: '朋友出游',
        desc: '把买票、集合、路线和吃饭顺成一串。'
      },
      {
        icon: '旅',
        title: '短途旅行',
        desc: '出发前投卡片，路上按当前卡片执行。'
      },
      {
        icon: '聚',
        title: '聚会团建',
        desc: '让安排、提醒和临时变化都有人看见。'
      }
    ]
  },

  goCreate() {
    wx.navigateTo({
      url: '/pages/create/create'
    })
  },

  joinDemo() {
    app.resetDemoBox()
    wx.navigateTo({
      url: '/pages/box/box'
    })
  }
})
