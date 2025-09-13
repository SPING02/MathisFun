// pages/chargepractice/chargepractice.js
//注意最后页面都要判断是否登录
const app = getApp()
const db=wx.cloud.database()


var timerID; //计时器ID

Page({

  /**
   * Page initial data
   */
  data: {
    
    KeyboardKeys:[1,2,3,4,5,6,7,8,9,'·',0,'<'],
    //当前为第几题
    current: 1,  
    //随机选择第几题
    random: [0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29],
    //题目总内容
    problem: [""],
    //显示题目内容
    currentProblem: " ",
    //该题目正确答案
    currentAns: 0,
    //用户输入内容
    content:'',
    //总正确答案
    correct:[],
    //用户答错题数
    mistake:0,
    //是否失败
    isfalse: false,
    //倒计时总时间
    time_set: 30,
    //倒计时
    second: 30,
    //获得积分
    point: 0
  },
  //显示下一题
  nextProblem: function(){
    var that = this
    //答题结束
    if(this.data.current == 30){
      wx.showModal({
        title: '闯关成功！',
        content: '成功挑战该关卡！恭喜你，你的水平已超过98.35%的同龄人~',
        showCancel:false,
        success(res) {
          if (res.confirm) {
              wx.reLaunch({
                url: '/pages/hurdle/hurdle',
              })
          }
        }
      })

      //判断是否为第一次成功
      db.collection("record_charge").where({
        _openid: app.globalData.user_openid
      }).get().then(res=>{
        var difficulty0 = app.globalData.chooseType
        var before = res.data[0].success[difficulty0]
        if(before == false)//之前未成功
        {
          //用户积分增加
          app.globalData.member.totalPoints += that.data.point
          db.collection("member").where({
            _openid: app.globalData.user_openid
          }).update({
            data:{
              totalPoints: app.globalData.member.totalPoints
            }
          })
          //记录积分增加明细
          var time = new Date(Date.parse(new Date())+ 60*60*1000*8).toISOString();
          var date = time.substring(0,10) + ' ' +time.substring(11,16);
          db.collection('point_detail').add({
            data: {
              content: "闯关成功",
              changeTime: date,
              changeNumber: "+" + that.data.point,
              date: db.serverDate()
            }
          })
          //设置该关卡已完成
          db.collection("record_charge").where({
            _openid: app.globalData.user_openid
          }).update({
            data:{
              [`success.${difficulty0}`]: true
            }
          })
        }
      })
    }
    //下一题
    else{
      var temp0 = this.data.current + 1;
      this.setData({
        current : temp0,        
      })
      var temp1 = this.data.current - 1;
      var temp2 = this.data.random[temp1];
      var temp3 = this.data.problem[temp2];
      var temp4 = this.data.correct[temp2];
      this.setData({
        content : "",
        currentProblem: temp3,
        currentAns: temp4
      })
    }  
    //计时器设置
    clearTimeout(timerID);
    var time_set = this.data.time_set
    this.setData({
      second: time_set
    })
    if(this.data.isfalse == false) this.countdown()
    
    //
  },

  //先判断是否继续
  ifmistake: function () {
    var that = this;
    setTimeout(() => {  //1秒钟后显示下一个
      //错误大于2次
      if(this.data.mistake > 2){
        clearTimeout(timerID);
        if(app.globalData.member.totalPoints >= 100){
          wx.showModal({
            title: '啊哦！你已错误三次',
            content: '是否消耗100积分继续挑战？',
            cancelText: '取消',
            cancelColor: 'red',
            confirmText: '确定',
            confirmColor: 'green',
            success(res) {
              if (res.confirm) {
                var temp0 = that.data.mistake - 1;
                that.setData({
                  mistake : temp0,        
                })
                that.nextProblem();

                //用户积分减少100
                app.globalData.member.totalPoints -= 100

                db.collection("member").where({
                  _openid: app.globalData.user_openid
                }).update({
                  data:{
                    totalPoints: app.globalData.member.totalPoints
                  }
                })

                //记录积分增加明细
                var time = new Date(Date.parse(new Date())+ 60*60*1000*8).toISOString();
                var date = time.substring(0,10) + ' ' +time.substring(11,16);
                wx.cloud.database().collection('point_detail').add({
                  data: {
                    content: "闯关模式继续挑战",
                    changeTime: date,
                    changeNumber: "-100",
                    date: db.serverDate()
                  }
                })

              }
              else if (res.cancel) {
                wx.showModal({
                  title: '闯关失败！',
                  content: 'level up后再来挑战吧~',
                  showCancel:false,
                  success(res) {
                    if (res.confirm) {
                      that.setData({
                        isfalse: true
                      })
                        wx.reLaunch({
                          url: '/pages/hurdle/hurdle',
                        })
                    }
                  }
                })
                return;
              }
            }
          })
        }
        else{
          wx.showModal({
            title: '闯关失败！',
            content: 'level up后再来挑战吧~',
            showCancel:false,
            success(res) {
              if (res.confirm) {
                that.setData({
                  isfalse: true
                })
                  wx.reLaunch({
                    url: '/pages/hurdle/hurdle',
                  })
              }
            }
          })
          return;
        }
      }
      //下一题
      else this.nextProblem();
      
      
    }, 1000) 
    

  },


  countdown: function () {
    var that = this
    var second = this.data.second
    var time_set = this.data.time_set
    if (second == 0) {
      var temp0 = that.data.mistake + 1;
      that.setData({
        mistake : temp0,        
      })
      if(that.data.isfalse == false){
        wx.showToast({
          image: "/images/mistake.png" ,
          icon: "error",
          title: '时间到了哦',
          duration:1000,
          mask: true
        })
        this.ifmistake();
      }
      return
    }
    timerID = setTimeout(function () {
      that.setData({
        second: second - 1
      })
      that.countdown(that)
    }, 1000)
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
  goresult(){
    wx.navigateTo({
      url: '/pages/results/results'
    })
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
        clearTimeout(timerID);
      }
      else{ //错误
        wx.showToast({
          image: "/images/mistake.png" ,
          icon: "error",
          title: ' 答案错误！',
          duration:1000,
          mask: true
        })
        var temp0 = this.data.mistake + 1;
        this.setData({
          mistake : temp0,        
        })
        clearTimeout(timerID);
      }
      
      this.ifmistake();
      
      
    }
  },



  /**
   * Lifecycle function--Called when page load
   */
  onLoad() {
    //打乱题序
    function randArr(arr) {
      for (var i = 0; i < arr.length; i++) {
          var iRand = parseInt(arr.length * Math.random());
          var temp = arr[i];
          arr[i] = arr[iRand];
          arr[iRand] = temp;
      }
      return arr;
    }
    console.log(randArr(this.data.random));
    //读取题目
    wx.cloud.database().collection('problem_charge')
    .where({
      difficulty: app.globalData.chooseType
    })
    .get()
    .then(res=>{
      //console.log(res.data)
      this.setData({
        problem: res.data[0].list_con,
        correct: res.data[0].list_ans,
        time_set: res.data[0].time_set,
        second: res.data[0].time_set,
        point: res.data[0].point_set
      })
      //显示题目
      var temp1 = this.data.current - 1;
      var temp2 = this.data.random[temp1];
      var temp3 = this.data.problem[temp2];
      var temp4 = this.data.correct[temp2];
      this.setData({
        currentProblem: temp3,
        currentAns: temp4
      })
      this.countdown()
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
    clearTimeout(timerID);
  },

  /**
   * Lifecycle function--Called when page unload
   */
  onUnload() {
    clearTimeout(timerID);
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