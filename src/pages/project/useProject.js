import {ref,onBeforeMount} from 'vue';
import {removeEmpty,getAreaName,getAreaData} from './project'
import {getProjectList} from '@/api/modules/project'
import useAreaDataStore from '@/pinia/modules/areaData'
export async  function  useProjectHandle(searchKey,page) {
    const dataLists = ref([]);
    const loading = ref(false);
    const areaCodeOptions = ref([]);
    const total = ref(0);
    let areaDataStore = useAreaDataStore();
    const initData = async(searchKey,page)=>{
        loading.value = true;
        let searchData = {
            provinceCode:searchKey.areaCode?.length > 0? searchKey.areaCode[0]:'',
            cityCode:searchKey.areaCode?.length > 0? searchKey.areaCode[1]:'',
            countyCode:searchKey.areaCode?.length > 0? searchKey.areaCode[2]:'',
            projectStatus:searchKey.projectStatus,
            minCurrentProjectCapacity:searchKey.minCurrentProjectCapacity,
            maxCurrentProjectCapacity:searchKey.maxCurrentProjectCapacity,
            startTime:  searchKey.dataTime?.length > 0 ? searchKey.dataTime[0]: '',
            endTime:  searchKey.dataTime?.length > 0 ? searchKey.dataTime[1]: '',
            projectName: searchKey.projectName,
            pageNo: page.value.pageNo,
            pageSize: page.value.pageSize,
        };
        let data = removeEmpty(searchData);
        return await getProjectList(data).then((res) => {
            dataLists.value = res.data?.list?.map((item) => {
                item.areaName = getAreaName([item.provinceCode,item.cityCode,item.districtCode], areaDataStore.areaArr);
                return item;
            })
            total.value = res.data?.total;
            loading.value = false;
        });
    }
    const getAllAreaData  = async(type)=> {
        if(type === 'init'){
            await getAreaData().then(async(res) => {
                areaCodeOptions.value = res.subList
                areaDataStore.areaArr = res.subList;
               await initData(searchKey,page);
            })
        }else{   
            await initData(searchKey,page);
        }

        return new Promise((resolve, reject) => {
            resolve({areaCodeOptions, dataLists, loading, total})
        })
    }
    return {
        getAllAreaData,
        initData,
    }
}