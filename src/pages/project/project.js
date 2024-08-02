import {getProvince} from '@/api/modules/base';
const MY_TABLE_LIST_CLOUMN = [
    {
        title: '项目编号',
        dataIndex: 'projectCode',
        width: 150,
        selfHeader: 'selfName',
    },
    {
        title: '项目名称',
        width: 200,
        scopedSlots: 'projectName',
    },
    {
        title: '项目区域',
        width: 200,
        scopedSlots: 'areaCode',
    },
    {
        title: '状态',
        width: 160,
        scopedSlots: 'projectStatus',
    },
    {
        title: '总容量/本期容量(MW)',
        width: 180,
        scopedSlots: 'capacity',
    },
    {
        title: '总投资金额(万元)',
        width: 150,
        scopedSlots: 'totalInvestmentAmount',
    },
    {
        title: '项目资金比例(%)',
        width: 150,
        scopedSlots: 'fundingRatio',
    },
    {
        title: '资金本财务内部收益率(%)',
        width: 200,
        scopedSlots: 'internalRateReturnAfterTax',
    },
    {
        title: '项目投资财务内部收益率(%)(所得税前)',
        width: 200,
        scopedSlots: 'internalRateReturnBeforeTax',
    },
    {
        title: '版本说明',
        width: 200,
        scopedSlots: 'version',
    },
    {
        title: '历史版本',
        width: 100,
        scopedSlots: 'historyCount',
    },
    {
        title: '计算完成',
        width: 170,
        scopedSlots: 'reportFinishTime',
    },
    {
        title: '创建时间',
        width: 170,
        scopedSlots: 'createTime',
    },
    {
        title: '操作',
        scopedSlots: 'operation',
        width: 116,
        fixed: 'right',
    },
];
const DRAFT_TABLE_LIST_CLOUMN = [
    {
        title: '项目编号',
        width: 200,
        dataIndex: 'projectCode',
        selfHeader: 'selfName',
    },
    {
        title: '项目名称',
        width: 200,
        scopedSlots: 'projectName',
    },
    {
        title: '项目区域',
        width: 200,
        scopedSlots: 'areaCode',
    },
    {
        title: '总容量/本期容量(MW)',
        width: 200,
        scopedSlots: 'capacity',
    },

    {
        title: '创建时间',
        scopedSlots: 'createTime',
    },
    {
        title: '操作',
        scopedSlots: 'operation',
        fixed: 'right',
    },
];
const HISTORY_TABLE_LIST_CLOUMN = [
    {
        title: '项目编号',
        width: 150,
        dataIndex: 'projectCode',
    },
    {
        title: '项目名称',
        width: 250,
        dataIndex: 'projectName',
    },
    {
        title: '项目区域',
        scopedSlots: 'areaCode',
        width: 180
    },
    {
        title: '状态',
        scopedSlots: 'projectStatus',
        width: 160
    },
    {
        title: '总容量/本期容量(MW)',
        width: 180,
        scopedSlots: 'capacity',
    },
    {
        title: '总投资金额(万元)',
        scopedSlots: 'totalInvestmentAmount',
        width: 180
    },
    {
        title: '项目资金比例(%)',
        scopedSlots: 'fundingRatio',
        width: 160,
    },
    {
        title: '资金本财务内部收益率(%)',
        width: 200,
        scopedSlots: 'internalRateReturnAfterTax',
    },
    {
        title: '项目投资财务内部收益率(%)(所得税前)',
        width: 200,
        scopedSlots: 'internalRateReturnBeforeTax',
    },
    {
        title: '版本说明',
        width: 200,
        scopedSlots: 'version',
    },
    {
        title: '创建时间',
        scopedSlots: 'createTime',
        width: 200
    },
    {
        title: '操作',
        scopedSlots: 'operation',
        width: 116,
        fixed: 'right',
    },
];
const PROJECT_STATUS = [
    {
        label:'排队中',
        value: 2
    },
    {
        label:'计算中',
        value: 3
    },
    {
        label:'计算停止',
        value: 4
    },
    {
        label:'已完成',
        value: 5
    }
]
// const PROJECT_STATUS = [
//     // {
//     //     label:'草稿',
//     //     value:1
//     // },
//     {
//         label:'初始化',
//         value:2
//     },
//     {
//         label:'排队中',
//         value:3
//     },
//     {
//         label:'计算中',
//         value:4
//     },
//     {
//         label:'异常暂停',
//         value:5
//     },
//     {
//         label:'计算终止',
//         value:6
//     },
//     // {
//     //     label:'完成待审核',
//     //     value:7
//     // },
//     {
//         label:'文件待解析',
//         value:8
//     },
//     {
//         label:'计算完成',
//         value:9
//     }
// ]
// 获取省市区数据
const getAreaData = async () => {
    let  areaData =[] 
   await getProvince().then(res => {
        if(res.code === 200){
            areaData = res.data
        }else{
            areaData = []
        }
   });
    
    return areaData;
};
// 去掉对象中值为空的属性
const removeEmpty = (obj) => {
    for (var i in obj) {
        if (obj[i] === null || obj[i] === undefined || obj[i] === '') {
            delete obj[i];
        }
    }
    return obj;
};
// 获取项目状态
const getProjectState = (val) => {
    let result = '';
    PROJECT_STATUS.forEach((item) => {
        if (item.value === val) {
            result = item.label;
        }
    });
    return result;
};
// 根据省市区code数组递归查出相对应的省市区名称
const getAreaName =  (codes, regions)=> { 
    if (codes.length === 0 || !codes[0]) {  
      return '--';  
    }
    const firstCode = codes[0];  
    const foundRegion = regions.find((region) => region.regionCode === firstCode);  
    
    if (!foundRegion) {  
     return '' 
    }  
    
    if (codes.length === 1) {  
      return foundRegion.regionName;  
    } else {  
      const childCodes = codes.slice(1);
      const childNames = getAreaName(childCodes, foundRegion.subList);
     return foundRegion.regionName + '/' + childNames;
    }
  }  

export { MY_TABLE_LIST_CLOUMN, DRAFT_TABLE_LIST_CLOUMN, HISTORY_TABLE_LIST_CLOUMN,getAreaData,removeEmpty,getProjectState,getAreaName,PROJECT_STATUS };
