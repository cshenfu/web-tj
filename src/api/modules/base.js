
import { publicService } from '@/api/base';
//获取全国地址信息

export async function saveFormData(data) {
    return await publicService.get('/web/area/totalArea', data);
}