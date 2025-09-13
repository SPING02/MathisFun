// pages/match/match.js
const app = getApp()
const db=wx.cloud.database()

var timerID; //计时器ID

Page({

  /**
   * Page initial data
   */
  data: {
    KeyboardKeys:[1,2,3,4,5,6,7,8,9,'·',0,'<'],
    userInfo2:{
      avatarUrl:"https://c-ssl.duitang.com/uploads/item/201904/22/20190422011520_dpash.thumb.1000_0.jpg",
      nickName:"水里的鱼"
    },
    //当前为第几题
    current: 1,  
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
    //练习用时
    second: 0,
    //练习题数
    prenum: 25,
    //分数
    score: 0,
    //答对题数
    correctnum: 0,
    //每一题是否正确列表
    list_if: [],
    //用户总输入答案，
    list_re: []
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
      url: '/pages/groupresult/groupresult'
    })
  },
  nextProblem:function () {
    var that = this
    //答题结束
    if(this.data.current == this.data.prenum){
      clearInterval(timerID);
      //如果全对或全错成就设置
      if(this.data.correctnum == this.data.prenum){
        db.collection("achievement_detail").where({
          _openid: app.globalData.user_openid
        }).update({
          data:{
            ['get_ch.'+ [1]]: true,
          }
        })
      }
      else if(this.data.correctnum == 0){
        db.collection("achievement_detail").where({
          _openid: app.globalData.user_openid
        }).update({
          data:{
            ['get_ch.'+ [2]]: true
          }
        })
      }


      //
      var theTime = that.data.second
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

      db.collection('record_mult').add({
        data: {
          time_re: new Date(Date.parse(new Date())+ 60*60*1000*8).toISOString().substring(0,10),
          date: db.serverDate(),
          score: parseInt(that.data.correctnum / that.data.prenum * 100),
          time_use: result,
          num_re: that.data.prenum,
          num_co: that.data.correctnum,
          grade: app.globalData.chooseGrade,
          type: app.globalData.chooseType,
          list_con: that.data.problem,
          list_re: that.data.list_re,
          list_ans: that.data.correct,
          list_if: that.data.list_if
        },
      }).then(res=>{
        console.log(res)
        app.globalData.get_id = res._id
        app.globalData.member.totalPoints += 30
          //记录积分增加明细
          var time0 = new Date(Date.parse(new Date())+ 60*60*1000*8).toISOString();
          var date = time0.substring(0,10) + ' ' +time0.substring(11,16);
          wx.cloud.database().collection('point_detail').add({
            data: {
              content: "小组练习",
              changeTime: date,
              changeNumber: "+30",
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
      }).then(res=>{
        that.goresult();
      })
    }
    //下一题
    else{
      var temp0 = this.data.current + 1;
      this.setData({
        current : temp0,        
      })
      var temp1 = this.data.current - 1;
      var temp2 = this.data.problem[temp1];
      var temp3 = this.data.correct[temp1];
      this.setData({
        content : "",
        currentProblem: temp2,
        currentAns: temp3
      })
    }
  },
  submit:function () {
    var that = this
    let content = this.data.content
    let currentAns = '' + this.data.currentAns
    let second = this.data.second
    var current = this.data.current - 1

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
        that.setData({
          [`list_if.${current}`] : true,
          correctnum : that.data.correctnum + 1,
          [`list_re.${current}`] : that.data.content
        })
      }
      else{ //错误
        that.setData({
          [`list_if.${current}`] : false,
          [`list_re.${current}`] : that.data.content
        })
      }
      this.nextProblem();
    }
  },
  //一年级加法， //未修改，抄的随机生成加减法
  oneadd: function() {
    var that = this;
    //读取年级和类型  题数为prenum
    var grade = app.globalData.chooseGrade;
    var type = app.globalData.chooseType;
    //构造随机题目，同时记录对应答案
    const questions = [];
    const answers = [];
    for (let i = 0; i < that.data.prenum; i++) {
      const num1 = Math.floor(Math.random() * 100);
      const num2 = Math.floor(Math.random() * 100);
      const isAddition = Math.random() > 0.5;
      const question = isAddition ? `${num1} + ${num2} = ` : `${num1} - ${num2} = `;
      const answer = isAddition ? num1 + num2 : num1 - num2;
      if(answer >=0 && answer <=100){
        questions.push(`${question}`);
        answers.push(answer);
      }
      else i--;
    }
    this.setData({ 
      problem: questions,
      correct: answers
    });
    //显示第一题
    var temp1 = this.data.current - 1;
    var temp2 = this.data.problem[temp1];
    var temp3 = this.data.correct[temp1];
    this.setData({
      currentProblem: temp2,
      currentAns: temp3
    })
  },


  /**
   * Lifecycle function--Called when page load
   */
  onLoad(options) {
    console.log(options)
    this.setData({
      userInfo2:{
        avatarUrl:options.avatarUrl,
        nickName:options.nickName
      },
      userInfo:wx.getStorageSync('user')
    })

    //练习部分
    var that = this;
    that.setData({
      prenum: this.data.prenum
    })
    //读取题目类型，前往不同题目函数,显示题目
    //例如，当为一年级加法时
    //if(app.globalData.chooseGrade == 1 && app.globalData.chooseType == 4)
      that.oneadd();
    //开始计时
    timerID = setInterval(function(){
      var second = that.data.second
      that.setData({
        second : second + 1
      })
    }, 1000)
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