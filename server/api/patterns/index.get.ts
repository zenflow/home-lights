import {PatternsService} from "~/services/patterns";

export default defineEventHandler((event) => {
    return PatternsService.getPatterns()
})
