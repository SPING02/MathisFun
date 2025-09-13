// pages/mispractice/mispractice.js
const app = getApp()
const db=wx.cloud.database()

Page({

  /**
   * 页面的初始数据
   */
  data: {
    KeyboardKeys:[1,2,3,4,5,6,7,8,9,'·',0,'<'],
    //当前为第几题
    current: 1,
    //实际在第几题
    currentnum: 0,
    //显示题目内容
    currentProblem: " ",
    //该题目正确答案
    currentAns: 0,
    //用户输入内容
    content:'',
    //题目总内容
    problem: [],
    //总正确答案
    correct:[],
    //练习题数
    prenum: 10,
    //是否正确
    ifcorrect: [],
    //总题数
    totalnum: 10
  },
  keyTap(e){
    let keys=e.currentTarget.dataset.keys,
        content=this.data.content,
        len=content.length;
 
      switch(keys){
        case '·'://点击小数点，（注意输入字符串里的是小数点，但是我界面显示的点不是小数点，是居中的点，在中文输入法下按键盘最左边从上往下数的第二个键，也就是数字键1左边的键可以打出居中的点）
          if (len < 11 && content.indexOf('.') == -1) {//如果字符串里有小数点了，则不能继续输入小数点，且控制最多可输入10个字符串
            if (content.length < 1) {//如果小数点是第一个输入，那么在字符串前面补上一个0，让其变成0.
              content = '0.';
            } else {//如果不是第一个输入小数点，那么直接在字符串里加上小数点
              content += '.';
            }
          }
          break;
        case '<'://如果点击删除键就删除字符串里的最后一个
          content=content.substr(0,content.length-1);
          break;
        default:
          let Index = content.indexOf('.');//小数点在字符串中的位置
          if (Index==-1||len-Index!=3){//这里控制小数点只保留两位
            if (len < 11) {//控制最多可输入10个字符串
              content += keys;
            }
          }
          break
      }
 
      this.setData({ content });
 
  },

  nextProblem: function(){
    var that = this
    //答题结束
    if(this.data.current == this.data.prenum){
      setTimeout(() => {
        wx.showModal({
          title: '重新检测完成！',
          content: '你学会了吗',
          showCancel:false,
          success(res) {
            if (res.confirm) {
              wx.navigateBack({
                delta: 1,
              })
            }
          }
        })
      }, 1000)
      //成就
      db.collection("achievement_detail").where({
        _openid: app.globalData.user_openid
      }).update({
        data:{
          ['get_ch.'+ [5]]: true,
        }
      })
      //积分
      app.globalData.member.totalPoints += 2
      var time0 = new Date(Date.parse(new Date())+ 60*60*1000*8).toISOString();
      var date = time0.substring(0,10) + ' ' +time0.substring(11,16);
      wx.cloud.database().collection('point_detail').add({
        data: {
          content: "重新挑战错题",
          changeTime: date,
          changeNumber: "+2",
          date: db.serverDate()
        }
      })
      db.collection("member").where({
        _openid: app.globalData.user_openid
      }).update({
        data:{
          totalPoints: app.globalData.member.totalPoints
        }
      })
    }
    //下一题
    else{
      that.setData({
        current : that.data.current + 1,
        currentnum: that.data.currentnum + 1        
      })
      var temp0 = that.data.ifcorrect;
      var temp1 = that.data.currentnum;
      while(temp0[temp1] == true)
      {
          that.setData({
            currentnum: that.data.currentnum + 1
          })
          temp1 = temp1 + 1
      }
      var temp3 = this.data.problem[temp1];
      var temp4 = this.data.correct[temp1];
      this.setData({
        content : "",
        currentProblem: temp3,
        currentAns: temp4
      })
    }  
    
  },

  submit(){
    
    let content = this.data.content
    let currentAns = '' + this.data.currentAns
    let second = this.data.second

    if(!content || content == "" || content ==null){//未输入
      wx.showToast({
        icon: "error",
        title: '你还没有输入哦',
        duration:1000
      })
      return
    }
    else{
      if(content == currentAns){ //答对
        wx.showToast({
          icon: "success",
          title: ' 答案正确！',
          duration:1000,
          mask: true
        })
      }
      else{ //错误
        wx.showToast({
          image: "/images/mistake.png" ,
          icon: "error",
          title: ' 答案错误！',
          duration:1000,
          mask: true
        })
      }
      
      this.nextProblem();
    }
  },

  /**
   * 生命周期函数--监听页面加载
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
        problem: res.data[0].list_con,
        correct: res.data[0].list_ans,
        ifcorrect: res.data[0].list_if,
        prenum: res.data[0].num_re - res.data[0].num_co,
        totalnum: res.data[0].num_re
      })
    }).then(res=>{
      var temp0 = that.data.ifcorrect;
      var temp1 = that.data.currentnum;
      while(temp0[temp1] == true)
      {
          that.setData({
            currentnum: that.data.currentnum + 1
          })
          temp1 = temp1 + 1
      }
      var temp3 = this.data.problem[temp1];
      var temp4 = this.data.correct[temp1];
      this.setData({
        currentProblem: temp3,
        currentAns: temp4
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