const fileIconList = {
    'ppt':'ppt',
    'pdf':'pdf',
    'txt':'txt',
    'docx':'doc',
    'doc':'doc',
    'xls':'exc',
    'xlsx':'exc',
    'zip':'txt',
    'rar':'txt'
  }
  // const obsClientInfo = {
  //   'ak': 'YGSPIDOSBOOSQOT8HKBV',
  //   'sk': 'SjF5OLvO3SyMuuenrTCGyK7jYLLNmdnPJPR2nuQx',
  //   'bucketname': 'henry-test1',
  //   'endPoint': 'https://obs.cn-east-3.myhuaweicloud.com' // https://obs.cn-north-4.myhuaweicloud.com 北京四
  // }
  const obsClientInfo = {
    'ak': 'XBZBISJOUET2SPCEAU2M',
    'sk': 'omiyFXdQaMTBwykLRxoPHP2bkJezIgPE0z0MCAK2',
    // 'bucketname': 'whln',
    'bucketname':  process.env.NODE_ENV == "production" ? 'whln-prod-private': 'whln',
    'endPoint': 'https://obs.cn-north-4.myhuaweicloud.com', // https://obs.cn-north-4.myhuaweicloud.com 北京四
    'domain': 'whln.obs.cn-north-4.myhuaweicloud.com'
  }

  const dogKey = 1;
  const path = {
    1: 'https://whln-public.obs.cn-north-4.myhuaweicloud.com/public/%E8%BF%90%E8%A1%8C%E7%A8%8B%E5%BA%8F%28x86%29.rar',
    2: 'https://whln-public.obs.cn-north-4.myhuaweicloud.com/public/%E8%BF%90%E8%A1%8C%E7%A8%8B%E5%BA%8F%28x64%29.rar',
    3: 'https://whln-public.obs.cn-north-4.myhuaweicloud.com/public/%E8%BF%90%E8%A1%8C%E7%A8%8B%E5%BA%8F%28x64%29.rar'
  }
  const templatePath = {
    point: '',
    fan: ''
  }
export {
    fileIconList,
    obsClientInfo,
    dogKey,
    path,
    templatePath
}
