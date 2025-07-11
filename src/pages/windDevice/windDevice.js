const WIND_DEVICE_TABLE_LIST_CLOUMN= [
    {
        title: '编号', 
        width:120,
        dataIndex: 'deviceCode',
        selfHeader:'selfName'
    },
    {
        title: '型号名称',
        width: 180,
        dataIndex: 'deviceModel',
    },
    {
        title: '制造厂家',
        width: 120,
        dataIndex: 'manufacturer',
    },
    {
        title: '容量(MW)',
        width: 100,
        dataIndex: 'deviceCapacity',
    },
    {
        title: '额定功率(kW)',
        width: 140,
        dataIndex: 'ratedPower',
    },
    {
        title: '叶轮直径(m)',
        width: 120,
        dataIndex: 'wheelDiameter',
    },
    {
        title: 'IEC等级',
        width: 120,
        dataIndex: 'authLevel',
    },
    {
        title: '功率曲线',
        width: 120,
        scopedSlots: 'devicePowerThrustCurveId', // 自定义的，后端未返
    },
    {
        title: '推力系数',
        width:100,
        scopedSlots: 'thrustCoeffcicent', // 自定义的，后端未返
    },
    {
        title: '发电机类型',
        width:120,
        dataIndex: 'powerType', 
    },
    {
        title: '额定电压(V)',
        width: 120,
        dataIndex: 'ratedVoltage',
    },
    {
        title: '额定频率(Hz)',
        width: 130,
        dataIndex: 'ratedFrequency',
    },
    {
        title: '塔架荷载',
        width: 120,
        scopedSlots: 'towerLoadStatus',
    },
    {
        title: '塔筒重量',
        width: 120,
        scopedSlots: 'towerWeightStatus',
    },

    {
        title: '操作',
        scopedSlots: 'operation',
        width:120,
        fixed: 'right',
    },
]
// 发电机类型
const GETDEVICETYPE = {
    1: '直驱',
    2: '双馈',
    3: '中速永磁',
};
// 功率调节
const POWER_REGULATION = [
    {
        label: '变桨',
        value:1

    },
    {
        label: '变速变桨',
        value:2

    }
]
// 发电机类型
const GENERATOR_TYPE= [
    {
        label: '直驱',
        value:1

    },
    {
        label: '双馈',
        value:2

    },
    {
        label: '中速永磁',
        value:3

    }
]
// 新增风机重量
const WIND_WEIGHT =[
    {
        title: '节数',
        dataIndex: 'barrelSeq',
        width: 200,
        required: false,
        formTypes:'fixedName',
    },
    {
        title: '重量(kg)',
        dataIndex: 'weight',
        placeholder: '请输入重量(kg)',
        required: true,
        formTypes:'input',
        width: 230,
        desc: '系统自动计算',
        dataType: 'number'
    },
    {
        title: '塔筒材料',
        dataIndex: 'material',
        placeholder: '请选择塔筒材料',
        required: false,
        formTypes: 'select',
        width: 150,
    },
    {
        title: '塔筒壁厚(mm)',
        dataIndex: 'tmm',
        placeholder: '请输入塔筒壁厚(kg)',
        required: false,
        formTypes: 'input',
        width: 200,
        min: 10,
        max: 1000,
        dataType: 'number'
    },
    {
        title: '塔筒高度(m)',
        dataIndex: 'barrelHeight',
        placeholder: '请输入塔筒高度(m)',
        required: true,
        formTypes: 'input',
        width: 200,
        dataType: 'number'
    },
    {
        title: '中心位置(m)',
        dataIndex: 'centerPosition',
        placeholder: '请输入中心位置(m)',
        required: true,
        formTypes: 'input',
        width: 200,
        dataType: 'number'
    },
    // {
    //     title: '重心处外径(m)',
    //     dataIndex: 'outsideDiameter',
    //     placeholder: '请输入重心处外径(m)',
    //     required: true,
    //     width: 200,
    // },
    // {
    //     title: '重心处内径(m)',
    //     dataIndex: 'insideDiameter',
    //     placeholder: '请输入重心处内径(m)',
    //     required: true,
    //     width: 200,
    // },
    {
        title: '底外径(m)',
        dataIndex: 'dxMm',
        placeholder: '请输入底外径(m)',
        required: true,
        formTypes: 'input',
        width: 200,
        dataType: 'number'
    },
    {
        title: '顶外径(m)',
        dataIndex: 'dsMm',
        placeholder: '请输入顶外径(m)',
        required: true,
        formTypes: 'input',
        width: 200,
        dataType: 'number'
    },
]
// 新增塔筒荷载
const LOAD_COLUMN= [
    {
        title: '荷载类型',
        dataIndex: 'towerLoadType',
        width: 200,
        required: false,
        formTypes: 'fixedName',
    },
    {
        title: 'Fx或Fr(kN)',
        dataIndex: 'fxFr',
        width: 200,
        placeholder: '请输入Fx或Fr(kN)',
        required: true,
        formTypes: 'input',
    },
    {
        title: 'Fy(kN)',
        dataIndex: 'fy',
        width: 200,
        placeholder: '请输入Fy(kN)',
        required: true,
        formTypes: 'input',
    },
    {
        title: 'Fz(kN)',
        dataIndex: 'fz',
        width: 200,
        placeholder: '请输入Fz(kN)',
        required: true,
        formTypes: 'input',
    },

    {
        title: 'Mx或Mr(kNm)',
        dataIndex: 'mxMr',
        width: 200,
        placeholder: '请输入Mx或Mr(kNm)',
        required: true,
        formTypes: 'input',
    },
    {
        title: 'My(kNm)',
        dataIndex: 'my',
        width: 200,
        placeholder: '请输入My(kNm)',
        required: true,
        formTypes: 'input',
    },
    {
        title: 'Mz(kNm)',
        dataIndex: 'mz',
        width: 200,
        placeholder: '请输入Mz(kNm)',
        required: true,
        formTypes: 'input',
    },
]
// ICE等级
const ICEOPTIONS = [
    {
        label: 'IEC I',
        value:'IEC I'

    },
    {
        label: 'IEC II',
        value:'IEC II'
    },
    {
        label: 'IEC III',
        value:'IEC III'
    },
    {
        label: 'IEC S',
        value:'IEC S'
    },
]
// 塔筒材料
const TOWER_TUBE_MATERIAL = [{
    label: 'Q355',
    value: 'Q355'
}, {
    label: 'C80',
    value: 'C80'
}]

