import { publicService } from '@/api/base';
// 用户日志——下载操作
export async function postLogDownload() {
    return await publicService.post('/web/package/downloadLog');
}
// 用户日志——预览操作
export async function postLogPreview() {
    return await publicService.post('/web/package/previewLog');
}
// 用户日志——打印操作
export async function postLogPrint() {
    return await publicService.post('/web/package/printLog');
}
