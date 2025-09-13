// pages/daily/daily.js
const app = getApp();

Page({

  /**
   * Page initial data
   */
  data: {
    num: 10,
    array: ['一年级', '二年级', '三年级', '四年级','五年级','六年级'],
    index: 0
  },
  bindPickerChange: function (e) {
    this.setData({
      index: e.detail.value
    })
  },
  startpractise4(){
    app.globalData.chooseType = 4
    var temp = parseInt(this.data.index) + 1
    app.globalData.chooseGrade = temp
    app.globalData.renum = this.data.num
    wx.navigateTo({
      url: '/pages/practice/practice'
    })
  },
  startpractise5(){
    app.globalData.chooseType = 5
    var temp = parseInt(this.data.index) + 1
    app.globalData.chooseGrade = temp
    app.globalData.renum = this.data.num
    wx.navigateTo({
      url: '/pages/practice/practice'
    })
  },
  startpractise6(){
    app.globalData.chooseType = 6
    var temp = parseInt(this.data.index) + 1
    app.globalData.chooseGrade = temp
    app.globalData.renum = this.data.num
    wx.navigateTo({
      url: '/pages/practice/practice'
    })
  },
  startpractise7(){
    app.globalData.chooseType = 7
    var temp = parseInt(this.data.index) + 1
    app.globalData.chooseGrade = temp
    app.globalData.renum = this.data.num
    wx.navigateTo({
      url: '/pages/practice/practice'
    })
  },
  startpractise8(){
    app.globalData.chooseType = 8
    var temp = parseInt(this.data.index) + 1
    app.globalData.chooseGrade = temp
    app.globalData.renum = this.data.num
    wx.navigateTo({
      url: '/pages/practice/practice'
    })
  },

  /*题数选择器*/
  //检查输入数量
  checkNum: function () {
    var that = this
    var num = that.data.num
    if (num <= 0 || num > 50 || num == "") {
      wx.showToast({
        title: '输入超出范围',
        icon: 'none'
      })
      that.setData({
        num: 10
      })
    }
  },
  //获取输入数量
  getInputNum: function (res) {
    var that = this
    var num = res.detail.value
    that.setData({
      num: parseInt(num)
    })
    that.checkNum();
  },
  //计算数量
  countNum: function (res) {
    var that = this
    var type = res.currentTarget.dataset.type
    var num = that.data.num
    if (type == 1) {
      if (num > 1) {
        that.setData({
          num: parseInt(num - 10)
        })
      }
    }
    if (type == 2) {
      if (num < 100) {
        that.setData({
          num: parseInt(num + 10)
        })
      }
    }
    that.checkNum();
  },

  /**
   * Lifecycle function--Called when page load
   */
  onLoad(options) {

  },

  /**
   * Lifecycle function--Called when page is initially rendered
   */
  onReady() {

  },

  /**
   * Lifecycle function--Called when page show
   */
  onShow() {

  },

  /**
   * Lifecycle function--Called when page hide
   */
  onHide() {

  },

  /**
   * Lifecycle function--Called when page unload
   */
  onUnload() {

  },

  /**
   * Page event handler function--Called when user drop down
   */
  onPullDownRefresh() {

  },

  /**
   * Called when page reach bottom
   */
  onReachBottom() {

  },

  /**
   * Called when user click on the top right corner to share
   */
  onShareAppMessage() {

  }
})