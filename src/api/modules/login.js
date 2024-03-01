import { publicService } from '@/api/base';
// 登录系统
export async function login(data) {
    return await publicService.post('/web/user/login', data);
}
// 刷新token
export async function refreshToken(params) {
    let tokenData = await publicService.get('/web/user/refresh-token', params);
 
}