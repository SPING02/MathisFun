// pages/history/history.js
const app = getApp()
const db=wx.cloud.database()

Page({

  /**
   * 页面的初始数据
   */
  data: {
    history: {}
  },

  handleItemClick(event){
    const dataId = event.currentTarget.dataset.id; // 获取data-id属性的值
    app.globalData.get_id = dataId;
    wx.navigateTo({
      url: '/pages/historyresults/results',
    })
  },

  /**
   * 生命周期函数--监听页面加载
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
        return {...item, type: mapping1[item.type], grade: mapping2[item.grade]};
      });
      this.setData({
        history: updatedArray
      })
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

  }
})