import {PatternsService} from "~/services/patterns";

export default defineEventHandler((event) => {
    const id = getRouterParam(event, 'patternId')
    if (!id) throw new Error('Pattern ID is required')
    PatternsService.activatePattern(id)
})
