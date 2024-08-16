import { defineStore } from 'pinia'
import piniaPersistConfig from "@/utils/persist"
const usePublicDataStore = defineStore('publicData', {
    state: () => ({
        headActiveKey: -1
    }),
  
    // persist: piniaPersistConfig('publicData', ['headActiveKey'])
})
export default usePublicDataStore