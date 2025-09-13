// pages/ans/ans.js
const app = getApp()
const db=wx.cloud.database()
Page({

  /**
   * Page initial data
   */
  data: {
    //题目列表
    problems: {},
    //是否正确
    ifcorrect: [],
    //答案
    answers: [],

    total: {}
  },

  goback(){
    wx.navigateBack({
      delta: 1,
    })
  },  

  /**
   * Lifecycle function--Called when page load
   */
  onLoad(options) {
    var that = this;
    //查找新加入数据
    db.collection('record_once').where({
      _id: app.globalData.get_id
    })
    .get()
    .then(res=>{
      that.setData({
        problems: res.data[0].list_con,
        answers: res.data[0].list_ans,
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