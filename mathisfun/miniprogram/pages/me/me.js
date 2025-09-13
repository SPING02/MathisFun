// pages/me/me.js
const app = getApp()
const db=wx.cloud.database()

Page({

  /**
   * 页面的初始数据
   */
  data: {
    imageList:[
      "https://636c-cloud1-5g77rsxlce59b20c-1321527495.tcb.qcloud.la/datas/1.png",
      "https://636c-cloud1-5g77rsxlce59b20c-1321527495.tcb.qcloud.la/datas/2.png",
      "https://636c-cloud1-5g77rsxlce59b20c-1321527495.tcb.qcloud.la/datas/3.png",
      "https://636c-cloud1-5g77rsxlce59b20c-1321527495.tcb.qcloud.la/datas/4.png"
    ],
    userInfo: null,
    member: null
  },

  login() {
    wx.getUserProfile({
      desc: '获取用户信息',
      success: res => {
        // console.log(res.userInfo)
        var user = res.userInfo
        //设置全局用户信息
        app.globalData.userInfo = user
        //设置局部用户信息
        this.setData({
          userInfo: user
        })

        //检查之前是否已经授权登录
        wx.cloud.database().collection('userInfo').where({
          _openid: app.globalData.user_openid
        }).get({
          success: res => {
            //原先没有添加，这里添加
            if (!res.data[0]) {
              //将数据添加到数据库
              wx.cloud.database().collection('userInfo').add({
                data: {
                  avatarUrl: user.avatarUrl,
                  nickName: user.nickName
                },
                success: res => {
                  wx.showToast({
                    title: '登录成功',
                    icon: 'none'
                  })
                }
              })
              wx.cloud.database().collection('member').add({
                data: {
                  _openid: app.globalData.user_openid,
                  totalPoints:0,
                  totalAchievements:0,
                  totalNumbers:0,
                  totalRight:0,
                  totalTime:0,
                  dailyNumbers:0
                }
              })
              wx.cloud.database().collection('record_charge').add({
                data: {
                  _openid: app.globalData.user_openid,
                  success: [false, false, false, false]
                }
              })
              wx.cloud.database().collection('achievement_detail').add({
                data: {
                  _openid: app.globalData.user_openid,
                  get_ch: [false, false, false, false, false, false, false, false, false, false],
                  get_if: [false, false, false, false, false, false, false, false, false, false]
                }
              })
            } else {
              //已经添加过了
              this.setData({
                userInfo: res.data[0]
              })
            
            }
          }
        })
        wx.cloud.database().collection('member').where({
          _openid: app.globalData.user_openid
        })
        .get()
        .then(res=>{
            this.setData({
              member: res.data[0]
            })
            app.globalData.member = this.data.member
          }
        )
        
        app.globalData.userInfo = this.data.userInfo
      }
    })
  },


  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.setData({
      userInfo: app.globalData.userInfo,
      member: app.globalData.member
    })
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {

  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    this.setData({
      userInfo: app.globalData.userInfo,
      member: app.globalData.member
    })
  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide() {

  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() {

  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh() {

  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom() {

  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {

  },

  gotohistory(){
    wx.navigateTo({
      url: '/pages/history/history',
    })
  },

  gotoachievement(){
    wx.navigateTo({
      url: '/pages/achievement/achievement',
    })
  },

  gotopoint(){
    wx.navigateTo({
      url: '/pages/point/point',
    })
  },

  gotodatas(){
    wx.navigateTo({
      url: '/pages/datas/datas',
    })
  },

  gotocontact(){
    wx.navigateTo({
      url: '/pages/contact/contact',
    })
  },

  gotoabout(){
    wx.navigateTo({
      url: '/pages/about/about',
    })
  }
})

