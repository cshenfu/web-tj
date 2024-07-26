

const requestConfig = {
    development: {
        publicServiceUrl: 'https://testapi.wh-ge.com/',
        // publicServiceUrl: 'http://120.46.205.206:10001/'
    },
    test: {
        publicServiceUrl: 'https://testapi.wh-ge.com/',
    },
    production: {
        publicServiceUrl: 'https://testapi.wh-ge.com/',
    },
    'k8s-test': {
        publicServiceUrl: 'https://devk8sapi.enableai.cn',
    },
};

export function getEnvUrl() {
    const env = process.env.NODE_ENV;

    console.log('config.ts:28 ==> env-->', env);

    return requestConfig[env];
}
