import { message } from 'ant-design-vue';
import { requestConfig } from './base';
import {refreshToken,isRefreshRequest}from './modules/refreshToken'
// import { logger } from '@/utils/logger/logger';
// import { userStore } from '@/utils/store/module/userStore';

export async function requestInterceptor(config) {
    console.log(config);
    config.headers = (config.headers || {}) ;
    config.headers['Authorization'] = localStorage.getItem('accessToken') || '';

    return config;
}
export async function  responseInterceptor(response,val) {
    console.log(response,'aaaaa',response.config.__isRefreshToken);
    
    const url = response.config.baseURL + response.config.url;
        if (response.status === 200) {
            // && isRefreshRequest(response.config) 适配刷新token
            if(response.data.code === 9002){
               const isSuccess = await refreshToken();
               if(isSuccess){
                 response.config.headers['Authorization'] = localStorage.getItem('accessToken') || '';
                 const resp = val.request(response.config);
                 return resp;
                }else{
                    // 确实是没有登录
                    router.push({
                        path: '/login',
                    });
                }
                return false;
            }
            if (!(response.data.code === 200 || response.data.code === 1)) {
                message.error(response.data.message).then((r) => r);
            }
        if (response.data.code == 401) {
            message.error('登录过期，请重新登录');
            setTimeout(() => {
                window.close();
            }, 2000);
        }
        return response.data;
    } else {
        if (response.status === 500) {
            message.error('服务异常');
        }
        if (response.status === 401) {
            return Promise.reject(new Error('Login Invalid'));
        } else {
            return Promise.reject(new Error('Network Error'));
        }
    }
}

export function responseInterceptorRejected(err) {
    console.log('请求错误',err.config.__isRefreshToken);
    return Promise.reject(err);
}
