// TODO: separate service
import type {Bulb, LightState} from "tplink-smarthome-api";
import smarthomeapi from 'tplink-smarthome-api'
const EXPECTED_BULB_COUNT = 2
let _bulbs: Bulb[] | null = null
async function getBulbs() {
    if (_bulbs) {
        return _bulbs
    }
    console.log('Discovering bulbs...')
    const client = new smarthomeapi.Client();
    const bulbs: Bulb[] = []
    client.startDiscovery({deviceTypes: ['bulb']})
    await new Promise(resolve => {
        client.on('device-new', (device) => {
            bulbs.push(device as Bulb)
            console.log(`Found bulb "${device.alias}" (${bulbs.length}/${EXPECTED_BULB_COUNT})`)
            if (bulbs.length >= EXPECTED_BULB_COUNT) {
                resolve(undefined)
            }
        })
    })
    client.stopDiscovery()
    bulbs.sort((a, b) => a.alias.localeCompare(b.alias)).reverse()
    console.log('Done discovering bulbs')
    _bulbs = bulbs
    return bulbs
}
getBulbs().catch(() => {
    console.error('Failed to discover bulbs')
    process.exit(1)
})

abstract class Pattern {
    active = false
    tick: number = 0 // subclass can read this
    lightStates: LightState[] = [] // subclass should mutate this
    tickInterval: number = 1000 // subclass should mutate this
    constructor(private bulbs: Bulb[]) {}
    async activate() {
        this.active = true
        this.lightStates = await Promise.all(this.bulbs.map(bulb => bulb.lighting.getLightState()))
        this.onInit()
        this.bulbs.forEach(((bulb, i) => bulb.lighting.setLightState(this.lightStates[i])))
        void this.loop()
    }
    private async loop () {
        while (true) {
            await new Promise(resolve => setTimeout(resolve, this.tickInterval))
            if (!this.active) {
                break
            }
            this.onTick()
            this.bulbs.forEach(((bulb, i) => bulb.lighting.setLightState(this.lightStates[i])))
            this.tick++
        }
    }
    deactivate() {
        this.active = false
    }
    abstract onInit(): void
    abstract onTick(): void
}

class SmoothJazzPattern extends Pattern {
    static id = 'smooth-jazz'
    static name = 'Smooth Jazz'
    onInit() {
        this.tickInterval = 1000
        this.lightStates = this.lightStates.map((lightState, i) => ({
            hue: i * 90,
            brightness: 100,
            saturation: 100,
            color_temp: 0,
            transition_period: 1000
        }))
    }
    onTick() {
        this.lightStates = this.lightStates.map((lightState, i) => {
            lightState.hue = (lightState.hue! + 30) % 360
            return lightState
        })
    }
}

class FunkyJazzPattern extends Pattern {
    static id = 'funky-jazz'
    static name = 'Funky Jazz'
    onInit() {
        this.tickInterval = 800
        this.lightStates = this.lightStates.map((lightState, i) => ({
            hue: i * 90,
            brightness: 100,
            saturation: 100,
            color_temp: 0,
            transition_period: 400
        }))
    }
    onTick() {
        this.lightStates = this.lightStates.map((lightState, i) => {
            lightState.hue = (lightState.hue! + 30) % 360
            return lightState
        })
    }
}

class HardRockPattern extends Pattern {
    static id = 'hard-rock'
    static name = 'Hard Rock'
    onInit() {
        this.tickInterval = 250
        this.lightStates = this.lightStates.map((lightState, i) => ({
            hue: i * 180,
            brightness: 100,
            saturation: 100,
            color_temp: 0,
            transition_period: 0,
        }))
    }
    onTick() {
        this.lightStates.reverse()
        this.lightStates = this.lightStates.map((lightState, i) => {
            lightState.hue = (lightState.hue! + 3) % 360
            return lightState
        })
    }
}

class PoliceSirenPattern extends Pattern {
    static id = 'police-siren'
    static name = 'Police Siren'
    onInit() {
        this.tickInterval = 250
        this.lightStates = this.lightStates.map((lightState, i) => ({
            hue: i % 2 === 0 ? 0 : 210,
            brightness: 100,
            saturation: 100,
            color_temp: 0,
            transition_period: 0,
        }))
    }
    onTick() {
        this.lightStates.reverse()
    }
}

const patterns = [
    SmoothJazzPattern,
    FunkyJazzPattern,
    HardRockPattern,
    PoliceSirenPattern,
]

let activePattern: Pattern | null = null

export class PatternsService {
    static getPatterns() {
        return patterns.map(pattern => {
            return {
                id: pattern.id,
                name: pattern.name,
                active: activePattern instanceof pattern
            }
        })
    }
    static async activatePattern(id: string) {
        const pattern = patterns.find(p => p.id === id)
        if (!pattern) {
            throw new Error(`Pattern "${id}" not found`)
        }
        activePattern?.deactivate()
        // TODO: clean up semantics
        activePattern = new pattern(await getBulbs())
        await activePattern.activate()
    }
    static async deactivatePattern() {
        activePattern?.deactivate()
        activePattern = null
    }
}