// index.js
const app = getApp()

//生成唯一邀请码
function generateUniqueInviteCode() {
  const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  const codeLength = 6;
  let inviteCode = '';

  // 随机生成6位邀请码
  for (let i = 0; i < codeLength; i++) {
    const randomIndex = Math.floor(Math.random() * characters.length);
    inviteCode += characters[randomIndex];
  }

  // 检查邀请码是否唯一
  if (isInviteCodeUnique(inviteCode)) {
    return inviteCode;
  } else {
    // 如果不唯一，递归重新生成
    return generateUniqueInviteCode();
  }
}
//检查邀请码是否唯一
async function isInviteCodeUnique(inviteCode) {
  try {
    const res = await wx.cloud.database().collection('user_mult').where({
      re_id: inviteCode
    }).get();
    return res.data.length === 0; // 如果返回的数据为空，邀请码是唯一的
  } catch (err) {
    console.error("查询邀请码时发生错误", err);
    return false; // 查询出错时，假定邀请码不唯一
  }
}

Page({
  data: {   
    userInfo: app.globalData.userInfo,
    arrr: 1
    },

  gotodaypractice(){
    wx.navigateTo({
      url: '/pages/daypractice/daypractice',
    })
  },

  gotohurdle(){
    wx.navigateTo({
      url: '/pages/hurdle/hurdle',
    })
  },

  gotomistakes(){
    wx.navigateTo({
      url: '/pages/mistakes/mistakes',
    })
  },

  gotogrouppractice() {
    // 在打开的瞬间就生成房间号（邀请码）并去到房间，且分享后会到一样的画面
    const newInviteCode = generateUniqueInviteCode();
    // 将邀请码存储到云数据库
    wx.cloud.database().collection('user_mult').add({
      data: {
        re_id: newInviteCode
      }
    })
    .then(res => {
      console.log("邀请码已存储到云数据库");
      // 跳转到组队练习页面并传递邀请码
      wx.navigateTo({
        url: '/pages/grouppractice/grouppractice?code=' + newInviteCode + '&role=1',
      });
    })
    .catch(err => {
      console.error("存储邀请码时发生错误", err);
    });
  },

  onLoad(options) {
    this.setData({
      userInfo: app.globalData.userInfo,
      member: app.globalData.member
    })
  },
  
  onShow() {
    console.log(app.globalData.userInfo)
    this.setData({
      userInfo: app.globalData.userInfo,
      member: app.globalData.member
    })
  },

  login() {
    wx.getUserProfile({
      desc: '获取用户信息',
      success: res => {
        // console.log(res.userInfo)
        var user = res.userInfo
        //设置全局用户信息
        app.globalData.userInfo = user
        //设置局部用户信息
        this.setData({
          userInfo: user
        })

        //检查之前是否已经授权登录
        wx.cloud.database().collection('userInfo').where({
          _openid: app.globalData.user_openid
        }).get({
          success: res => {
            //原先没有添加，这里添加
            if (!res.data[0]) {
              //将数据添加到数据库
              wx.cloud.database().collection('userInfo').add({
                data: {
                  avatarUrl: user.avatarUrl,
                  nickName: user.nickName
                },
                success: res => {
                  wx.showToast({
                    title: '登录成功',
                    icon: 'none'
                  })
                }
              })
              wx.cloud.database().collection('member').add({
                data: {
                  _openid: app.globalData.user_openid,
                  totalPoints:0,
                  totalAchievements:0,
                  totalNumbers:0,
                  totalRight:0,
                  totalTime:0,
                  dailyNumbers:0
                }
              })
              wx.cloud.database().collection('record_charge').add({
                data: {
                  _openid: app.globalData.user_openid,
                  success: [false, false, false, false]
                }
              })
              wx.cloud.database().collection('achievement_detail').add({
                data: {
                  _openid: app.globalData.user_openid,
                  get_ch: [false, false, false, false, false, false, false, false, false, false],
                  get_if: [false, false, false, false, false, false, false, false, false, false]
                }
              })
            } else {
              //已经添加过了
              this.setData({
                userInfo: res.data[0]
              })
              
            }
          }
        })
        wx.cloud.database().collection('member').where({
          _openid: app.globalData.user_openid
        })
        .get()
        .then(res=>{
            this.setData({
              member: res.data[0]
            })
            app.globalData.member = this.data.member
          }
        )
        
        app.globalData.userInfo = this.data.userInfo
      }
    })
  }
});
