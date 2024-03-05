import { publicService } from '@/api/base';
export async function login(data) {
    return await publicService.post('/web/user/login', data);
}