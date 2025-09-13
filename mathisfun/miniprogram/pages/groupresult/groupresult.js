// pages/result/result.js
const app = getApp()
const db=wx.cloud.database()

Page({

  /**
   * Page initial data
   */
  data: {
    //分数
    score: 0,
    //用时
    time: "",
    //题目列表
    problems: {},
    //用户答案
    answers: [],
    //是否正确
    ifcorrect: [],

    total: {}
  },
  goback(){
    wx.switchTab ({
      url: '/pages/index/index'
    })
  },  


  /**
   * Lifecycle function--Called when page load
   */
  onLoad() {
    var that = this;
    //查找新加入数据
    db.collection('record_mult').where({
      _id: app.globalData.get_id
    })
    .get()
    .then(res=>{
      that.setData({
        problems: res.data[0].list_con,
        answers: res.data[0].list_re,
        score: res.data[0].score,
        time: res.data[0].time_use,
        ifcorrect: res.data[0].list_if
      })
    }).then(res=>{
      const totals = [];
      const problems = that.data.problems;
      const answers = that.data.answers;
      for (let i = 0; i < problems.length; i++) {
        const combinedString = problems[i] + answers[i];
        totals.push(combinedString);
      }
      that.setData({
        total: totals
      })
    })

    //成就
    db.collection("achievement_detail").where({
      _openid: app.globalData.user_openid
    }).update({
      data:{
        ['get_ch.'+ [4]]: true,
      }
    })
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
    wx.reLaunch({
      url: '../index/index'
    })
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