import { message } from 'ant-design-vue';
import { requestConfig } from './base';
// import { logger } from '@/utils/logger/logger';
// import { userStore } from '@/utils/store/module/userStore';

export async function requestInterceptor(config) {
    console.log(config);
    config.headers = (config.headers || {}) ;
    // const TokenName = (await userStore.getItem('tokenName'));
    const TokenName = 'a';
    config.headers['Authorization'] = requestConfig.token;
    config.headers[TokenName] = requestConfig.token;
    config.headers['Role'] = requestConfig.role;
    config.headers['TaskId'] = requestConfig.taskId 

    return config;
}

export function responseInterceptor(response,val) {
    console.log(response,'aaaaa',val);
    
    const url = response.config.baseURL + response.config.url;
        if (response.status === 200) {
                if (!(response.data.code === 200 || response.data.code === 1)) {
            // logger.error(response.data.message, url);
            message.error(response.data.message).then((r) => r);
        }
        if (response.data.code == 401) {
            // logger.info('response code 401 window close', response.data);
            setTimeout(() => {
                window.close();
            }, 2000);
        }
        return response.data;
    } else {
        // logger.error('Network Error', url);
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
    console.log('请求错误',err);
    
    return Promise.reject(err);
}
