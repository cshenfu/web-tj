import {ref,onBeforeMount} from 'vue';
import {getProvince} from '@/api/modules/base';
export function useProjectHandle() {
    let areaDataOptions = ref([]);
    const initGetAreaData = async () => {
        await getProvince().then(res => {
            if(res.code === 200){
                areaDataOptions.value = res.data
            }else{
                areaDataOptions.value =  []
            }
       });
    }
    onBeforeMount(()=> {
        initGetAreaData()
    })
    return {
        areaDataOptions
    }
}