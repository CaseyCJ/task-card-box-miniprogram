const app = getApp()

Page({
  data: {
    activityName: '周六爬山卡片箱',
    sceneOptions: ['朋友出游', '短途旅行', '聚会', '团建活动', '小组作业'],
    selectedScene: '朋友出游',
    participants: ['我', '小王', '小李', '小佳']
  },

  onNameInput(event) {
    this.setData({
      activityName: event.detail.value
    })
  },

  selectScene(event) {
    this.setData({
      selectedScene: event.currentTarget.dataset.scene
    })
  },

  createBox() {
    const name = this.data.activityName.trim() || '周六爬山卡片箱'

    app.createBox({
      name,
      scene: this.data.selectedScene
    })

    wx.navigateTo({
      url: '/pages/box/box'
    })
  }
})
