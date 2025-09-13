// pages/about/about.js
Page({

  /**
   * 页面的初始数据
   */


  data: {
    statusArr:[false,false,false,false]//4个，这个可根据返回的数据个数进行赋值       
  },

  //事件处理函数
  bindViewTap: function(e) {
  var that = this;
  var idx = e.target.dataset.index;

  var updateStatusArr = that.data.statusArr.slice(0); //复制新数组

  updateStatusArr[idx] = !that.data.statusArr[idx];

  that.setData({      
    'statusArr': updateStatusArr
  });    
  },
  onLoad: function () {  

  },

  

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {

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