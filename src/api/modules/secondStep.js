import { publicService } from '@/api/base';
// 校验测风塔文件数据
export async function checkWindTowerFileData(data) {
    return await publicService.post('/web/project/checkWindFileData', data,{__isModifyHeader:true});
}