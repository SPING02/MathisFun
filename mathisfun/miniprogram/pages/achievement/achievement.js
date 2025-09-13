// pages/achievement/achievement.js
const app = getApp()
const db=wx.cloud.database()
Page({

  /**
   * 页面的初始数据
   */
  data: {
    totalAchievements: 0,
    list: {},
    if: [true, true, true, true, true, true, true, true, true, true],
    get_ch: [],
    get_if: []
  },

  handleItemClick(event){
    var that = this;
    const index = event.currentTarget.dataset.id; // 获取data-id属性的值
    this.setData({
      [`if[`+ index +`]`]: true,
      [`get_if[`+ index +`]`]: true,
      totalAchievements: this.data.totalAchievements + 1
    })
    app.globalData.member.totalAchievements += 1
    app.globalData.member.totalPoints += 40
    //记录积分增加明细
    var time0 = new Date(Date.parse(new Date())+ 60*60*1000*8).toISOString();
    var date = time0.substring(0,10) + ' ' +time0.substring(11,16);
    wx.cloud.database().collection('point_detail').add({
      data: {
        content: "获得成就",
        changeTime: date,
        changeNumber: "+40",
        date: db.serverDate()
      }
    })
    db.collection("member").where({
      _openid: app.globalData.user_openid
    }).update({
      data:{
        totalAchievements: app.globalData.member.totalAchievements,
        totalPoints: app.globalData.member.totalPoints
      }
    })
    db.collection("achievement_detail").where({
      _openid: app.globalData.user_openid
    }).update({
      data:{
        get_ch: that.data.get_ch,
        get_if: that.data.get_if
      }
    })
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    var that = this;
    this.setData({
      totalAchievements: app.globalData.member.totalAchievements
    })
    db.collection('achievement_total').orderBy('num','asc')
    .get()
    .then(res=>{
      this.setData({
        list: res.data
      })
      db.collection('achievement_detail').where({
        _openid: app.globalData.user_openid
      })
      .get()
      .then(res=>{
        this.setData({
          get_ch: res.data[0].get_ch,
          get_if: res.data[0].get_if
        })
        //判断某些成就是否可获得
        db.collection('member').where({
          _openid: app.globalData.user_openid
        })
        .get()
        .then(res=>{
          if(res.data[0].totalNumbers >= 300) that.setData({[`get_ch[0]`]: true})
          if(res.data[0].totalTime >= 9000) that.setData({[`get_ch[3]`]: true})

          //判断闯关模式成就
          db.collection('record_charge').where({
            _openid: app.globalData.user_openid
          })
          .get()
          .then(res=>{
            if(res.data[0].success[0] == true) that.setData({[`get_ch[6]`]: true})
            if(res.data[0].success[1] == true) that.setData({[`get_ch[7]`]: true})
            if(res.data[0].success[2] == true) that.setData({[`get_ch[8]`]: true})
            if(res.data[0].success[3] == true) that.setData({[`get_ch[9]`]: true})

            //设置if显示
            var temp4 = [];
            for (let i = 0; i < 10; i++)
            {
              var temp1 = that.data.get_ch[i];
              var temp2 = that.data.get_if[i];
              var temp3 = true;
              if(temp1 == true && temp2 == false) temp3 = false;
              temp4.push(temp3);
            }
            that.setData({
              if: temp4
            })
          })

        })
        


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