const OPENGING_RECORD_TABLE_LIST_CLOUMN = [
    {
        title: '开通日期',
        dataIndex: 'createTimeSelf',
    },
    {
        title: '类型',
        scopedSlots: 'payWay',
    },
    {
        title: '次数',
        scopedSlots: 'payNum',
    },
    {
        title: '期限',
        scopedSlots: 'startTimeAndEndTime',
    },
    {
        title: '备注信息',
        scopedSlots: 'remark',
    }
];
const USAGE_RECORD_TABLE_LIST_CLOUMN = [
    {
        title: '使用日期',
        dataIndex: 'createTimeSelf',
    },
    {
        title: '项目编号',
        dataIndex: 'projectCode',
    },
    {
        title: '使用触发条件',
        scopedSlots: 'remark',
        width: '50%'
    },
    {
        title: '消耗次数',
        dataIndex: 'changeNum',
    }

];
export  {
    OPENGING_RECORD_TABLE_LIST_CLOUMN,
    USAGE_RECORD_TABLE_LIST_CLOUMN
}