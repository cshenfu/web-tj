import { gisService } from '@/api/base';
// gis接口传地形图文件地址创建任务
export async function extractCreateTask(data) {
    return await gisService.post('/whln-cad-service/map/extract', data);
}
// gis接口查看任务进度状态
export async function extractTaskStatus(taskId) {
    return await gisService.get('/whln-cad-service/map/task/' + taskId);
}
// gis接口请求线上geojson数据
export async function extractGeojson(path) {
    return await gisService.get('/data/whln-cad-service/' + path, {}, {
        headers: {
            'User-Agent': 'Apifox/1.0.0 (https://apifox.com)',
            'Accept': '*/*',
            'Host': 'gis.wh-ge.com',
            'Connection': 'keep-alive'
        }
    });
}