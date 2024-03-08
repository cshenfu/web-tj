import {ref,onBeforeMount} from 'vue';
export function useProjectHandle() {
    let areaDataOptions = ref([]);
    onBeforeMount(async ()=> {
    })
    return {
        areaDataOptions
    }
}