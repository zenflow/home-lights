import {PatternsService} from "~/services/patterns";

export default defineEventHandler(async (event) => {
    const id = getRouterParam(event, 'patternId')
    if (!id) throw new Error('Pattern ID is required')
    await PatternsService.activatePattern(id)
})
