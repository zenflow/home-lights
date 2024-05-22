import {PatternsService} from "~/services/patterns";

export default defineEventHandler((event) => {
    PatternsService.deactivatePattern()
})
