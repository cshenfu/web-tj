// 引入公共服务
import axios from 'axios';
// 错误码对应列表
export const errorCode = {
    '0': '成功',
    '9001': 'ukey 设备未认证',
    '9002': 'ukey 设备未插入',
    '9003': '参数长度有误，超出范围',    
    '9004': '验证用户 PIN 失败',    
    '9005': '输入的参数名称pbData或pbSignature"有误',
    '9008': '写入的 username 大小有误，超出范围',
    '9009': '写入 UserName 失败',
    '9010': '读取 UserName 失败',
    '9017': '参数长度有误，超出范围，或参数不能被 base64 解码',
    '9018': 'ECC 公钥验签失败',
    '9085': '初始化失败',
    '9086': '多次初始化，空间不足',
 }
// 获取序列号
export function getSerialNumber() {
    return  axios.get('http://127.0.0.1:1300/api/GetSerialNumber');
}