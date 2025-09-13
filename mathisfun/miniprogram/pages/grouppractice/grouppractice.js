// pages/grouppractice/grouppractice.js
const app = getApp();
const userInfo = app.globalData.userInfo;

Page({

  /**
   * Page initial data
   */
  data: {
    user1IsReady: false, // 用户1的准备状态
    user2IsReady: false, // 用户2的准备状态
    userInfo2:null,
  },
  /*邀请好友操作，失败，点击邀请好友，成功发送之后，会跳转到不是原本的页面，问题应该出在index那里的newInviteCode和这里的newInviteCode 以及userid至少一个除了问题，所以要把他们变成全局变量，再在onload中拿去，再调用。可以在页面中先显示invitation code和 userid，之后进行一轮操作看看情况。
   // 邀请好友的操作
   inviteFriend: function () {
    const newInviteCode = app.globalData.newInviteCode;; // 获取邀请码
    const userId = app.globalData.user_openid; // 获取用户ID
    // 触发分享操作
    wx.shareAppMessage({
      title: '邀请好友', // 分享的标题
      url: '/pages/grouppractice/grouppractice?code=' + newInviteCode
      success: function (res) {
        // 分享成功后的操作
        console.log('分享成功', res);
      },
      fail: function (res) {
        // 分享失败后的操作
        console.log('分享失败', res);
      }
    });
  },
  */

  // 用户1点击准备按钮
  user1Ready: function() {
    this.setData({
      user1IsReady: true,
    });
    this.checkBothReady();
  },
  // 用户2点击准备按钮
  user2Ready: function() {
    this.setData({
      user2IsReady: true,
    });
    this.checkBothReady();
  },
  // 检查双方是否都已准备好，如果是，激活开始按钮
  checkBothReady: function() {
    if (this.data.user1IsReady && this.data.user2IsReady) {
      this.setData({
        bothReady: true, // 双方都准备好，激活开始按钮
      });
    }
  },
  // 开始按钮的点击事件
  startGame: function() {
    // 在双方都已准备好的情况下执行游戏开始的逻辑
    wx.navigateTo({
      url: `/pages/match/match?avatarUrl=${this.data.userInfo2.avatarUrl}&nickName=${this.data.userInfo2.nickName}`,
    });
  },

  // 点击邀请好友的逻辑
  yaq(){
    wx.cloud.database().collection('userInfoTwo').where({
      userid:'11',
    }).get().then((res)=>{
      console.log(res.data)
      setTimeout(()=>{
        this.setData({
          userInfo2:res.data[0]
        })
      }
      ,3000)
    })
  },

  /**
   * Lifecycle function--Called when page load
   */
  onLoad(options) {
    const newInviteCode = options.code;
    // 将 code 存储在页面数据中，以供后续使用
    this.setData({
      newInviteCode: newInviteCode,
    });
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
    //第一位用户
    console.log(app.globalData.userInfo)
    this.setData({
      userInfo: app.globalData.userInfo
    })
    //第二位用户
    console.log(app.globalData.userInfo)
    this.setData({
      userInfo2:wx.getStorageSync("user")
    })
    console.log(this.data.userInfo2)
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
  onShareAppMessage(options) {
    if( options.from === 'button'){
      console.log("分享成功")
      const promise = new Promise(resolve => {
          resolve({
            title: '转发信息',
            path:`/pages/grouppractice/grouppractice?userid=${"11"}`,
          })
      })
      return {
        promise
      }
    }
  }
})