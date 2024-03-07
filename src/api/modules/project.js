
import { publicService } from '@/api/base';
// 获取项目列表
export async function getProjectList(data) {
    return await publicService.post('/web/project/list/page', data);
}
// 获取历史版本列表
export async function getHistoryList(data) {
    return await publicService.post('/web/project/history/page', data);
}
// 一键优化
export async function optimize(data) {
    return await publicService.post('/web/project/update/yield-rate', data);
}
// 删除项目
export async function detaleProject (data) {
    return await publicService.del(`/web/project/delete/${data}`);
} 