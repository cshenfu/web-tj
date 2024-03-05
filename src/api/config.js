

const requestConfig = {
    development: {
        // publicServiceUrl: 'http://jsonplaceholder.typicode.com/',
        // publicServiceUrl: 'https://iam.myhuaweicloud.com',
        publicServiceUrl: 'http://172.16.13.68:10002',
    },
    test: {
        publicServiceUrl: 'http://testapi.enableai-website:11002',
    },
    production: {
        publicServiceUrl: 'https://api.enableai-website',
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
