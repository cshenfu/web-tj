import proj4 from 'proj4';

const WGS84 = '+proj=longlat +ellps=WGS84 +datum=WGS84 +no_defs';

/**
 * 根据3度分带号动态生成CGCS2000投影参数
 * 带号37 → 中央子午线111°，带号36 → 108°，以此类推
 */
const getCGCS2000Proj = (zone) => {
  const centralMeridian = zone * 3;
  return `+proj=tmerc +lat_0=0 +lon_0=${centralMeridian} +k=1 +x_0=500000 +y_0=0 +ellps=GRS80 +towgs84=0,0,0,0,0,0,0 +units=m +no_defs`;
};

/**
 * 智能识别坐标类型
 */
const identifyCoordType = (lon, lat) => {
  if (Math.abs(lon) <= 180 && Math.abs(lat) <= 90) {
    return 'latlng';
  }
  if (Math.abs(lon) > 180 && Math.abs(lat) > 180 && lon > 0 && lat > 0) {
    return 'plane';
  }
  throw new Error(`无法识别坐标类型：lon=${lon}, lat=${lat}`);
};

/**
 * 自动识别分带号并剥离（如 37591376.2 → zone=37, stripped=591376.2）
 * 支持3度分带，带号范围 13~53
 */
const stripZoneNumber = (val) => {
  const valStr = val.toString();
  const prefix = parseInt(valStr.substring(0, 2), 10);
  if (prefix >= 13 && prefix <= 53) {
    return { zone: prefix, stripped: parseFloat(valStr.slice(2)) };
  }
  return { zone: null, stripped: val };
};

/**
 * 统一转换为WGS84经纬度
 * @param {{longitude: number, latitude: number}} point
 * @returns {{longitude: number, latitude: number}}
 */
const unifyToLatLng = (point) => {
  const pointLon = parseFloat(point.longitude);
  const pointLat = parseFloat(point.latitude);

  if (isNaN(pointLon) || isNaN(pointLat)) {
    throw new Error(`无效坐标值：longitude=${point.longitude}, latitude=${point.latitude}`);
  }

  const type = identifyCoordType(pointLon, pointLat);

  if (type === 'latlng') {
    return {
      longitude: ((pointLon + 180) % 360 + 360) % 360 - 180,
      latitude: Math.max(-90, Math.min(90, pointLat)),
    };
  } else {
    // 平面坐标：longitude字段是东向Y（含分带号），latitude字段是北向X
    const x = pointLat;
    const { zone, stripped: y } = stripZoneNumber(pointLon);

    if (zone === null) {
      throw new Error(`无法从坐标值 ${pointLon} 中识别分带号`);
    }

    const projStr = getCGCS2000Proj(zone);
    const result = proj4(projStr, WGS84, [y, x]);
    const [convertedLng, convertedLat] = result;

    if (isNaN(convertedLng) || isNaN(convertedLat) || !isFinite(convertedLng) || !isFinite(convertedLat)) {
      throw new Error(`proj4转换失败（${zone}带）：输入[${y}, ${x}]，输出[${convertedLng}, ${convertedLat}]`);
    }

    return { longitude: convertedLng, latitude: convertedLat };
  }
};

/**
 * 计算两点距离（公里，保留6位小数）
 * 支持混合坐标类型（经纬度 / 平面坐标）
 * @param {{longitude: number, latitude: number}} pointA
 * @param {{longitude: number, latitude: number}} pointB
 * @returns {string}
 */
export const pointDistance = (pointA, pointB) => {
  try {
    const latLngA = unifyToLatLng(pointA);
    const latLngB = unifyToLatLng(pointB);

    const toRadians = (deg) => deg * Math.PI / 180;
    const R = 6371;

    const lat1 = toRadians(latLngA.latitude);
    const lon1 = toRadians(latLngA.longitude);
    const lat2 = toRadians(latLngB.latitude);
    const lon2 = toRadians(latLngB.longitude);

    const dLat = lat2 - lat1;
    const dLon = lon2 - lon1;

    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) * Math.sin(dLon / 2);

    const aSafe = Math.min(1, Math.max(0, a));
    const c = 2 * Math.atan2(Math.sqrt(aSafe), Math.sqrt(1 - aSafe));
    const distance = R * c;

    return distance.toFixed(6);
  } catch (error) {
    console.error('距离计算失败：', error.message);
    return '0.000000';
  }
};

/**
 * 将单个 {lat, lng} 格式点位转换为 WGS84 经纬度
 * @param {{lat: number, lng: number}} point
 * @returns {{lat: number, lng: number}}
 */
export const convertToLatLng = (point) => {
  const converted = unifyToLatLng({ longitude: point.lng, latitude: point.lat });
  return { lat: converted.latitude, lng: converted.longitude };
};

/**
 * 批量转换 [{lat, lng}] 对象格式的二维点位数组
 * @param {Array<Array<{lat: number, lng: number}>>} pointGroups
 * @returns {Array<Array<{lat: number, lng: number}>>}
 */
export const convertPointGroups = (pointGroups) => {
  return pointGroups.map((group) => group.map((point) => convertToLatLng(point)));
};

/**
 * 批量转换 [[lat, lng]] 元组格式的二维点位数组（天地图 eventBus 数据格式）
 * @param {Array<Array<[number, number]>>} pointGroups
 * @returns {Array<Array<[number, number]>>}
 */
export const convertTuplePointGroups = (pointGroups) => {
  return pointGroups.map((group) =>
    group.map(([lat, lng]) => {
      const converted = unifyToLatLng({ longitude: lng, latitude: lat });
      return [converted.latitude, converted.longitude];
    })
  );
};