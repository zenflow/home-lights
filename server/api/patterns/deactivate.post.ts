import {PatternsService} from "~/services/patterns";

export default defineEventHandler(async (event) => {
    await PatternsService.deactivatePattern()
})
