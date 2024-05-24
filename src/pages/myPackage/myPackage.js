const OPENGING_RECORD_TABLE_LIST_CLOUMN = [
    {
        title: '开通日期',
        dataIndex: 'projectCode',
    },
    {
        title: '套餐类型',
        scopedSlots: 'projectName',
    },
    {
        title: '套餐次数',
        scopedSlots: 'areaCode',
    },
    {
        title: '套餐期限',
        scopedSlots: 'areaCode',
    },
    {
        title: '备注信息',
        scopedSlots: 'createTime',
    },

];
const USAGE_RECORD_TABLE_LIST_CLOUMN = [
    {
        title: '使用日期',
        dataIndex: 'projectCode',
    },
    {
        title: '项目ID',
        dataIndex: 'projectName',
    },
    {
        title: '使用触发条件',
        scopedSlots: 'areaCode',
    },
    {
        title: '消耗次数',
        scopedSlots: 'areaCode',
    }

];
export  {
    OPENGING_RECORD_TABLE_LIST_CLOUMN,
    USAGE_RECORD_TABLE_LIST_CLOUMN
}