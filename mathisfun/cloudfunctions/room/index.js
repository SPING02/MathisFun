// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV }) // 使用当前云环境

// 云函数处理确认操作
exports.main = async (event, context) => {
  try {
    // 更新数据库中的确认状态
    await db.collection('user_mult').doc(event.id).update({
      data: {
        confirmed: true
      }
    });

    // 检查是否两个用户都已确认
    const confirmations = await db.collection('user_mult').where({ confirmed: true }).get();
    if (confirmations.data.length >= 2) {
      // 进入下一个页面的逻辑
      // 使用小程序路由功能导航到下一个页面
    }
    return '确认成功';
  } catch (err) {
    return err;
  }
};
