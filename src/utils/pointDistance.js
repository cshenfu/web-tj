import proj4 from 'proj4';

// 1. 定义坐标系参数（CGCS2000 3度分带 36带，中央子午线108°）
const CGCS2000_36N = '+proj=tmerc +lat_0=0 +lon_0=108 +k=1 +x_0=500000 +y_0=0 +ellps=GRS80 +towgs84=0,0,0,0,0,0,0 +units=m +no_defs';
const WGS84 = '+proj=longlat +ellps=WGS84 +datum=WGS84 +no_defs';

// 注册坐标系
proj4.defs('CGCS2000_36N', CGCS2000_36N);
proj4.defs('WGS84', WGS84);

/**
 * 智能识别坐标类型
 * @param {number} lon - longitude字段值
 * @param {number} lat - latitude字段值
 * @returns {string} 'latlng'（经纬度）/ 'plane'（平面坐标）
 */
const identifyCoordType = (lon, lat) => {
  // 经纬度：经度≤180，纬度≤90
  if (Math.abs(lon) <= 180 && Math.abs(lat) <= 90) {
    return 'latlng';
  }
  // 平面坐标：数值>180且为正
  if (Math.abs(lon) > 180 && Math.abs(lat) > 180 && lon > 0 && lat > 0) {
    return 'plane';
  }
  throw new Error(`无法识别坐标类型：lon=${lon}, lat=${lat}`);
};

/**
 * 剥离平面坐标分带号（如36513679 → 513679）
 * @param {number} val - 带分带号的坐标值
 * @param {number} zone - 分带号（默认36）
 * @returns {number} 纯坐标值
 */
const stripZoneNumber = (val, zone = 36) => {
  const valStr = val.toString();
  const zoneStr = zone.toString();
  return valStr.startsWith(zoneStr) ? parseFloat(valStr.slice(2)) : val;
};

/**
 * 统一转换为WGS84经纬度（修复变量命名冲突）
 * @param {Object} point - {longitude, latitude}
 * @returns {Object} {longitude, latitude} 经纬度（度）
 */
const unifyToLatLng = (point) => {
  // 修复：变量名改为 pointLon/pointLat，避免和转换结果冲突
  const pointLon = parseFloat(point.longitude);
  const pointLat = parseFloat(point.latitude);
  
  if (isNaN(pointLon) || isNaN(pointLat)) {
    throw new Error(`无效坐标值：${point.longitude}, ${point.latitude}`);
  }

  const type = identifyCoordType(pointLon, pointLat);
  
  if (type === 'latlng') {
    // 已是经纬度，直接返回（范围约束）
    return {
      longitude: ((pointLon + 180) % 360 + 360) % 360 - 180,
      latitude: Math.max(-90, Math.min(90, pointLat))
    };
  } else {
    // 平面坐标→经纬度（用proj4精准转换）
    // 关键：剥离分带号，映射正确的X/Y（pointLon=Y，pointLat=X）
    const x = pointLat; // 北向坐标X（原latitude字段）
    const y = stripZoneNumber(pointLon); // 东向坐标Y（原longitude字段，剥离分带号）
    
    // 修复：转换结果变量名改为 convertedLng/convertedLat，避免冲突
    const [convertedLng, convertedLat] = proj4('CGCS2000_36N', 'WGS84', [y, x]);
    return { 
      longitude: convertedLng, 
      latitude: convertedLat 
    };
  }
};

/**
 * 最终距离计算函数（支持混合类型，无变量冲突）
 * 返回值：公里（保留6位小数）
 */
export const pointDistance = (pointA, pointB) => {
  try {
    console.log('原始坐标：', pointA, pointB);
    
    // 统一转换为WGS84经纬度
    const latLngA = unifyToLatLng(pointA);
    const latLngB = unifyToLatLng(pointB);
    
    console.log('统一后的经纬度：', latLngA, latLngB);

    // 哈弗辛公式计算球面距离（公里）
    const toRadians = deg => deg * Math.PI / 180;
    const R = 6371; // 地球平均半径（公里）
    
    const lat1 = toRadians(latLngA.latitude);
    const lon1 = toRadians(latLngA.longitude);
    const lat2 = toRadians(latLngB.latitude);
    const lon2 = toRadians(latLngB.longitude);

    const dLat = lat2 - lat1;
    const dLon = lon2 - lon1;

    const a = Math.sin(dLat/2)*Math.sin(dLat/2) +
              Math.cos(lat1)*Math.cos(lat2)*Math.sin(dLon/2)*Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    const distance = R * c;

    return distance.toFixed(6);

  } catch (error) {
    console.error('距离计算失败：', error.message);
    return '0.000000';
  }
};
