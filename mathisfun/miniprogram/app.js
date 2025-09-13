// app.js
App({
  globalData:{
    //用户openid
    user_openid: '',
    //用户信息
    userInfo: null,
    //用户汇总数据
    member: {dailyNumbers: 0 },
    //用户选择的是哪一个类别  0:easy 以此类推  4:加法
    chooseType: 0,
    //用户选择年级
    chooseGrade: 1,
    //练习题数
    renum: 1,
    //查询某一信息，记录对应id
    get_id: ""
  },

  onLaunch() {
    if (!wx.cloud) {
      console.error('请使用 2.2.3 或以上的基础库以使用云能力');
    } else {
      wx.cloud.init({
        // env 参数说明：
        //   env 参数决定接下来小程序发起的云开发调用（wx.cloud.xxx）会默认请求到哪个云环境的资源
        //   此处请填入环境 ID, 环境 ID 可打开云控制台查看
        //   如不填则使用默认环境（第一个创建的环境）
        env: 'cloud1-5g77rsxlce59b20c',
        traceUser: true,
      });
    }


    //调用云函数
    wx.cloud.callFunction({
      name: 'get_openid',
      success: res => {
        //获取用户openid
        this.globalData.user_openid = res.result.openid
        //console.log(this.globalData.user_openid)

        //在数据库中查找用户是否已经登录过了
        wx.cloud.database().collection('userInfo').where({
          _openid: res.result.openid
        }).get({
          success: result => {
            this.globalData.userInfo = result.data[0]
          }
        })
        wx.cloud.database().collection('member').where({
          _openid: res.result.openid
        }).get({
          success: result => {
            this.globalData.member = result.data[0]
          }
        })

      }
    })
  },
  

  onShow: function () {
    var that = this;
    var time_now = new Date(Date.parse(new Date())+ 60*60*1000*8).toISOString().substring(0,10)
    //time_now = "2023-10-28"
    wx.cloud.database().collection('record_once').where({
      _openid: that.globalData.user_openid,
      time_re: time_now
    }).get().then(res=>{
      if(res.data.length > 0){
        console.log("今日已练习")
      }
      else {
        console.log("今日还未练习");
        that.globalData.member.dailyNumbers = 0
        wx.cloud.database().collection("member").where({
          _openid: that.globalData.user_openid
        }).update({
          data:{
            dailyNumbers: that.globalData.member.dailyNumbers
          }
        })
      }
      console.log(res.data)
    })
  }
});
