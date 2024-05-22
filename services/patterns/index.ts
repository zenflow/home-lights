const patterns = [
    {
        id: 'smooth-jazz',
        name: 'Smooth Jazz',
        active: false,
        handler: () => {
            console.log('Activated pattern "Smooth Jazz"')
        }
    },
    {
        id: 'hard-rock',
        name: 'Hard Rock',
        active: false,
        handler: () => {
            console.log('Activated pattern "Hard Rock"')
        }
    }
]

export class PatternsService {
    static getPatterns() {
        return patterns.map(({id, name, active}) => ({id, name, active}))
    }
    static activatePattern(id: string) {
        const pattern = patterns.find(p => p.id === id)
        if (!pattern) {
            throw new Error(`Pattern "${id}" not found`)
        }
        for (const p of patterns) {
            p.active = false
        }
        pattern.active = true
        pattern.handler()
    }
    static deactivatePattern() {
        for (const p of patterns) {
            p.active = false
        }
    }
}
