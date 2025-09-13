// pages/datas/datas.js
const app = getApp()
Page({

  /**
   * 页面的初始数据
   */
  data: {
    totalNumbers: 0,
    totalRight: 0,
    totalTime: 0,

    accuracy: "0%",
    totalTimes: "0秒",
    evenlyTime: "0秒"
  },
  calculate0:function(second){
    var theTime = second
    var minute= 0; // 分
    var hour = 0;//小时
    if(theTime > 60){
      minute= parseInt(theTime / 60);
      theTime = parseInt(theTime % 60);
      if(minute> 60){
        hour = parseInt(minute/ 60);
        minute = parseInt(minute% 60);
      }
    }
    var result= "" + parseInt(theTime) + "秒" 
    if(minute> 0){
      result= "" + parseInt(minute) + "分" + result;
    }
    if(hour > 0){
      result= "" + parseInt(hour) + "小时" + result;
    }
    return result;
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.setData({
      totalNumbers: app.globalData.member.totalNumbers,
      totalRight: app.globalData.member.totalRight,
      totalTime: app.globalData.member.totalTime
    })
    var accuracy = ""
    var totalTimes = ""
    var evenlyTime = ""
    accuracy = (this.data.totalRight / this.data.totalNumbers * 100).toFixed(2) + "%"
    console.log(accuracy)
    totalTimes = this.calculate0(this.data.totalTime)
    console.log(totalTimes)
    evenlyTime = this.calculate0(parseInt(this.data.totalTime/this.data.totalNumbers))
    console.log(evenlyTime)
    this.setData({
      accuracy: accuracy,
      totalTimes: totalTimes,
      evenlyTime: evenlyTime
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