import { publicService } from '@/api/base';
// 生成文档随机唯一标识
export function uniqueIdentification() {
    return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
}
// 检测场区坐标文件格式是否合格
export async function checkAreaPointData(data) {
    return await publicService.post('/web/project/importPointsExcel', data, { headers: {
        'Content-Type': 'multipart/form-data',
    }});
}
// 检测风机坐标是否在场区范围内(formdata格式文件需要更改header请求头)
export async function checkPointInArea(data) {
    return await publicService.post('/web/project/importDevicePointsExcel', data, { headers: {
        'Content-Type': 'multipart/form-data',
    }});
}
// 保存更新表单数据
export async function saveFormData(data) {
    return await publicService.post('/web/project/saveOrUpdateProject', data);
}