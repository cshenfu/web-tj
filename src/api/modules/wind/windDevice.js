import { publicService } from '@/api/base';
// 风机设别分页列表
export async function getWIndDeviceData(data) {
    return await publicService.get('/web/device/list/page',data);
}
//  导入excel文件
export async function importWindDeviceFile(params) {
    return await publicService.post('/web/device/import',params, {__isModifyHeader:true});
    
}
// 创建风机
export async function createWindDevice(data) {
    return await publicService.post('/web/device/create',data)
}

// 风机设备详情
export async function getWindDeviceDetail(id) {
    return publicService.get(`/web/device/detail/${id}`)
}
// 删除风机设备
export async function deleteWindDevice(id) {
    return publicService.del(`/web/device/delete/${id}`)    
}
// 更显设备
export async function updateWindDevice(data) {
    return publicService.put('/web/device/update',data)
}