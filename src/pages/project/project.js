const MY_TABLE_LIST_CLOUMN= [
    {
        title: '项目编号', 
        width:120,
        dataIndex: 'value1',
        selfHeader:'selfName'
    },
    {
        title: '项目名称',
        width:300,
        dataIndex: 'value2',
    },
    {
        title: '项目区域',
        width: 400,
        dataIndex: 'value3',
    },
    {
        title: '状态',
        width: 140,
        scopedSlots: 'value4',
    },
    {
        title: '总容量/本期容量',
        width:160,
        scopedSlots: 'value5',
    },
    {
        title: '总投资金额',
        width: 150,
        dataIndex: 'value6',
    },
    {
        title: '项目资金比例',
        width:200,
        scopedSlots: 'value7',
    },
    {
        title: '收益率',
        width:100,
        scopedSlots: 'value8',
    },
    {
        title: '历史版本',
        width:100,
        scopedSlots: 'value9',
    },
    {
        title: '计算完成',
        width:146,
        dataIndex: 'value10',
    },
    {
        title: '创建时间',
        width:146,
        dataIndex: 'value11',
    },
    {
        title: '操作',
        scopedSlots: 'operation',
        width:116,
        fixed: 'right',
    },
]
const DRAFT_TABLE_LIST_CLOUMN= [
    {
        title: '项目编号', 
        dataIndex: 'value1',
        selfHeader:'selfName'
    },
    {
        title: '项目名称',
        dataIndex: 'value2',
    },
    {
        title: '项目区域',
        dataIndex: 'value3',
    },
    {
        title: '总容量/本期容量',
        scopedSlots: 'value5',
    },
   
    {
        title: '创建时间',
        dataIndex: 'value11',
    },
    {
        title: '操作',
        scopedSlots: 'operation',
    },
]
const HISTORY_TABLE_LIST_CLOUMN = [
    {
        title: '项目编号', 
        dataIndex: 'value1',
        selfHeader:'selfName'
    },
    {
        title: '项目名称',
        dataIndex: 'value2',
    },
    {
        title: '项目区域',
        dataIndex: 'value3',
    },
    {
        title: '状态',
        scopedSlots: 'value4',
    },
    {
        title: '总容量/本期容量',
        scopedSlots: 'value5',
    },
    {
        title: '总投资金额',
        dataIndex: 'value6',
    },
    {
        title: '项目资金比例',
        scopedSlots: 'value7',
    },
    {
        title: '收益率',
        scopedSlots: 'value8',
    },
    {
        title: '创建时间',
        dataIndex: 'value11',
    },
    {
        title: '操作',
        scopedSlots: 'operation',
        width:116,
        fixed: 'right',
    },
]
export{
    MY_TABLE_LIST_CLOUMN,
    DRAFT_TABLE_LIST_CLOUMN,
    HISTORY_TABLE_LIST_CLOUMN
}