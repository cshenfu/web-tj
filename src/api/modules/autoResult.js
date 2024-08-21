import { publicService } from '@/api/base';
// 项目风机主要数据
export async function getDeviceData(projectId) {
    return await publicService.get('/web/project/device/' + projectId);
}
// 选定机型发电量表
export async function getPowerList(projectId) {
    return await publicService.get('/web/project/device/powerList/' + projectId);
}
