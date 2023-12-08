import { publicService } from '@/api/base';
export async function getToken(data) {
    console.log(data);
    return await publicService.post('/v3/auth/tokens', data);
}