// 映射字段
const LOAD_TYPE_MAP = {
    '正常运行荷载工况': 1,
    '极端荷载工况': 2, 
    '疲劳荷载工况（上限）': 5,
    '疲劳荷载工况（下限）': 6
  };
  const TOWER_INFORMATION_TABLE_LIST_CLOUMN = [
    {
        title: '部件',
        scopedSlots: 'barrelSeq',
    },
    {
        title: '重量(kg)',
        dataIndex: 'weight',
    },
    {
        title: '塔筒材料',
        dataIndex: 'material',
    },
    {
        title: '塔筒壁厚(mm)',
        dataIndex: 'tmm',
    },
    {
        title: '轮机/塔筒高度(m)',
        dataIndex: 'barrelHeight',
    },
    {
        title: '中心位置(m)',
        dataIndex: 'centerPosition',
    },
    // {
    //     title: '重心处外径(m)',
    //     dataIndex: 'outsideDiameter',
    // },
    // {
    //     title: '重心处内径(m)',
    //     dataIndex: 'insideDiameter',
    // },
    {
        title: '底外径(m)',
        dataIndex: 'dxMm',
    },
    {
        title: '顶外径(m)',
        dataIndex: 'dsMm',
    },
    {
        title: '弹性模量E(N/m2)',
        dataIndex: 'elasticModulus',
    }
]
export {
    WIND_DEVICE_TABLE_LIST_CLOUMN,
    GETDEVICETYPE,
    WIND_WEIGHT,
    LOAD_COLUMN,
    POWER_REGULATION,
    GENERATOR_TYPE,
    LOAD_TYPE_MAP,
    TOWER_INFORMATION_TABLE_LIST_CLOUMN,
    ICEOPTIONS,
    TOWER_TUBE_MATERIAL
}