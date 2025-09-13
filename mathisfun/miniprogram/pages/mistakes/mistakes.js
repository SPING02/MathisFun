// pages/correction/correction.js
const app = getApp()
const db=wx.cloud.database()

Page({

  getanswer(event){
    const dataId = event.currentTarget.dataset.id; // 获取data-id属性的值
    app.globalData.get_id = dataId;
    wx.navigateTo({
      url: '/pages/ans/ans'
    })
  },

  getredo(event){
    const dataId = event.currentTarget.dataset.id; // 获取data-id属性的值
    app.globalData.get_id = dataId;
    wx.navigateTo({
      url: '/pages/mispractice/mispractice'
    })
  },

  /**
   * Page initial data
   */
  data: {
    history:{}
  },

  /**
   * Lifecycle function--Called when page load
   */
  onLoad(options) {
    db.collection('record_once').where({
      _openid: app.globalData.user_openid
    }).orderBy('date', 'desc')
    .get()
    .then(res=>{
      this.setData({
        history: res.data
      })
      const mapping1 = {
        4: "加法",
        5: "减法",
        6: "乘法",
        7: "除法",
        8: "综合",
      };
      const mapping2 = {
        1: "一年级",
        2: "二年级",
        3: "三年级",
        4: "四年级",
        5: "五年级",
        6: "六年级"
      };
      const dataArray = this.data.history
      const updatedArray = dataArray.map(item => {
        return {...item, type: mapping1[item.type], grade: mapping2[item.grade], mis: item.num_re - item.num_co};
      });
      this.setData({
        history: updatedArray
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