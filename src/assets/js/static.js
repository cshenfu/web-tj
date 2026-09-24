const fileIconList = {
  'ppt':'ppt',
  'pdf':'pdf',
  'txt':'txt',
  'docx':'doc',
  'doc':'doc',
  'xls':'exc',
  'xlsx':'exc',
  'zip':'txt',
  'rar':'txt',
  'kml': 'txt',
  'kmz': 'txt',
  'ovkml': 'txt'
}
// 阿里云--地址
const ossClientInfo = {
  'region':$config_oss[process.env.NODE_ENV]['region'],
  'bucketname': $config_oss[process.env.NODE_ENV]['bucketname'],
}
// 校验套餐 1.一键可研 2AI找风资源 3项目建议书
const PACKAGE_TYPE = {
  'default':  1,
  'distributedDefault':  4,
  'baseDefault': 5,
  'auto': 2,
  'proposal': 3,
  'lightDefault': 10,
  'lightProposal': 11,
}
// 天地图Key
const tdKey = $config_tdKey;
const tdKeyList = ['73d12bf9ba3a754d082c3187012ae118','145553950507d4901480f35f5ac6a065','36adcd56a8cb23122ff2520713f0f18e','5cad10a5ae112431c3d770ee2e13a05a','e186208af1ae3acf512d8e879c1b9609','54bfd8cf9e0266857d0a77795e271d2e','72f40b2d9e072090fc8e87fb391837de'];
const dogKey = 1;
// 机密狗配置环境文件
const configurationPath = {
  1: 'https://whln-prod-public.oss-cn-beijing.aliyuncs.com/configuration/%E8%BF%90%E8%A1%8C%E7%A8%8B%E5%BA%8F%28x86%29.rar',
  2: 'https://whln-prod-public.oss-cn-beijing.aliyuncs.com/configuration/%E8%BF%90%E8%A1%8C%E7%A8%8B%E5%BA%8F%28x64%29.rar',
  3: 'https://whln-prod-public.oss-cn-beijing.aliyuncs.com/configuration/%E8%BF%90%E8%A1%8C%E7%A8%8B%E5%BA%8F%28x64%29.rar'
}
const templatePath = {
  // 场区点位模板
  point: 'https://whln-prod-public.oss-cn-beijing.aliyuncs.com/template/%E5%9C%BA%E5%8C%BA%E5%9D%90%E6%A0%87%E6%A8%A1%E6%9D%BF.xlsx',
  // 风机点位模板
  fan: 'https://whln-prod-public.oss-cn-beijing.aliyuncs.com/template/%E9%A3%8E%E6%9C%BA%E5%9D%90%E6%A0%87%E6%A8%A1%E6%9D%BF.xlsx',
  // 升压站、开关站点位模板
  boosterStation: 'https://whln-prod-public.oss-cn-beijing.aliyuncs.com/template/%E5%8D%87%E5%8E%8B%E7%AB%99%28%E5%BC%80%E5%85%B3%E7%AB%99%29%E5%9D%90%E6%A0%87%E6%A8%A1%E6%9D%BF.xlsx',
  // 气象数据导入模板
  weather: 'https://whln-prod-public.oss-cn-beijing.aliyuncs.com/template/%E6%B0%94%E8%B1%A1%E6%95%B0%E6%8D%AE%E5%AF%BC%E5%85%A5%E6%A8%A1%E6%9D%BF.xlsx',
  // 设备导入模板
  device: 'https://whln-prod-public.oss-cn-beijing.aliyuncs.com/template/%E9%A3%8E%E6%9C%BA%E8%AE%BE%E5%A4%87%E5%BD%95%E5%85%A5%E6%A8%A1%E6%9D%BF-2025-08-19.xlsx',
  // 测风塔导入模板
  anemometerTower: 'https://whln-prod-public.oss-cn-beijing.aliyuncs.com/template/%E6%B5%8B%E9%A3%8E%E5%A1%94%E5%AF%BC%E5%85%A5%E6%A8%A1%E6%9D%BF.csv',
  // 中尺度导入模板
  windMesoscale: 'https://whln-prod-public.oss-cn-beijing.aliyuncs.com/template/%E4%B8%AD%E5%B0%BA%E5%BA%A6%E6%95%B0%E6%8D%AE%E6%A8%A1%E6%9D%BF.txt'
}
// 用户操作指南文件
const guideReportPath = 'https://whln-prod-public.oss-cn-beijing.aliyuncs.com/configuration/%E4%B8%80%E9%94%AE%E9%A3%8E%E7%94%B5%E5%8F%AF%E7%A0%94%E4%BA%A7%E5%93%81%E6%93%8D%E4%BD%9C%E8%AF%B4%E6%98%8E%E6%89%8B%E5%86%8C.pdf';
// pdfview插件配置文件
const pdfViewConfigurationPath = 'https://whln-prod-public.oss-cn-beijing.aliyuncs.com/configuration/viewer.properties';
// 天同平台地址配置
const TTPlatform = {
  development: 'https://t-tt.wh-ge.com/platform/home',
  test: 'https://t-tt.wh-ge.com/platform/home',
  production: 'https://tt.wh-ge.com/platform/home'
}
const TFPlatform = {
  development: 'https://t-tf.wh-ge.com/platform/home',
  test: 'https://t-tf.wh-ge.com/platform/home',
  production: 'https://tf.wh-ge.com/platform/home'
}
// 天梁平台地址配置
const TLPlatform = {
  development: 'https://t-tl.wh-ge.com/projectOverview',
  test:        'https://t-tl.wh-ge.com/projectOverview',
  production:  'https://tl.wh-ge.com/projectOverview',
};
// 地形图解析类型
const topographicType = {
  SXSS: {
    fileType: 5,
    subFileType: 4,
  }, // 水系设施
  GXYZ: {
    fileType: 5,
    subFileType: 3,
  }, // 管线设施
  JMD: {
    fileType: 5,
    subFileType: 2,
  }, // 居民地
  DLDW: {
    fileType: 5,
    subFileType: 5,
  }, // 独立地物
  DLSS_CENTERLINE_WIDE: {
    fileType: 7,
    subFileType: 4,
  }, // 道路设施3.5m及以上
  DLSS_CENTERLINE_NARROW: {
    fileType: 7,
    subFileType: 6,
  }, // 道路设施3.5m以下
  // ZBTZ: {
  //   fileType: 5,
  //   subFileType: 8,
  // }, // 植被
  // DMTZ: {
  //   fileType: 5,
  //   subFileType: 9,
  // }, // 地貌
  // FJSS: {
  //   fileType: 5,
  //   subFileType: 10,
  // }, // 风机设施
  // GFSS: {
  //   fileType: 5,
  //   subFileType: 11,
  // }, // 光伏设施
  WDY: {
    fileType: 5,
    subFileType: 99,
  }, // 未定义
}
const topographicTypeOptions = [{
  label: '水系设施',
  value: 'SXSS'
}, {
  label: '管线设施',
  value: 'GXYZ'
}, {
  label: '居民地',
  value: 'JMD'
}, {
  label: '独立地物',
  value: 'DLDW'
}, {
  label: '道路设施3.5m及以上',
  value: 'DLSS_CENTERLINE_WIDE'
}, {
  label: '道路设施2.5m~3.5m',
  value: 'DLSS_CENTERLINE_NARROW'
}, 
// {
//   label: '植被',
//   value: 'ZBTZ'
// }, {
//   label: '地貌',
//   value: 'DMTZ'
// }, {
//   label: '风机设施',
//   value: 'FJSS'
// }, {
//   label: '光伏设施',
//   value: 'GFSS'
// }, 
{
  label: '未定义',
  value: 'WDY'
}]
// 默认参与计算地形图类型
const isCalculateTopographicType = ['SXSS', 'GXYZ', 'JMD', 'DLDW', 'DLSS_CENTERLINE_WIDE', 'DLSS_CENTERLINE_NARROW'];
// 地形图元素样式
const topographicTypeColor = {
  SXSS: '#2E6DB4',
  GXYZ: '#FF9900',
  JMD: '#E36C7F',
  DLDW: '#C000C5',
  DLSS: '#A0522D',
  DLSS_CENTERLINE_WIDE: '#A0522D',
  DLSS_CENTERLINE_NARROW: '#A0522D',
  ZBTZ: '#32A350',
  DMTZ: '#B0893D',
  FJSS: '#036B64',
  GFSS: '#FF8411',
  WDY: '#bbbbbb',
};
export {
  fileIconList,
  dogKey,
  configurationPath,
  templatePath,
  guideReportPath,
  pdfViewConfigurationPath,
  PACKAGE_TYPE,
  tdKey,
  tdKeyList,
  TTPlatform,
  ossClientInfo,
  topographicType,
  topographicTypeOptions,
  isCalculateTopographicType,
  topographicTypeColor,
  TFPlatform,
  TLPlatform
}
