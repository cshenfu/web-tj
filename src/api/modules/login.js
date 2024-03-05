import { publicService } from '@/api/base';
// 登录系统
export async function login(data) {
    return await publicService.post('/web/user/login', data);
}