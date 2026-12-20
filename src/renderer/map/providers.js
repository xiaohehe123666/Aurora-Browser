'use strict';

/**
 * 内置地图图源
 * 全部免 Key、开箱可用；境外图源在国内网络下可能不可达，界面上会单独标注。
 * 坐标系：国内图源为 GCJ-02，境外图源为 WGS-84，统一在渲染层做换算。
 */

(() => {
  const PI = Math.PI;

  /* ------------------------- WGS-84 / GCJ-02 ------------------------- */

  const A = 6378245.0;
  const EE = 0.00669342162296594323;

  function outOfChina(lat, lng) {
    return lng < 72.004 || lng > 137.8347 || lat < 0.8293 || lat > 55.8271;
  }

  function tLat(x, y) {
    let r = -100 + 2 * x + 3 * y + 0.2 * y * y + 0.1 * x * y + 0.2 * Math.sqrt(Math.abs(x));
    r += (20 * Math.sin(6 * x * PI) + 20 * Math.sin(2 * x * PI)) * 2 / 3;
    r += (20 * Math.sin(y * PI) + 40 * Math.sin(y / 3 * PI)) * 2 / 3;
    r += (160 * Math.sin(y / 12 * PI) + 320 * Math.sin(y * PI / 30)) * 2 / 3;
    return r;
  }

  function tLng(x, y) {
    let r = 300 + x + 2 * y + 0.1 * x * x + 0.1 * x * y + 0.1 * Math.sqrt(Math.abs(x));
    r += (20 * Math.sin(6 * x * PI) + 20 * Math.sin(2 * x * PI)) * 2 / 3;
    r += (20 * Math.sin(x * PI) + 40 * Math.sin(x / 3 * PI)) * 2 / 3;
    r += (150 * Math.sin(x / 12 * PI) + 300 * Math.sin(x / 30 * PI)) * 2 / 3;
    return r;
  }

  function wgsToGcj(lat, lng) {
    if (outOfChina(lat, lng)) return { lat, lng };
    let dLat = tLat(lng - 105, lat - 35);
    let dLng = tLng(lng - 105, lat - 35);
    const rad = lat / 180 * PI;
    let magic = Math.sin(rad);
    magic = 1 - EE * magic * magic;
    const sq = Math.sqrt(magic);
    dLat = (dLat * 180) / ((A * (1 - EE)) / (magic * sq) * PI);
    dLng = (dLng * 180) / (A / sq * Math.cos(rad) * PI);
    return { lat: lat + dLat, lng: lng + dLng };
  }

  /** 迭代反解，误差在 1 米以内 */
  function gcjToWgs(lat, lng) {
    if (outOfChina(lat, lng)) return { lat, lng };
    let wLat = lat;
    let wLng = lng;
    for (let i = 0; i < 5; i += 1) {
      const g = wgsToGcj(wLat, wLng);
      wLat += lat - g.lat;
      wLng += lng - g.lng;
    }
    return { lat: wLat, lng: wLng };
  }

  /* ------------------------------- 图源 ------------------------------- */

  const PROVIDERS = [
    {
      id: 'amap',
      name: '高德地图',
      crs: 'gcj02',
      style: 'vector',
      url: 'https://webrd0{s}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}',
      subs: ['1', '2', '3', '4'],
      maxZoom: 18,
      credit: '高德地图'
    },
    {
      id: 'amap-sat',
      name: '高德卫星',
      crs: 'gcj02',
      style: 'satellite',
      url: 'https://webst0{s}.is.autonavi.com/appmaptile?style=6&x={x}&y={y}&z={z}',
      subs: ['1', '2', '3', '4'],
      maxZoom: 18,
      credit: '高德地图'
    },
    {
      id: 'tencent',
      name: '腾讯地图',
      crs: 'gcj02',
      style: 'vector',
      url: 'https://rt{s}.map.gtimg.com/tile?z={z}&x={x}&y={ty}&type=vector&styleid=3',
      subs: ['0', '1', '2', '3'],
      maxZoom: 18,
      flipY: true,
      credit: '腾讯地图'
    },
    {
      id: 'google',
      name: 'Google 地图',
      crs: 'wgs84',
      style: 'vector',
      url: 'https://mt{s}.google.com/vt/lyrs=m&hl=zh-CN&x={x}&y={y}&z={z}',
      subs: ['0', '1', '2', '3'],
      maxZoom: 20,
      overseas: true,
      credit: 'Google'
    },
    {
      id: 'google-sat',
      name: 'Google 卫星',
      crs: 'wgs84',
      style: 'satellite',
      url: 'https://mt{s}.google.com/vt/lyrs=s&x={x}&y={y}&z={z}',
      subs: ['0', '1', '2', '3'],
      maxZoom: 20,
      overseas: true,
      credit: 'Google'
    },
    {
      id: 'bing',
      name: '微软 Bing 地图',
      crs: 'wgs84',
      style: 'vector',
      url: 'https://ecn.t{s}.tiles.virtualearth.net/tiles/r{q}.jpeg?g=1&mkt=zh-CN&shading=hill&n=z',
      subs: ['0', '1', '2', '3'],
      maxZoom: 19,
      quadkey: true,
      credit: 'Microsoft Bing'
    },
    {
      id: 'bing-sat',
      name: '微软 Bing 卫星',
      crs: 'wgs84',
      style: 'satellite',
      url: 'https://ecn.t{s}.tiles.virtualearth.net/tiles/a{q}.jpeg?g=1&mkt=zh-CN',
      subs: ['0', '1', '2', '3'],
      maxZoom: 19,
      quadkey: true,
      credit: 'Microsoft Bing'
    }
  ];

  const byId = (id) => PROVIDERS.find((p) => p.id === id) || PROVIDERS[0];

  /** Bing 的四叉树键 */
  function quadkey(x, y, z) {
    let key = '';
    for (let i = z; i > 0; i -= 1) {
      let d = 0;
      const mask = 1 << (i - 1);
      if (x & mask) d += 1;
      if (y & mask) d += 2;
      key += d;
    }
    return key;
  }

  /** 生成瓦片地址；x 已做世界环绕，y 在 [0, 2^z) 内 */
  function tileUrl(provider, z, x, y) {
    const n = Math.pow(2, z);
    const tx = ((x % n) + n) % n;
    const ty = provider.flipY ? n - 1 - y : y;
    const sub = provider.subs[Math.abs(tx + y) % provider.subs.length];
    return provider.url
      .replace('{s}', sub)
      .replace('{q}', provider.quadkey ? quadkey(tx, y, z) : '')
      .replace('{x}', tx)
      .replace('{y}', ty)
      .replace('{ty}', ty)
      .replace('{z}', z);
  }

  window.AuroraMapProviders = {
    list: PROVIDERS,
    byId,
    tileUrl,
    quadkey,
    wgsToGcj,
    gcjToWgs,
    outOfChina
  };
})();
