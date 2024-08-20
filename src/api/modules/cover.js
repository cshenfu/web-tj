import { publicService } from '@/api/base';
// 获取报告封面列表
export async function getSimpleCapacityList(userId) {
    return await publicService.get(`/web/project/home/page/${userId}`);
}
// 获取首页项目列表是否发起调整检查操作
export async function getProjectListIsCheck(userId) {
    return await publicService.get(`/web/project/check/isMakeAdjust/${userId}`);
}