import { publicService } from '@/api/base';
// 根据用户信息查询服务是否生效
export async function checkPackageEffective(data) {
    return await publicService.post('/web/package/checkPackageEffectiveByUserId', data);
}