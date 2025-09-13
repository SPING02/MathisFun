// pages/practise/practise.js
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
    prenum: 20,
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
      url: '/pages/results/results'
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

      db.collection('record_once').add({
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
        app.globalData.member.dailyNumbers += 1
        app.globalData.member.totalNumbers += that.data.prenum
        app.globalData.member.totalRight += that.data.correctnum
        app.globalData.member.totalTime += that.data.second
        if(app.globalData.member.dailyNumbers <= 5)
        {
          app.globalData.member.totalPoints += 20
          //记录积分增加明细
          var time0 = new Date(Date.parse(new Date())+ 60*60*1000*8).toISOString();
          var date = time0.substring(0,10) + ' ' +time0.substring(11,16);
          wx.cloud.database().collection('point_detail').add({
            data: {
              content: "每日练习",
              changeTime: date,
              changeNumber: "+20",
              date: db.serverDate()
            }
          })
        }
        db.collection("member").where({
          _openid: app.globalData.user_openid
        }).update({
          data:{
            dailyNumbers: app.globalData.member.dailyNumbers,
            totalNumbers: app.globalData.member.totalNumbers,
            totalRight: app.globalData.member.totalRight,
            totalTime: app.globalData.member.totalTime,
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

  xiaoshu:function(type, num1, num2) {
    var temp1, temp2, a;
    try {
        // 获取temp1小数点后的长度
        temp1 = num1.toString().split(".")[1].length;
    }
    catch (e) {
        temp1 = 0;
    }
    try {
        // 获取temp2小数点后的长度
        temp2 = num2.toString().split(".")[1].length;
    }
    catch (e) {
        temp2 = 0;
    }
    // Math.max(temp1, temp2) 为了获取temp1和temp2两个值中较大的一个
    // Math.pow(a,b) 表示 a 的 b 次方
    a = Math.pow(10, Math.max(temp1, temp2));
    // 计算的方式是先将所有的小数乘为整数，待加减运算执行完之后再除去对应的 a 的值，将其变为小数输出
    // 先判断执行的方式是否是加法，不是的话则执行减法运算
    return type == "add" ? Math.round(num1 * a + num2 * a) / a : Math.round(num1 * a - num2 * a) / a;
  },
  chengchu:function(type, num1, num2) {
    if(type == "mul"){
      var m = 0, s1 = num1.toString(), s2 = num2.toString();
      try {
              m += s1.split(".")[1].length;
      }
      catch (e) {
      }
      try {
              m += s2.split(".")[1].length;
      }
      catch (e) {
      }
      return Number(s1.replace(".", "")) * Number(s2.replace(".", "")) / Math.pow(10, m);
    }
    else{
      var t1 = 0, t2 = 0, r1, r2;
      try {
              t1 = num1.toString().split(".")[1].length;
      }
      catch (e) {
      }
      try {
              t2 = num2.toString().split(".")[1].length;
      }
      catch (e) {
      }
      {
              r1 = Number(num1.toString().replace(".", ""));
              r2 = Number(num2.toString().replace(".", ""));
      return (r1 / r2) *  Math.pow(10, t2 - t1);
      }
      }
    
  },
  //一年级加法
  oneadd: function() {
    var that = this;
    //读取年级和类型  题数为prenum
    var grade = app.globalData.chooseGrade;
    var type = app.globalData.chooseType;
    //构造随机题目，同时记录对应答案
    const questions = [];
    const answers = [];
    for (let i = 0; i < that.data.prenum; i++) {
      const num1 = Math.floor(Math.random() * 10);
      const num2 = Math.floor(Math.random() * 10);
      const question = `${num1} + ${num2} = `;
      const answer = num1 + num2;
      if(answer >=0 && answer <=10){
        questions.push(`${question}`);
        answers.push(answer);
      }
      else i--;
    }
    this.setData({ 
      problem: questions,
      correct: answers
    });
  },
  //一年级减法
  onesub: function() {
    var that = this;
    //读取年级和类型  题数为prenum
    var grade = app.globalData.chooseGrade;
    var type = app.globalData.chooseType;
    //构造随机题目，同时记录对应答案
    const questions = [];
    const answers = [];
    for (let i = 0; i < that.data.prenum; i++) {
      const num1 = Math.floor(Math.random() * 10);
      const num2 = Math.floor(Math.random() * 10);
      const question = `${num1} - ${num2} = `;
      const answer = num1 - num2;
      if(answer >0 && answer <=10){
        questions.push(`${question}`);
        answers.push(answer);
      }
      else i--;
    }
    this.setData({ 
      problem: questions,
      correct: answers
    });
  },
  //一年级综合
  onezong: function() {
    var that = this;
    //读取年级和类型  题数为prenum
    var grade = app.globalData.chooseGrade;
    var type = app.globalData.chooseType;
    //构造随机题目，同时记录对应答案
    const questions = [];
    const answers = [];
    for (let i = 0; i < that.data.prenum; i++) {
      const num1 = Math.floor(Math.random() * 10);
      const num2 = Math.floor(Math.random() * 10);
      const isAddition = Math.random() > 0.5;
      const question = isAddition ? `${num1} + ${num2} = ` : `${num1} - ${num2} = `;
      const answer = isAddition ? num1 + num2 : num1 - num2;
      if(answer >=0 && answer <=10){
        questions.push(`${question}`);
        answers.push(answer);
      }
      else i--;
    }
    this.setData({ 
      problem: questions,
      correct: answers
    });
  },
  //二年级加法
  twoadd: function() {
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
      const question = `${num1} + ${num2} = `;
      const answer = num1 + num2;
      if(answer >=0){
        questions.push(`${question}`);
        answers.push(answer);
      }
      else i--;
    }
    this.setData({ 
      problem: questions,
      correct: answers
    });
  },
  //二年级减法
  twosub: function() {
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
      const question = `${num1} - ${num2} = `;
      const answer = num1 - num2;
      if(answer >=0){
        questions.push(`${question}`);
        answers.push(answer);
      }
      else i--;
    }
    this.setData({ 
      problem: questions,
      correct: answers
    });
  },
  //二年级综合
  twozong: function() {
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
  },
  //三年级加法
  threeadd: function() {
    var that = this;
    //读取年级和类型  题数为prenum
    var grade = app.globalData.chooseGrade;
    var type = app.globalData.chooseType;
    //构造随机题目，同时记录对应答案
    const questions = [];
    const answers = [];
    for (let i = 0; i < that.data.prenum; i++) {
      const num1 = (Math.random()).toFixed(2);
      const num2 = (Math.random()).toFixed(2);
      const question = `${num1} + ${num2} = `;
      const answer = that.xiaoshu('add',num1,num2);
      if(answer >=0){
        questions.push(`${question}`);
        answers.push(answer);
      }
      else i--;
    }
    this.setData({ 
      problem: questions,
      correct: answers
    });
  },
  //三年级减法
  threesub: function() {
    var that = this;
    //读取年级和类型  题数为prenum
    var grade = app.globalData.chooseGrade;
    var type = app.globalData.chooseType;
    //构造随机题目，同时记录对应答案
    const questions = [];
    const answers = [];
    for (let i = 0; i < that.data.prenum; i++) {
      const num1 = (Math.random()).toFixed(2);
      const num2 = (Math.random()).toFixed(2);
      const question = `${num1} - ${num2} = `;
      const answer = that.xiaoshu('sub',num1,num2);
      if(answer >=0){
        questions.push(`${question}`);
        answers.push(answer);
      }
      else i--;
    }
    this.setData({ 
      problem: questions,
      correct: answers
    });
  },
  //三年级乘法
  threemul: function() {
    var that = this;
    //读取年级和类型  题数为prenum
    var grade = app.globalData.chooseGrade;
    var type = app.globalData.chooseType;
    //构造随机题目，同时记录对应答案
    const questions = [];
    const answers = [];
    for (let i = 0; i < that.data.prenum; i++) {
      const num1 = Math.floor(Math.random() * 100);
      const num2 = Math.floor(Math.random() * 10);
      const question = `${num1} × ${num2} = `;
      const answer = num1 * num2;
      if(answer >=0){
        questions.push(`${question}`);
        answers.push(answer);
      }
      else i--;
    }
    this.setData({ 
      problem: questions,
      correct: answers
    });
  },
  //三年级除法
  threediv: function() {
    var that = this;
    //读取年级和类型  题数为prenum
    var grade = app.globalData.chooseGrade;
    var type = app.globalData.chooseType;
    //构造随机题目，同时记录对应答案
    const questions = [];
    const answers = [];
    for (let i = 0; i < that.data.prenum; i++) {
      const num1 = Math.floor(Math.random() * 10);
      const num2 = Math.floor(Math.random() * 10);
      const num3 = num1 * num2;
      const question = `${num3} ÷ ${num2} = `;
      const answer = num1;
      if(answer >= 0 && num2 != 0){
        questions.push(`${question}`);
        answers.push(answer);
      }
      else i--;
    }
    this.setData({ 
      problem: questions,
      correct: answers
    });
  },
  //三年级综合
  threezong: function() {
    var that = this;
    //读取年级和类型  题数为prenum
    var grade = app.globalData.chooseGrade;
    var type = app.globalData.chooseType;
    //构造随机题目，同时记录对应答案
    const questions = [];
    const answers = [];
    var question = '';
    var answer = 0;
    for (let i = 0; i < that.data.prenum; i++) {
      const isAorS = Math.random() > 0.5;
      const isFirst = Math.random() > 0.5;
      if(isAorS){ //加减法
        const num1 = (Math.random()).toFixed(2);
        const num2 = (Math.random()).toFixed(2);
        question = isFirst ? `${num1} + ${num2} = ` : `${num1} - ${num2} = `;
        answer = isFirst ? that.xiaoshu('add',num1,num2) : that.xiaoshu('sub',num1,num2);
      }
      else if(isFirst){
        const num1 = Math.floor(Math.random() * 100);
        const num2 = Math.floor(Math.random() * 10);
        question = `${num1} × ${num2} = `;
        answer = num1 * num2;
      }
      else{
        const num1 = Math.floor(Math.random() * 10);
        const num2 = Math.ceil(Math.random() * 10);
        const num3 = num1 * num2;
        question = `${num3} ÷ ${num2} = `;
        answer = num1;
      }
      if(answer >=0){
        questions.push(`${question}`);
        answers.push(answer);
      }
      else i--;
    }
    this.setData({ 
      problem: questions,
      correct: answers
    });
  },
  //四年级加法
  fouradd: function() {
    var that = this;
    //读取年级和类型  题数为prenum
    var grade = app.globalData.chooseGrade;
    var type = app.globalData.chooseType;
    //构造随机题目，同时记录对应答案
    const questions = [];
    const answers = [];
    for (let i = 0; i < that.data.prenum; i++) {
      const num1 = (Math.random() * 10).toFixed(2);
      const num2 = (Math.random() * 10).toFixed(2);
      const question = `${num1} + ${num2} = `;
      const answer = that.xiaoshu('add',num1,num2);
      if(answer >=0){
        questions.push(`${question}`);
        answers.push(answer);
      }
      else i--;
    }
    this.setData({ 
      problem: questions,
      correct: answers
    });
  },
  //四年级减法
  foursub: function() {
    var that = this;
    //读取年级和类型  题数为prenum
    var grade = app.globalData.chooseGrade;
    var type = app.globalData.chooseType;
    //构造随机题目，同时记录对应答案
    const questions = [];
    const answers = [];
    for (let i = 0; i < that.data.prenum; i++) {
      const num1 = (Math.random() * 10).toFixed(2);
      const num2 = (Math.random() * 10).toFixed(2);
      const question = `${num1} - ${num2} = `;
      const answer = that.xiaoshu('sub',num1,num2);
      if(answer >=0){
        questions.push(`${question}`);
        answers.push(answer);
      }
      else i--;
    }
    this.setData({ 
      problem: questions,
      correct: answers
    });
  },
  //四年级乘法
  fourmul: function() {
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
      const question = `${num1} × ${num2} = `;
      const answer = num1 * num2;
      if(answer >=0){
        questions.push(`${question}`);
        answers.push(answer);
      }
      else i--;
    }
    this.setData({ 
      problem: questions,
      correct: answers
    });
  },
  //四年级除法
  fourdiv: function() {
    var that = this;
    //读取年级和类型  题数为prenum
    var grade = app.globalData.chooseGrade;
    var type = app.globalData.chooseType;
    //构造随机题目，同时记录对应答案
    const questions = [];
    const answers = [];
    for (let i = 0; i < that.data.prenum; i++) {
      const num1 = Math.floor(Math.random() * 20);
      const num2 = Math.floor(Math.random() * 20);
      const num3 = num1 * num2;
      const question = `${num3} ÷ ${num2} = `;
      const answer = num1;
      if(answer >= 0 && num2 != 0){
        questions.push(`${question}`);
        answers.push(answer);
      }
      else i--;
    }
    this.setData({ 
      problem: questions,
      correct: answers
    });
  },
  //四年级综合
  fourzong: function() {
    var that = this;
    //读取年级和类型  题数为prenum
    var grade = app.globalData.chooseGrade;
    var type = app.globalData.chooseType;
    //构造随机题目，同时记录对应答案
    const questions = [];
    const answers = [];
    var question = '';
    var answer = 0;
    for (let i = 0; i < that.data.prenum; i++) {
      const isAorS = Math.random() > 0.5;
      const isFirst = Math.random() > 0.5;
      if(isAorS){ //加减法
        const num1 = (Math.random() * 10).toFixed(2);
        const num2 = (Math.random() * 10).toFixed(2);
        question = isFirst ? `${num1} + ${num2} = ` : `${num1} - ${num2} = `;
        answer = isFirst ? that.xiaoshu('add',num1,num2) : that.xiaoshu('sub',num1,num2);
      }
      else if(isFirst){
        const num1 = Math.floor(Math.random() * 100);
        const num2 = Math.floor(Math.random() * 100);
        question = `${num1} × ${num2} = `;
        answer = num1 * num2;
      }
      else{
        const num1 = Math.floor(Math.random() * 20);
        const num2 = Math.ceil(Math.random() * 20);
        const num3 = num1 * num2;
        question = `${num3} ÷ ${num2} = `;
        answer = num1;
      }
      if(answer >=0){
        questions.push(`${question}`);
        answers.push(answer);
      }
      else i--;
    }
    this.setData({ 
      problem: questions,
      correct: answers
    });
  },
  //五六年级乘法
  fivemul: function() {
    var that = this;
    //读取年级和类型  题数为prenum
    var grade = app.globalData.chooseGrade;
    var type = app.globalData.chooseType;
    //构造随机题目，同时记录对应答案
    const questions = [];
    const answers = [];
    for (let i = 0; i < that.data.prenum; i++) {
      const num1 = (Math.random() * 10).toFixed(1);
      const num2 = (Math.random() * 10).toFixed(1);
      const question = `${num1} × ${num2} = `;
      const answer = that.chengchu('mul',num1,num2);
      if(answer >=0){
        questions.push(`${question}`);
        answers.push(answer);
      }
      else i--;
    }
    this.setData({ 
      problem: questions,
      correct: answers
    });
  },
  //五六年级除法
  fivediv: function() {
    var that = this;
    //读取年级和类型  题数为prenum
    var grade = app.globalData.chooseGrade;
    var type = app.globalData.chooseType;
    //构造随机题目，同时记录对应答案
    const questions = [];
    const answers = [];
    for (let i = 0; i < that.data.prenum; i++) {
      const num1 = (Math.random() * 10).toFixed(1);
      const num2 = (Math.random() * 10).toFixed(1);
      const num3 = that.chengchu('mul',num1,num2);
      const question = `${num3} ÷ ${num2} = `;
      const answer = Number(num1);
      if(answer >= 0 && num2 != 0){
        questions.push(`${question}`);
        answers.push(answer);
      }
      else i--;
    }
    this.setData({ 
      problem: questions,
      correct: answers
    });
  },
  //五六年级综合
  fivezong: function() {
    var that = this;
    //读取年级和类型  题数为prenum
    var grade = app.globalData.chooseGrade;
    var type = app.globalData.chooseType;
    //构造随机题目，同时记录对应答案
    const questions = [];
    const answers = [];
    var question = '';
    var answer = 0;
    for (let i = 0; i < that.data.prenum; i++) {
      const isAorS = Math.random() > 0.5;
      const isFirst = Math.random() > 0.5;
      if(isAorS){ //加减法
        const num1 = (Math.random() * 10).toFixed(2);
        const num2 = (Math.random() * 10).toFixed(2);
        question = isFirst ? `${num1} + ${num2} = ` : `${num1} - ${num2} = `;
        answer = isFirst ? that.xiaoshu('add',num1,num2) : that.xiaoshu('sub',num1,num2);
      }
      else if(isFirst){
        const num1 = (Math.random() * 10).toFixed(1);
        const num2 = (Math.random() * 10).toFixed(1);
        question = `${num1} × ${num2} = `;
        answer = that.chengchu('mul',num1,num2);
      }
      else{
        const num1 = (Math.random() * 10).toFixed(1);
        const num2 = (Math.random() * 10).toFixed(1);
        const num3 = that.chengchu('mul',num1,num2);
        question = `${num3} ÷ ${num2} = `;
        answer = Number(num1);
      }
      if(answer >=0){
        questions.push(`${question}`);
        answers.push(answer);
      }
      else i--;
    }
    this.setData({ 
      problem: questions,
      correct: answers
    });
  },

  /**
   * Lifecycle function--Called when page load
   */
  onLoad(options) {
    var that = this;
    that.setData({
      prenum: app.globalData.renum
    })
    //读取题目类型，前往不同题目函数,显示题目
    //例如，当为一年级加法时
    if(app.globalData.chooseGrade == 1 && app.globalData.chooseType == 4)
      that.oneadd();
    else if(app.globalData.chooseGrade == 1 && app.globalData.chooseType == 5)
      that.onesub();
    else if(app.globalData.chooseGrade == 1 && app.globalData.chooseType == 8)
      that.onezong();
    else if(app.globalData.chooseGrade == 2 && app.globalData.chooseType == 4)
      that.twoadd();
    else if(app.globalData.chooseGrade == 2 && app.globalData.chooseType == 5)
      that.twosub();
    else if(app.globalData.chooseGrade == 2 && app.globalData.chooseType == 8)
      that.twozong();
    else if(app.globalData.chooseGrade == 3 && app.globalData.chooseType == 4)
      that.threeadd();
    else if(app.globalData.chooseGrade == 3 && app.globalData.chooseType == 5)
      that.threesub();
    else if(app.globalData.chooseGrade == 3 && app.globalData.chooseType == 6)
      that.threemul();
    else if(app.globalData.chooseGrade == 3 && app.globalData.chooseType == 7)
      that.threediv();
    else if(app.globalData.chooseGrade == 3 && app.globalData.chooseType == 8)
      that.threezong();
    else if(app.globalData.chooseGrade >= 4 && app.globalData.chooseType == 4)
      that.fouradd();
    else if(app.globalData.chooseGrade >= 4 && app.globalData.chooseType == 5)
      that.foursub();
    else if(app.globalData.chooseGrade == 4 && app.globalData.chooseType == 6)
      that.fourmul();
    else if(app.globalData.chooseGrade == 4 && app.globalData.chooseType == 7)
      that.fourdiv();
    else if(app.globalData.chooseGrade == 4 && app.globalData.chooseType == 8)
      that.fourzong();
    else if(app.globalData.chooseGrade >=5 && app.globalData.chooseType == 6)
      that.fivemul();
    else if(app.globalData.chooseGrade >=5 && app.globalData.chooseType == 7)
      that.fivediv();
    else if(app.globalData.chooseGrade >=5 && app.globalData.chooseType == 8)
      that.fivezong();
    //显示第一题
    var temp1 = this.data.current - 1;
    var temp2 = this.data.problem[temp1];
    var temp3 = this.data.correct[temp1];
    this.setData({
      currentProblem: temp2,
      currentAns: temp3
    })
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