import { createRouter, createWebHistory } from 'vue-router';
import { routes } from '@/router/config';
import axios from 'axios';

const routers = createRouter({
    history: createWebHistory('/'),
    routes: routes,
});
let toPath 
routers.beforeEach(async(to, from, next) => {
    toPath = to
    console.log(to,'路由周期',from);
    // await versionCheck(to);
    next();
});
routers.onError(error => {
    // console.log('---报错7777了--',error);
if (error.message.includes("Failed to fetch dynamically imported module")) {
    window.location.href = window.location.origin + toPath.fullPath;
    console.log('---报错了888--',error);
    
        // reload()：类似于点击浏览器上的刷新页面按钮
        // window.location.reload();
}
});
const versionCheck = async(to) => {
    console.log('看看路由有没有获取到',to.fullPath);
    if (process.env.NODE_ENV === 'development') return;
    console.log(404, window.location.origin + '/version.json');
    const response = await axios.get(window.location.origin + '/version.json');
    console.log('当前版本', response, __APP_VERSION__);
    if (__APP_VERSION__ !== response.data.version) {
        console.log('有新版本，5秒后自动刷新页面', window.location);
        window.location.href = window.location.origin + to.fullPath;
        // setTimeout(() => {
        //     window.location.reload()
        // }, 5000)
    }
}
export default routers;
