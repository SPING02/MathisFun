// pages/level/level.js
const app = getApp();
const db=wx.cloud.database();

Page({

  /**
   * Page initial data
   */
  
  data: {
    disable1: false,
    disable2: true,
    disable3: true,
    disable4: true,
    one: false, //前三关是否解锁
    two: false,
    three: false,
    showModal: false
  },
  getpractise1(){
    app.globalData.chooseType = 0
    wx.navigateTo({
      url: '/pages/chargepractice/chargepractice'
    })
  },
  getpractise2(){
    app.globalData.chooseType = 1
    wx.navigateTo({
      url: '/pages/chargepractice/chargepractice'
    })
  },
  getpractise3(){
    app.globalData.chooseType = 2
    wx.navigateTo({
      url: '/pages/chargepractice/chargepractice'
    })
  },
  getpractise4(){
    app.globalData.chooseType = 3
    wx.navigateTo({
      url: '/pages/chargepractice/chargepractice'
    })
  },
  /**
   * Lifecycle function--Called when page load
   */
  onLoad(options) {

    var that = this
    db.collection("record_charge").where({
      _openid: app.globalData.user_openid
    }).get().then(res=>{
      that.setData({
        one: res.data[0].success[0],
        two: res.data[0].success[1],
        three: res.data[0].success[2],
      })
      if(that.data.one == true) that.setData({
        disable2: false
      })
      if(that.data.two == true) that.setData({
        disable3: false
      })
      if(that.data.three == true) that.setData({
        disable4: false
      })
    })

    
  },

  /**
   * 弹窗
   */
  showDialogBtn: function () {
    this.setData({
      showModal: true
    })
  },
  /**
   * 弹出框蒙层截断touchmove事件
   */
  preventTouchMove: function () {
  },
  /**
   * 隐藏模态对话框
   */
  hideModal: function () {
    this.setData({
      showModal: false
    });
  },
  /**
   * 对话框取消按钮点击事件
   */
  onCancel: function () {
    this.hideModal();
  },
  /**
   * 对话框确认按钮点击事件
   */
  onConfirm: function () {
    this.hideModal();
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