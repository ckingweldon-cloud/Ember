// =====================================================================
//  EMBER DEPTHS  -  co-op roguelike dungeon crawler
//  MakeCode Arcade  (paste into the JavaScript view, no extensions)
//
//  1-2 players.  Pick a class, fight through endless floors.
//  Each floor = 6 rooms:  combat, combat, special (shop / treasure /
//  rest), combat, elite, BOSS.  Every 5th floor has a giant boss.
//
//  MOVE      D-pad / arrows
//  ATTACK    hold A   (class weapon, soft auto-aim)
//  SPECIAL   B        (class ability, has a cooldown)
//  MENUS     B = next option,  A = confirm
//  P2        press A on the second controller to join
//
//  CLASSES
//   KNIGHT  sword arc (also parries shots) / whirlwind
//   RANGER  piercing arrows / arrow volley
//   MAGE    exploding fireball / frost nova (slows + clears shots)
//   ROGUE   fast daggers (crit bonus) / shadow step (dash + damage)
//
//  Collect gold, buy upgrades, find relics, build a monster of a hero.
// =====================================================================

namespace SpriteKind {
    export const PBullet = SpriteKind.create()
    export const EBullet = SpriteKind.create()
    export const Coin = SpriteKind.create()
    export const Pickup = SpriteKind.create()
    export const Chest = SpriteKind.create()
    export const Boss = SpriteKind.create()
    export const Hazard = SpriteKind.create()
    export const Fx = SpriteKind.create()
}

// =====================================================================
//  IMAGE HELPERS
// =====================================================================
function disc(im: Image, cx: number, cy: number, r: number, c: number) {
    for (let x = -r; x <= r; x++) {
        for (let y = -r; y <= r; y++) {
            if (x * x + y * y <= r * r) {
                im.setPixel(cx + x, cy + y, c)
            }
        }
    }
}

function ringPix(im: Image, cx: number, cy: number, r: number, c: number) {
    for (let k = 0; k < 48; k++) {
        let a = k * Math.PI * 2 / 48
        im.setPixel(cx + Math.round(Math.cos(a) * r), cy + Math.round(Math.sin(a) * r), c)
    }
}

function pulse(base: Image, from: number, to: number): Image {
    let a = base.clone()
    a.replace(from, to)
    return a
}

function goldify(src: Image): Image {
    let im = src.clone()
    for (let x = 0; x < im.width; x++) {
        for (let y = 0; y < im.height; y++) {
            let c = im.getPixel(x, y)
            if (c != 0 && c != 1 && c != 15) {
                im.setPixel(x, y, (x + y) % 2 == 0 ? 5 : 4)
            }
        }
    }
    return im
}

function makeOrb(r: number, c1: number, c2: number): Image {
    let s = r * 2 + 1
    let im = image.create(s, s)
    disc(im, r, r, r, c1)
    disc(im, r, r, Math.max(1, r - 1), c2)
    im.setPixel(r, r, 1)
    return im
}

function makeCoin(r: number, alt: boolean): Image {
    let s = r * 2 + 1
    let im = image.create(s, s)
    if (alt) {
        im.fillRect(r, 0, 1, s, 4)
        im.fillRect(r - 1, 1, 3, s - 2, 5)
    } else {
        disc(im, r, r, r, 4)
        disc(im, r, r, r - 1, 5)
        im.setPixel(r - 1, r - 1, 1)
    }
    return im
}

function makeHero(c: number, f: number, left: boolean): Image {
    let im = image.create(12, 14)
    let body = c == 0 ? 9 : (c == 1 ? 7 : (c == 2 ? 10 : 12))
    if (f == 0) {
        im.fillRect(3, 11, 2, 3, 14)
        im.fillRect(7, 11, 2, 2, 14)
    } else {
        im.fillRect(3, 11, 2, 2, 14)
        im.fillRect(7, 11, 2, 3, 14)
    }
    im.fillRect(3, 6, 6, 5, body)
    im.fillRect(1, 6, 2, 4, body)
    im.fillRect(9, 6, 2, 4, body)
    im.fillRect(4, 2, 4, 4, 13)
    im.setPixel(5, 3, 15)
    im.setPixel(7, 3, 15)
    if (c == 0) {
        im.fillRect(3, 1, 6, 2, 9)
        im.fillRect(5, 0, 2, 1, 2)
        im.fillRect(3, 9, 6, 1, 14)
        im.fillRect(11, 3, 1, 7, 1)
        im.fillRect(10, 8, 3, 1, 5)
    } else if (c == 1) {
        im.fillRect(3, 1, 6, 2, 7)
        im.fillRect(11, 3, 1, 8, 14)
        im.drawLine(10, 4, 10, 9, 1)
        im.fillRect(3, 9, 6, 1, 14)
    } else if (c == 2) {
        im.fillRect(3, 1, 6, 2, 10)
        im.fillRect(5, 0, 2, 1, 10)
        im.fillRect(2, 9, 8, 2, 12)
        im.fillRect(11, 3, 1, 9, 14)
        im.fillRect(10, 1, 3, 2, 5)
    } else {
        im.fillRect(3, 1, 6, 2, 12)
        im.fillRect(4, 4, 4, 2, 12)
        im.fillRect(3, 5, 6, 1, 2)
        im.fillRect(11, 6, 1, 3, 1)
        im.fillRect(0, 6, 1, 3, 1)
    }
    if (left) {
        im.flipX()
    }
    return im
}

function makeEnemy(t: number, f: number): Image {
    let im: Image
    if (t == 0) {
        im = image.create(10, 12)
        im.fillRect(2, 0, 6, 5, 1)
        im.fillRect(3, 2, 1, 2, f == 0 ? 15 : 2)
        im.fillRect(6, 2, 1, 2, f == 0 ? 15 : 2)
        im.fillRect(4, 4, 2, 1, 15)
        im.fillRect(4, 5, 2, 5, 1)
        im.fillRect(2, 6, 6, 1, 1)
        im.fillRect(2, 8, 6, 1, 1)
        im.fillRect(1, 6, 1, 4, 1)
        im.fillRect(8, 6, 1, 4, 1)
        if (f == 0) {
            im.fillRect(3, 10, 1, 2, 1)
            im.fillRect(6, 10, 1, 2, 1)
        } else {
            im.fillRect(2, 10, 1, 2, 1)
            im.fillRect(7, 10, 1, 2, 1)
        }
    } else if (t == 1) {
        im = f == 0 ? batImg.clone() : pulse(batImg, 11, 10)
    } else if (t == 2) {
        im = image.create(10, 12)
        im.fillRect(2, 0, 6, 2, 14)
        im.fillRect(3, 1, 4, 4, 7)
        im.setPixel(4, 3, 5)
        im.setPixel(6, 3, 5)
        im.setPixel(2, 2, 7)
        im.setPixel(7, 2, 7)
        im.fillRect(3, 5, 4, 5, 14)
        im.fillRect(8, 2, 1, 8, 13)
        im.drawLine(7, 3, 7, 9, 1)
        if (f == 0) {
            im.fillRect(3, 10, 1, 2, 14)
            im.fillRect(6, 10, 1, 2, 14)
        } else {
            im.fillRect(2, 10, 2, 2, 14)
            im.fillRect(6, 10, 2, 2, 14)
        }
    } else if (t == 3) {
        im = f == 0 ? slimeImg.clone() : pulse(slimeImg, 7, 6)
    } else if (t == 4) {
        im = image.create(7, 6)
        im.fillRect(1, 1, 5, 4, 7)
        im.fillRect(0, 2, 7, 3, 7)
        im.fillRect(1, 5, 5, 1, f == 0 ? 6 : 7)
        im.setPixel(2, 2, 15)
        im.setPixel(4, 2, 15)
    } else if (t == 5) {
        im = image.create(14, 14)
        im.fillRect(2, 4, 10, 8, 14)
        im.fillRect(3, 1, 8, 5, 14)
        im.fillRect(0, 0, 3, 2, 1)
        im.fillRect(11, 0, 3, 2, 1)
        im.setPixel(4, 3, 2)
        im.setPixel(9, 3, 2)
        im.fillRect(5, 4, 4, 2, 13)
        im.setPixel(6, 5, 15)
        im.setPixel(8, 5, 15)
        im.fillRect(4, 8, 6, 1, 13)
        if (f == 0) {
            im.fillRect(3, 12, 3, 2, 14)
            im.fillRect(8, 12, 3, 2, 14)
        } else {
            im.fillRect(2, 12, 3, 2, 14)
            im.fillRect(9, 12, 3, 2, 14)
        }
    } else if (t == 6) {
        im = image.create(10, 11)
        disc(im, 4, 6, 4, 12)
        im.setPixel(2, 4, 11)
        im.setPixel(3, 3, 11)
        im.setPixel(3, 6, 1)
        im.setPixel(5, 6, 1)
        im.fillRect(4, 1, 1, 2, 13)
        im.setPixel(5, 0, f == 0 ? 5 : 2)
        im.setPixel(6, 0, f == 0 ? 4 : 5)
    } else if (t == 7) {
        im = image.create(10, 12)
        im.fillRect(2, 0, 6, 5, 12)
        im.fillRect(3, 2, 4, 2, 15)
        im.setPixel(3, 3, f == 0 ? 5 : 9)
        im.setPixel(6, 3, f == 0 ? 5 : 9)
        im.fillRect(1, 5, 8, 5, 10)
        im.fillRect(0, 9, 10, 3, 12)
        im.setPixel(4, 7, 11)
        im.setPixel(5, 7, 11)
    } else {
        im = image.create(10, 12)
        im.fillRect(2, 0, 6, 3, 1)
        im.fillRect(1, 3, 8, 7, 1)
        im.fillRect(2, 3, 2, 2, 15)
        im.fillRect(6, 3, 2, 2, 15)
        im.fillRect(4, 6, 2, 2, 15)
        if (f == 0) {
            im.setPixel(1, 10, 1)
            im.setPixel(4, 10, 1)
            im.setPixel(7, 10, 1)
            im.fillRect(2, 11, 1, 1, 9)
        } else {
            im.setPixel(2, 10, 1)
            im.setPixel(5, 10, 1)
            im.setPixel(8, 10, 1)
            im.fillRect(7, 11, 1, 1, 9)
        }
    }
    return im
}

function makeBossImg(t: number, alt: boolean): Image {
    let b: Image
    if (t == 0) {
        b = image.create(32, 28)
        b.fillRect(2, 8, 28, 18, 7)
        b.fillRect(6, 4, 20, 6, 7)
        b.fillRect(0, 16, 32, 10, 7)
        b.drawRect(2, 8, 28, 18, 6)
        b.fillRect(8, 2, 16, 3, 5)
        b.fillRect(8, 0, 2, 3, 5)
        b.fillRect(15, 0, 2, 3, 5)
        b.fillRect(22, 0, 2, 3, 5)
        b.fillRect(8, 12, 6, 6, 1)
        b.fillRect(18, 12, 6, 6, 1)
        b.fillRect(alt ? 9 : 11, 14, 3, 3, 15)
        b.fillRect(alt ? 19 : 21, 14, 3, 3, 15)
        b.fillRect(10, 21, 12, 3, 15)
        b.fillRect(12, 21, 1, 2, 1)
        b.fillRect(16, 21, 1, 2, 1)
        b.fillRect(20, 21, 1, 2, 1)
        b.fillRect(0, 26, 32, 2, alt ? 6 : 7)
    } else if (t == 1) {
        b = image.create(28, 32)
        b.fillRect(8, 2, 12, 10, 1)
        b.fillRect(8, 0, 12, 2, 5)
        b.fillRect(8, 0, 2, 4, 5)
        b.fillRect(13, 0, 2, 4, 5)
        b.fillRect(18, 0, 2, 4, 5)
        b.fillRect(10, 5, 3, 3, 15)
        b.fillRect(15, 5, 3, 3, 15)
        b.fillRect(11, 6, 1, 1, alt ? 5 : 2)
        b.fillRect(16, 6, 1, 1, alt ? 5 : 2)
        b.fillRect(10, 10, 8, 2, 15)
        b.fillRect(11, 10, 1, 2, 1)
        b.fillRect(13, 10, 1, 2, 1)
        b.fillRect(15, 10, 1, 2, 1)
        b.fillRect(12, 12, 4, 16, 1)
        b.fillRect(6, 14, 16, 2, 1)
        b.fillRect(7, 18, 14, 2, 1)
        b.fillRect(8, 22, 12, 2, 1)
        b.fillRect(2, 14, 3, 14, 1)
        b.fillRect(23, 14, 3, 14, 1)
        b.fillRect(0, 28, 6, 3, alt ? 13 : 1)
        b.fillRect(22, 28, 6, 3, alt ? 13 : 1)
        b.fillRect(8, 27, 12, 3, 1)
        b.fillRect(8, 30, 3, 2, 1)
        b.fillRect(17, 30, 3, 2, 1)
    } else {
        b = image.create(36, 28)
        let wy = alt ? 12 : 5
        b.fillRect(0, wy, 10, 7, 4)
        b.fillRect(26, wy, 10, 7, 4)
        b.fillRect(2, wy + 1, 6, 2, 2)
        b.fillRect(28, wy + 1, 6, 2, 2)
        b.fillRect(8, 10, 20, 12, 2)
        b.fillRect(12, 4, 12, 10, 2)
        b.fillRect(12, 1, 2, 4, 14)
        b.fillRect(22, 1, 2, 4, 14)
        b.fillRect(14, 7, 3, 2, 5)
        b.fillRect(19, 7, 3, 2, 5)
        b.fillRect(14, 11, 8, 4, 3)
        b.setPixel(16, 12, 15)
        b.setPixel(19, 12, 15)
        b.fillRect(12, 15, 12, 6, 5)
        b.fillRect(16, 22, 4, 6, 2)
        b.fillRect(14, 26, 8, 2, alt ? 4 : 5)
    }
    return b
}

function makeChest(open: boolean): Image {
    let im = image.create(12, 10)
    if (open) {
        im.fillRect(0, 0, 12, 3, 14)
        im.fillRect(0, 5, 12, 5, 14)
        im.fillRect(1, 5, 10, 2, 5)
        im.fillRect(0, 0, 12, 1, 13)
    } else {
        im.fillRect(0, 2, 12, 8, 14)
        im.fillRect(0, 2, 12, 2, 13)
        im.fillRect(2, 2, 2, 8, 5)
        im.fillRect(8, 2, 2, 8, 5)
        im.fillRect(5, 5, 2, 3, 5)
        im.drawRect(0, 2, 12, 8, 15)
    }
    return im
}

function makeBolt(kind: number, ang: number): Image {
    let im = image.create(11, 11)
    let ux = Math.cos(ang)
    let uy = Math.sin(ang)
    if (kind == 1) {
        disc(im, 5, 5, 4, 2)
        disc(im, 5, 5, 3, 4)
        disc(im, 5, 5, 1, 5)
        return im
    }
    let len = kind == 0 ? 4 : 3
    im.drawLine(5 - Math.round(ux * len), 5 - Math.round(uy * len), 5 + Math.round(ux * len), 5 + Math.round(uy * len), kind == 0 ? 13 : 1)
    im.setPixel(5 + Math.round(ux * (len + 1)), 5 + Math.round(uy * (len + 1)), 1)
    im.setPixel(5 - Math.round(ux * len), 5 - Math.round(uy * len), kind == 0 ? 2 : 9)
    return im
}

function makeBlast(r: number, c1: number, c2: number, c3: number): Image {
    let s = r * 2 + 3
    let im = image.create(s, s)
    let c = r + 1
    disc(im, c, c, r, c1)
    disc(im, c, c, Math.max(1, r - 2), c2)
    disc(im, c, c, Math.max(1, r - 4), c3)
    disc(im, c, c, Math.max(1, r - 7), 1)
    return im
}

function makeBlastSet(maxR: number, c1: number, c2: number, c3: number): Image[] {
    return [
        makeBlast(Math.round(maxR * 0.4), c1, c2, c3),
        makeBlast(Math.round(maxR * 0.7), c1, c2, c3),
        makeBlast(maxR, c1, c2, c3),
        makeBlast(Math.round(maxR * 0.9), c1, c2, c3)
    ]
}

function makeTele(r: number, alt: boolean): Image {
    let s = r * 2 + 3
    let im = image.create(s, s)
    let c = r + 1
    for (let x = 0; x < s; x++) {
        for (let y = 0; y < s; y++) {
            let dx = x - c
            let dy = y - c
            if (dx * dx + dy * dy < r * r && (x + y) % 2 == 0) {
                im.setPixel(x, y, alt ? 2 : 3)
            }
        }
    }
    ringPix(im, c, c, r, alt ? 5 : 2)
    ringPix(im, c, c, r - 1, alt ? 5 : 2)
    return im
}

// existing literal art (validated sizes)
let batImg = img`
    cc......cc
    cbc.cc.cbc
    cbbcbbcbbc
    .cbbbbbbc.
    ..cb22bc..
    ...cbbc...
    ....cc....
`
let slimeImg = img`
    ....7777....
    ..77777777..
    .7777777777.
    777777777777
    771177771177
    77ff7777ff77
    777777777777
    .7777777777.
    ..77777777..
    ..66666666..
`
let heartImg = img`
    .22.22.
    2332222
    2222222
    .22222.
    ..222..
    ...2...
`

// ---------------------- generated art ----------------------
let heroImgs: Image[][] = []
for (let c = 0; c < 4; c++) {
    for (let f = 0; f < 2; f++) {
        heroImgs.push([makeHero(c, f, false), makeHero(c, f, true)])
    }
}
let eImg: Image[][] = []
let eliteImg: Image[][] = []
for (let t = 0; t < 9; t++) {
    let a = makeEnemy(t, 0)
    let b = makeEnemy(t, 1)
    eImg.push([a, b])
    eliteImg.push([goldify(a), goldify(b)])
}
let ghostEth: Image[] = [pulse(eImg[8][0], 1, 9), pulse(eImg[8][1], 1, 9)]
let bossImgs: Image[][] = []
for (let t = 0; t < 3; t++) {
    bossImgs.push([makeBossImg(t, false), makeBossImg(t, true)])
}
let chestClosed = makeChest(false)
let chestOpen = makeChest(true)
let coinA = makeCoin(2, false)
let coinB = makeCoin(2, true)
let coinBigA = makeCoin(3, false)
let coinBigB = makeCoin(3, true)
let orbRed = makeOrb(2, 2, 4)
let orbPurple = makeOrb(3, 10, 11)
let orbFire = makeOrb(2, 4, 5)
let blastFire: Image[][] = [makeBlastSet(10, 2, 4, 5), makeBlastSet(18, 2, 4, 5), makeBlastSet(30, 2, 4, 5)]
let blastIce: Image[][] = [makeBlastSet(10, 8, 9, 1), makeBlastSet(18, 8, 9, 1), makeBlastSet(34, 8, 9, 1)]

// =====================================================================
//  TABLES
// =====================================================================
let clsName = ["KNIGHT", "RANGER", "MAGE", "ROGUE"]
let clsA = ["SWORD ARC", "ARROWS", "FIREBALL", "DAGGERS"]
let clsB = ["WHIRLWIND", "VOLLEY", "FROST NOVA", "SHADOW STEP"]
let clsCol = [9, 7, 10, 2]
let clsCd = [380, 330, 620, 240]
let clsSp = [7000, 5500, 7500, 4500]

// enemy types: 0 skeleton 1 bat 2 archer 3 slime 4 slimeling 5 charger 6 bomber 7 caster 8 ghost
let tHp = [3, 1, 2, 4, 1, 7, 2, 3, 3]
let tSpd = [27, 44, 24, 21, 30, 25, 32, 19, 22]
let tGold = [2, 1, 2, 3, 1, 5, 3, 4, 4]
let tCost = [1, 1, 2, 2, 1, 3, 2, 3, 3]
let tPts = [10, 8, 18, 15, 5, 40, 22, 30, 30]

let thFloorA = [15, 14, 15, 14, 15]
let thFloorB = [12, 15, 8, 15, 10]
let thWall = [10, 7, 9, 2, 12]
let thMortar = [12, 14, 8, 14, 15]
let thAccent = [11, 6, 1, 4, 3]
let thName = ["THE CRYPT", "MOSSY CAVES", "FROZEN HALLS", "LAVA FORGE", "THE VOID"]
let modName = ["", "SWARM", "FRENZY", "BOUNTY", "TOUGH"]
let kindName = ["COMBAT", "TREASURE", "SHOP", "REST", "ELITE", "BOSS"]
let bossName = ["SLIME KING", "BONE LORD", "EMBER DRAKE"]

let relicName = ["VAMPIRE FANG", "EMBER CORE", "SPIKED ARMOR", "LUCKY CLOVER", "FROST RING", "GLASS HEART", "PHOENIX FEATHER", "BERSERK BAND", "SPARK CHARM", "WIND BOOTS"]
let relicDesc = ["KILLS CAN HEAL YOU", "KILLS EXPLODE", "HURT ENEMIES NEAR YOU", "MORE GOLD AND CRIT", "HITS SLOW ENEMIES", "+50% DMG  -1 MAX HP", "EXTRA LIFE", "FASTER WHEN LOW HP", "HITS CHAIN LIGHTNING", "MOVE FASTER"]
let relicOwned = [false, false, false, false, false, false, false, false, false, false]

let shopName = ["POTION", "+MAX HP", "+DAMAGE", "+ATK SPEED", "+MOVE SPEED", "+CRIT", "+MAGNET", "REVIVE TOKEN", "+LIFESTEAL", "MYSTERY RELIC"]
let shopBase = [18, 45, 50, 50, 30, 40, 20, 60, 55, 90]

// =====================================================================
//  STATE
// =====================================================================
let state = 0               // 0 = class select, 1 = playing, 2 = over
let players: Sprite[] = [null, null]
let preview: Sprite[] = [null, null]
let joined = [true, false]
let ready = [false, false]
let downed = [false, false]
let cls = [0, 1]
let hp = [6, 6]
let maxHp = 6
let shieldUntil = [0, 0]
let nextAtk = [0, 0]
let nextSpec = [0, 0]
let specTotal = [1, 1]
let faceX = [1, 1]
let faceY = [0, 0]
let startAt = 0

// team stats
let dmgMul = 1
let cdMul = 1
let critCh = 5
let moveSpd = 62
let coinMag = 30
let lifeKill = 0
let explodeKill = false
let thorns = false
let goldMul = 1
let slowHit = false
let berserk = false
let chain = 0
let revives = 0
let gold = 0

// run
let floorN = 1
let roomIdx = 1
let roomKind = 0
let roomCleared = false
let doorLock = 0
let theme = 0
let floorMod = 0
let kills = 0
let score = 0
let startTime = 0
let uidCounter = 1
let expDepth = 0

// room spawning
let queue: number[] = []
let nextQ = 0
let spT: number[] = []
let spX: number[] = []
let spY: number[] = []
let spAt: number[] = []
let spScale: number[] = []

// decoration
let detX: number[] = []
let detY: number[] = []
let detT: number[] = []

// boss
let boss: Sprite = null
let bossType = 0
let bossHp = 0
let bossMax = 1
let bossT1 = 0
let bossT2 = 0
let bossT3 = 0
let bossT4 = 0
let bossT5 = 0
let bossSt = 0
let bossDx = 0
let bossDy = 0

// menu
let menuOpen = false
let menuKind = 0
let menuIds: number[] = []
let menuCost: number[] = []
let menuSel = 0

// =====================================================================
//  SMALL HELPERS
// =====================================================================
function setD(s: Sprite, key: string, value: number) {
    if (!s.data) {
        s.data = {}
    }
    s.data[key] = value
}

function getD(s: Sprite, key: string): number {
    if (!s.data) {
        return 0
    }
    let v = s.data[key]
    return v ? v : 0
}

function ctrl(i: number): controller.Controller {
    if (i == 0) {
        return controller.player1
    }
    return controller.player2
}

function idx(p: Sprite): number {
    return p == players[0] ? 0 : 1
}

function sfx(m: music.Melody) {
    music.play(music.melodyPlayable(m), music.PlaybackMode.InBackground)
}

function newUid(): number {
    uidCounter += 1
    return uidCounter
}

function addScore(n: number) {
    score += n
    info.setScore(score)
}

function pad2(n: number): string {
    return n < 10 ? "0" + n : "" + n
}

function popText(text: string, x: number, y: number, color: number) {
    let t = image.create(text.length * 6 + 2, 9)
    t.print(text, 1, 1, color, image.font5)
    let s = sprites.create(t, SpriteKind.Fx)
    s.setFlag(SpriteFlag.Ghost, true)
    s.setPosition(x, y)
    s.vy = -22
    s.lifespan = 750
    s.z = 100
}

function banner(title: string, sub: string) {
    let b = image.create(160, 28)
    b.printCenter(title, 3, 5, image.font8)
    b.printCenter(sub, 16, 1, image.font5)
    let s = sprites.create(b, SpriteKind.Fx)
    s.setFlag(SpriteFlag.Ghost, true)
    s.setPosition(80, 58)
    s.vy = -5
    s.lifespan = 2100
    s.z = 100
}

function spawnBlast(x: number, y: number, size: number, ice: boolean) {
    let fr = ice ? blastIce[size] : blastFire[size]
    let s = sprites.create(fr[0], SpriteKind.Fx)
    s.setPosition(x, y)
    s.setFlag(SpriteFlag.Ghost, true)
    s.z = 50
    animation.runImageAnimation(s, fr, 55, false)
    s.lifespan = 240
}

function nearestPlayer(x: number, y: number): Sprite {
    let best: Sprite = null
    let bd = 99999
    for (let p of players) {
        if (p != null) {
            let d = (p.x - x) * (p.x - x) + (p.y - y) * (p.y - y)
            if (d < bd) {
                bd = d
                best = p
            }
        }
    }
    return best
}

function anyAlive(): boolean {
    return players[0] != null || players[1] != null
}

function clampS(s: Sprite, x0: number, x1: number, y0: number, y1: number) {
    if (s.x < x0) {
        s.x = x0
    }
    if (s.x > x1) {
        s.x = x1
    }
    if (s.y < y0) {
        s.y = y0
    }
    if (s.y > y1) {
        s.y = y1
    }
}

function steer(e: Sprite, tx: number, ty: number, spd: number) {
    let dx = tx - e.x
    let dy = ty - e.y
    let d = Math.sqrt(dx * dx + dy * dy) + 0.01
    e.vx = dx / d * spd
    e.vy = dy / d * spd
}

function critNow(i: number): number {
    return critCh + (cls[i] == 3 ? 15 : 0)
}

// =====================================================================
//  ROOM DRAWING (background renderable)
// =====================================================================
function genDetails() {
    detX = []
    detY = []
    detT = []
    for (let k = 0; k < 26; k++) {
        detX.push(Math.randomRange(10, 148))
        detY.push(Math.randomRange(28, 108))
        detT.push(Math.randomRange(0, 2))
    }
}

function drawRoom(t: Image) {
    let now = game.runtime()
    t.fillRect(0, 0, 160, 120, 15)
    for (let gx = 0; gx < 160; gx += 16) {
        for (let gy = 24; gy < 120; gy += 16) {
            let alt = (Math.idiv(gx, 16) + Math.idiv(gy - 24, 16)) % 2 == 0
            t.fillRect(gx, gy, 16, 16, alt ? thFloorA[theme] : thFloorB[theme])
        }
    }
    let ac = thAccent[theme]
    for (let k = 0; k < detX.length; k++) {
        if (detT[k] == 0) {
            t.setPixel(detX[k], detY[k], ac)
        } else if (detT[k] == 1) {
            t.setPixel(detX[k], detY[k], ac)
            t.setPixel(detX[k] + 1, detY[k], ac)
            t.setPixel(detX[k], detY[k] + 1, ac)
        } else {
            t.drawLine(detX[k], detY[k], detX[k] + 3, detY[k] + 2, ac)
        }
    }
    let w = thWall[theme]
    let m = thMortar[theme]
    t.fillRect(0, 14, 160, 10, w)
    t.fillRect(0, 112, 160, 8, w)
    t.fillRect(0, 24, 8, 88, w)
    t.fillRect(152, 24, 8, 88, w)
    t.fillRect(0, 18, 160, 1, m)
    t.fillRect(0, 23, 160, 1, m)
    for (let x = 0; x < 160; x += 12) {
        t.fillRect(x, 14, 1, 4, m)
        t.fillRect(x + 6, 19, 1, 4, m)
    }
    for (let y = 24; y < 112; y += 6) {
        t.fillRect(0, y, 8, 1, m)
        t.fillRect(152, y, 8, 1, m)
    }
    t.fillRect(0, 116, 160, 1, m)
    t.fillRect(8, 24, 144, 1, 15)
    t.fillRect(8, 111, 144, 1, 15)
    t.fillRect(8, 24, 1, 88, 15)
    t.fillRect(151, 24, 1, 88, 15)

    // door
    let open = state == 1 && roomCleared
    if (open) {
        t.fillRect(70, 14, 20, 11, m)
        t.fillRect(72, 15, 16, 10, 15)
        let arrow = Math.idiv(now, 300) % 2
        t.fillRect(79, 17 + arrow * 2, 2, 1, 5)
        t.fillRect(78, 18 + arrow * 2, 4, 1, 5)
        t.fillRect(77, 19 + arrow * 2, 6, 1, 5)
    } else {
        t.fillRect(70, 14, 20, 11, m)
        t.fillRect(72, 15, 16, 10, 14)
        for (let x = 73; x < 88; x += 3) {
            t.fillRect(x, 15, 1, 10, 15)
        }
        t.fillRect(79, 19, 2, 3, 5)
    }

    // torches
    let fr = Math.idiv(now, 110) % 3
    let torchX = [24, 136, 56, 104]
    for (let k = 0; k < 4; k++) {
        let tx = torchX[k]
        t.fillRect(tx, 18, 2, 4, 14)
        t.fillRect(tx - 1, 15, 4, 3, fr == 1 ? 5 : 4)
        t.fillRect(tx, 14 - (fr % 2), 2, 3, fr == 2 ? 4 : 5)
        if (fr == 0) {
            t.setPixel(tx, 13, 1)
        }
    }
}

scene.createRenderable(-10, function (target: Image, camera: scene.Camera) {
    drawRoom(target)
})

// =====================================================================
//  HUD (foreground renderable)
// =====================================================================
function drawHeart(t: Image, x: number, y: number, c: number) {
    t.fillRect(x, y, 2, 1, c)
    t.fillRect(x + 3, y, 2, 1, c)
    t.fillRect(x, y + 1, 5, 1, c)
    t.fillRect(x + 1, y + 2, 3, 1, c)
    t.fillRect(x + 2, y + 3, 1, 1, c)
}

function drawPlayerHud(t: Image, i: number, x: number, now: number) {
    t.print("P" + (i + 1), x, 2, clsCol[cls[i]], image.font5)
    for (let h = 0; h < maxHp; h++) {
        let col = h < hp[i] ? 2 : 12
        if (downed[i]) {
            col = 12
        }
        drawHeart(t, x + 14 + (h % 6) * 6, 1 + Math.idiv(h, 6) * 5, col)
    }
    let left = nextSpec[i] - now
    let frac = left <= 0 ? 1 : 1 - left / specTotal[i]
    t.fillRect(x, 11, 44, 2, 12)
    t.fillRect(x, 11, Math.max(0, Math.round(44 * frac)), 2, left <= 0 ? clsCol[cls[i]] : 13)
}

scene.createRenderable(90, function (target: Image, camera: scene.Camera) {
    let now = game.runtime()
    if (state == 0) {
        target.printCenter("EMBER DEPTHS", 3, 5, image.font8)
        target.printCenter("CO-OP DUNGEON CRAWLER", 15, 9, image.font5)
        for (let i = 0; i < 2; i++) {
            let x0 = i == 0 ? 6 : 86
            target.drawRect(x0, 27, 68, 82, joined[i] ? (ready[i] ? 7 : clsCol[cls[i]]) : 12)
            if (joined[i]) {
                target.print("PLAYER " + (i + 1), x0 + 4, 30, 1, image.font5)
                target.print(clsName[cls[i]], x0 + 10, 70, clsCol[cls[i]], image.font8)
                target.print("A: " + clsA[cls[i]], x0 + 4, 81, 1, image.font5)
                target.print("B: " + clsB[cls[i]], x0 + 4, 89, 1, image.font5)
                if (ready[i]) {
                    target.print("READY!", x0 + 4, 99, 7, image.font5)
                } else {
                    target.print("< >  A:GO", x0 + 4, 99, 5, image.font5)
                }
            } else {
                target.print("PLAYER " + (i + 1), x0 + 4, 30, 12, image.font5)
                if (Math.idiv(now, 500) % 2 == 0) {
                    target.print("PRESS A", x0 + 10, 62, 3, image.font8)
                    target.print("TO JOIN", x0 + 10, 74, 3, image.font8)
                }
            }
        }
        if (ready[0] && !joined[1]) {
            let secs = Math.max(0, Math.ceil((startAt - now) / 1000))
            target.printCenter("STARTING IN " + secs, 112, 5, image.font5)
        }
        return
    }
    // in-game HUD
    target.fillRect(0, 0, 160, 14, 15)
    for (let i = 0; i < 2; i++) {
        if (joined[i]) {
            drawPlayerHud(target, i, i == 0 ? 3 : 108, now)
        }
    }
    target.printCenter("$" + gold, 1, 5, image.font5)
    target.printCenter("F" + floorN + "-" + roomIdx, 8, 9, image.font5)
    if (!joined[1] && Math.idiv(now, 600) % 2 == 0) {
        target.print("P2:A", 126, 2, 3, image.font5)
    }
    // relic pips
    let px = 10
    for (let k = 0; k < 10; k++) {
        if (relicOwned[k]) {
            target.fillRect(px, 114, 4, 4, 5)
            target.drawRect(px, 114, 4, 4, 15)
            px += 6
        }
    }
    if (revives > 0) {
        target.print("x" + revives, 138, 113, 2, image.font5)
    }
    // elite bars
    for (let e of sprites.allOfKind(SpriteKind.Enemy)) {
        if (getD(e, "el") > 0) {
            let mhp = getD(e, "mhp")
            let w = Math.max(0, Math.round(16 * getD(e, "hp") / mhp))
            target.fillRect(Math.round(e.x) - 8, Math.round(e.y) - 12, 16, 2, 12)
            target.fillRect(Math.round(e.x) - 8, Math.round(e.y) - 12, w, 2, 5)
        }
    }
    if (boss != null) {
        target.fillRect(30, 26, 100, 4, 12)
        target.fillRect(30, 26, Math.max(0, Math.round(100 * bossHp / bossMax)), 4, 2)
        target.drawRect(29, 25, 102, 6, 1)
        target.printCenter(bossName[bossType], 32, 1, image.font5)
    }
    // menu
    if (menuOpen) {
        target.fillRect(14, 28, 132, 78, 15)
        target.drawRect(14, 28, 132, 78, 5)
        if (menuKind == 0) {
            target.print("SHOP", 20, 32, 5, image.font8)
            target.print("$" + gold, 108, 33, 5, image.font5)
        } else {
            target.print("CHOOSE A RELIC", 20, 32, 5, image.font5)
        }
        for (let k = 0; k < menuIds.length; k++) {
            let id = menuIds[k]
            let nm = ""
            if (id < 0) {
                nm = "LEAVE SHOP"
            } else if (menuKind == 0) {
                nm = shopName[id]
            } else {
                nm = relicName[id]
            }
            let y = 46 + k * 10
            let col = k == menuSel ? 5 : 1
            target.print((k == menuSel ? "> " : "  ") + nm, 20, y, col, image.font5)
            if (menuKind == 0 && id >= 0) {
                target.print("$" + menuCost[k], 116, y, menuCost[k] <= gold ? 7 : 2, image.font5)
            }
        }
        if (menuKind == 1) {
            target.printCenter(relicDesc[menuIds[menuSel]], 88, 9, image.font5)
        }
        target.printCenter("B: NEXT    A: CHOOSE", 97, 12, image.font5)
    }
})

// =====================================================================
//  PLAYERS
// =====================================================================
function spawnPlayer(i: number, life: number) {
    let s = sprites.create(heroImgs[cls[i] * 2][0], SpriteKind.Player)
    s.setPosition(i == 0 ? 70 : 90, 98)
    s.z = 10
    ctrl(i).moveSprite(s, moveSpd, moveSpd)
    players[i] = s
    joined[i] = true
    downed[i] = false
    hp[i] = Math.min(maxHp, life)
    shieldUntil[i] = game.runtime() + 2000
    s.startEffect(effects.rings, 500)
}

function healPlayer(i: number, n: number) {
    if (players[i] != null) {
        hp[i] = Math.min(maxHp, hp[i] + n)
    }
}

function healAll(n: number) {
    for (let i = 0; i < 2; i++) {
        healPlayer(i, n)
    }
}

function killPlayer(i: number) {
    let p = players[i]
    players[i] = null
    downed[i] = true
    scene.cameraShake(7, 400)
    p.destroy(effects.fire, 400)
    sfx(music.bigCrash)
    if (!anyAlive() && state == 1) {
        state = 2
        info.setScore(score)
        game.over(false, effects.melt)
    }
}

function damagePlayer(i: number, amt: number) {
    if (state != 1 || players[i] == null || amt <= 0) {
        return
    }
    let now = game.runtime()
    if (now < shieldUntil[i]) {
        return
    }
    let p = players[i]
    hp[i] -= amt
    shieldUntil[i] = now + 1000
    scene.cameraShake(4, 200)
    p.startEffect(effects.fire, 160)
    sfx(music.smallCrash)
    if (thorns) {
        spawnBlast(p.x, p.y, 1, false)
        for (let e of sprites.allOfKind(SpriteKind.Enemy)) {
            if (Math.abs(e.x - p.x) < 30 && Math.abs(e.y - p.y) < 30) {
                hurtEnemy(e, 4 * dmgMul, p.x, p.y)
            }
        }
    }
    if (hp[i] <= 0) {
        if (revives > 0) {
            revives -= 1
            hp[i] = Math.ceil(maxHp / 2)
            shieldUntil[i] = now + 2500
            popText("REVIVED!", p.x, p.y - 12, 5)
            spawnBlast(p.x, p.y, 1, false)
            sfx(music.powerUp)
        } else {
            killPlayer(i)
        }
    }
}

// =====================================================================
//  COMBAT: damage, kills, drops
// =====================================================================
function dropCoin(x: number, y: number, v: number) {
    let big = v >= 5
    let c = sprites.create(big ? coinBigA : coinA, SpriteKind.Coin)
    animation.runImageAnimation(c, big ? [coinBigA, coinBigB] : [coinA, coinB], 160, true)
    c.setPosition(x + Math.randomRange(-4, 4), y + Math.randomRange(-4, 4))
    c.lifespan = 25000
    c.z = 2
    setD(c, "v", v)
}

function dropGold(x: number, y: number, total: number) {
    let n = total
    let drops = 0
    while (n >= 5 && drops < 6) {
        dropCoin(x, y, 5)
        n -= 5
        drops += 1
    }
    while (n > 0 && drops < 8) {
        dropCoin(x, y, 1)
        n -= 1
        drops += 1
    }
}

function dropHeart(x: number, y: number) {
    let h = sprites.create(heartImg, SpriteKind.Pickup)
    h.setPosition(x, y)
    h.lifespan = 15000
    h.z = 2
}

function lowestHpIdx(): number {
    let best = -1
    for (let i = 0; i < 2; i++) {
        if (players[i] != null) {
            if (best < 0 || hp[i] < hp[best]) {
                best = i
            }
        }
    }
    return best
}

function killEnemy(e: Sprite) {
    if (e.kind() != SpriteKind.Enemy) {
        return
    }
    let t = getD(e, "type")
    let scale = getD(e, "el")
    kills += 1
    addScore(tPts[t] * (scale > 0 ? 4 : 1))
    let g = Math.ceil(tGold[t] * goldMul * (floorMod == 3 ? 1.5 : 1) * (scale > 0 ? 3 : 1))
    dropGold(e.x, e.y, g)
    if (Math.percentChance(3)) {
        dropHeart(e.x, e.y)
    }
    let who = lowestHpIdx()
    if (who >= 0 && lifeKill > 0 && Math.percentChance(lifeKill)) {
        healPlayer(who, 1)
        popText("+1", players[who].x, players[who].y - 12, 7)
    }
    // slime splits
    if (t == 3) {
        addPending(4, e.x - 6, e.y, 0, game.runtime() - 600)
        addPending(4, e.x + 6, e.y, 0, game.runtime() - 600)
    }
    // bomber going off
    if (t == 6 && getD(e, "st") == 1) {
        spawnBlast(e.x, e.y, 1, false)
        scene.cameraShake(3, 150)
        for (let i = 0; i < 2; i++) {
            let p = players[i]
            if (p != null && Math.abs(p.x - e.x) < 30 && Math.abs(p.y - e.y) < 30) {
                damagePlayer(i, 2)
            }
        }
    }
    let ex = e.x
    let ey = e.y
    e.setKind(SpriteKind.Fx)
    e.setFlag(SpriteFlag.Ghost, true)
    e.vx = 0
    e.vy = 0
    e.destroy(effects.disintegrate, 120)
    if (scale > 0) {
        popText("ELITE DOWN", ex, ey - 8, 5)
        scene.cameraShake(3, 200)
    }
    sfx(music.zapped)
    if (explodeKill && expDepth < 3) {
        expDepth += 1
        spawnBlast(ex, ey, 0, false)
        for (let o of sprites.allOfKind(SpriteKind.Enemy)) {
            if (Math.abs(o.x - ex) < 22 && Math.abs(o.y - ey) < 22) {
                applyDamage(o, 3 * dmgMul)
            }
        }
        if (boss != null && Math.abs(boss.x - ex) < 26 && Math.abs(boss.y - ey) < 26) {
            hurtBoss(3 * dmgMul, ex, ey)
        }
        expDepth -= 1
    }
}

function applyDamage(e: Sprite, d: number) {
    if (e.kind() != SpriteKind.Enemy) {
        return
    }
    if (getD(e, "eth") == 1) {
        return
    }
    let h = getD(e, "hp") - d
    if (h <= 0) {
        killEnemy(e)
    } else {
        setD(e, "hp", h)
        e.startEffect(effects.ashes, 60)
    }
}

function hurtEnemy(e: Sprite, d: number, fx: number, fy: number) {
    if (e.kind() != SpriteKind.Enemy || getD(e, "eth") == 1) {
        return
    }
    let dd = d
    // crit uses best alive player's chance
    let ci = lowestHpIdx()
    let cc = ci >= 0 ? critNow(ci) : critCh
    if (Math.percentChance(cc)) {
        dd = d * 2
        popText("CRIT", e.x, e.y - 8, 5)
    }
    let dx = e.x - fx
    let dy = e.y - fy
    let dl = Math.sqrt(dx * dx + dy * dy) + 0.01
    e.x += dx / dl * 2
    e.y += dy / dl * 2
    if (slowHit) {
        setD(e, "slow", game.runtime() + 1000)
    }
    if (chain > 0 && Math.percentChance(chain)) {
        let best: Sprite = null
        let bd = 3000
        for (let o of sprites.allOfKind(SpriteKind.Enemy)) {
            if (o != e) {
                let od = (o.x - e.x) * (o.x - e.x) + (o.y - e.y) * (o.y - e.y)
                if (od < bd) {
                    bd = od
                    best = o
                }
            }
        }
        if (best != null) {
            let ln = image.create(Math.abs(Math.round(best.x - e.x)) + 2, Math.abs(Math.round(best.y - e.y)) + 2)
            ln.drawLine(best.x > e.x ? 0 : ln.width - 1, best.y > e.y ? 0 : ln.height - 1, best.x > e.x ? ln.width - 1 : 0, best.y > e.y ? ln.height - 1 : 0, 9)
            let ls = sprites.create(ln, SpriteKind.Fx)
            ls.setPosition((e.x + best.x) / 2, (e.y + best.y) / 2)
            ls.setFlag(SpriteFlag.Ghost, true)
            ls.lifespan = 90
            ls.z = 30
            applyDamage(best, dd * 0.5)
        }
    }
    applyDamage(e, dd)
}

// =====================================================================
//  ATTACKS
// =====================================================================
function aimDir(i: number, range: number): number[] {
    let p = players[i]
    let fx = faceX[i]
    let fy = faceY[i]
    let bx = fx
    let by = fy
    let bestDot = 0.82
    for (let e of sprites.allOfKind(SpriteKind.Enemy)) {
        let dx = e.x - p.x
        let dy = e.y - p.y
        let d = Math.sqrt(dx * dx + dy * dy)
        if (d > 1 && d < range && getD(e, "eth") == 0) {
            let dot = (dx * fx + dy * fy) / d
            if (dot > bestDot) {
                bestDot = dot
                bx = dx / d
                by = dy / d
            }
        }
    }
    if (boss != null) {
        let dx = boss.x - p.x
        let dy = boss.y - p.y
        let d = Math.sqrt(dx * dx + dy * dy)
        if (d > 1 && d < range + 20) {
            let dot = (dx * fx + dy * fy) / d
            if (dot > bestDot) {
                bestDot = dot
                bx = dx / d
                by = dy / d
            }
        }
    }
    return [bx, by]
}

function shootBolt(p: Sprite, ang: number, speed: number, kind: number, d: number, pierce: number) {
    let b = sprites.createProjectileFromSprite(makeBolt(kind, ang), p, Math.cos(ang) * speed, Math.sin(ang) * speed)
    b.setKind(SpriteKind.PBullet)
    b.lifespan = kind == 2 ? 520 : 1300
    b.z = 12
    setD(b, "k", kind)
    setD(b, "d", d)
    setD(b, "pr", pierce)
    setD(b, "last", -1)
    if (kind == 1) {
        b.startEffect(effects.fire, 400)
    }
}

function swordArc(p: Sprite, ang: number) {
    let ux = Math.cos(ang)
    let uy = Math.sin(ang)
    let im = image.create(28, 28)
    for (let r = 9; r <= 13; r++) {
        for (let k = -11; k <= 11; k++) {
            let a = ang + k * 0.11
            im.setPixel(14 + Math.round(Math.cos(a) * r), 14 + Math.round(Math.sin(a) * r), r == 13 ? 1 : (r == 12 ? 9 : 8))
        }
    }
    let s = sprites.create(im, SpriteKind.Fx)
    s.setPosition(p.x + ux * 6, p.y + uy * 6)
    s.setFlag(SpriteFlag.Ghost, true)
    s.lifespan = 110
    s.z = 20
    let dm = 3.2 * dmgMul
    for (let e of sprites.allOfKind(SpriteKind.Enemy)) {
        let dx = e.x - p.x
        let dy = e.y - p.y
        let d = Math.sqrt(dx * dx + dy * dy) + 0.01
        if (d < 30 && (d < 10 || (dx * ux + dy * uy) / d > 0.2)) {
            hurtEnemy(e, dm, p.x, p.y)
        }
    }
    if (boss != null) {
        let dx = boss.x - p.x
        let dy = boss.y - p.y
        let d = Math.sqrt(dx * dx + dy * dy) + 0.01
        if (d < 38 && (dx * ux + dy * uy) / d > 0.1) {
            hurtBoss(dm, p.x, p.y)
        }
    }
    for (let b of sprites.allOfKind(SpriteKind.EBullet)) {
        let dx = b.x - p.x
        let dy = b.y - p.y
        let d = Math.sqrt(dx * dx + dy * dy) + 0.01
        if (d < 28 && (dx * ux + dy * uy) / d > 0) {
            b.destroy(effects.disintegrate, 60)
        }
    }
}

function doAttack(i: number, now: number) {
    let p = players[i]
    let c = cls[i]
    let cd = clsCd[c] * cdMul
    if (berserk && hp[i] <= 2) {
        cd = cd * 0.7
    }
    nextAtk[i] = now + cd
    if (c == 0) {
        let a = aimDir(i, 36)
        swordArc(p, Math.atan2(a[1], a[0]))
    } else if (c == 1) {
        let a = aimDir(i, 120)
        shootBolt(p, Math.atan2(a[1], a[0]), 175, 0, 2.2 * dmgMul, 2)
    } else if (c == 2) {
        let a = aimDir(i, 120)
        shootBolt(p, Math.atan2(a[1], a[0]), 105, 1, 3.4 * dmgMul, 0)
    } else {
        let a = aimDir(i, 100)
        let ang = Math.atan2(a[1], a[0])
        shootBolt(p, ang - 0.08, 200, 2, 1.7 * dmgMul, 0)
        shootBolt(p, ang + 0.08, 200, 2, 1.7 * dmgMul, 0)
    }
}

function useSpecial(i: number) {
    let p = players[i]
    if (state != 1 || p == null || menuOpen) {
        return
    }
    let now = game.runtime()
    if (now < nextSpec[i]) {
        return
    }
    let c = cls[i]
    let total = clsSp[c] * (0.5 + cdMul * 0.5)
    nextSpec[i] = now + total
    specTotal[i] = total
    if (c == 0) {
        // whirlwind
        spawnBlast(p.x, p.y, 2, false)
        scene.cameraShake(3, 150)
        shieldUntil[i] = Math.max(shieldUntil[i], now + 500)
        for (let e of sprites.allOfKind(SpriteKind.Enemy)) {
            if (Math.abs(e.x - p.x) < 36 && Math.abs(e.y - p.y) < 36) {
                hurtEnemy(e, 4.5 * dmgMul, p.x, p.y)
            }
        }
        if (boss != null && Math.abs(boss.x - p.x) < 44 && Math.abs(boss.y - p.y) < 44) {
            hurtBoss(6 * dmgMul, p.x, p.y)
        }
        for (let b of sprites.allOfKind(SpriteKind.EBullet)) {
            if (Math.abs(b.x - p.x) < 36 && Math.abs(b.y - p.y) < 36) {
                b.destroy(effects.disintegrate, 60)
            }
        }
    } else if (c == 1) {
        // volley
        let base = Math.atan2(faceY[i], faceX[i])
        for (let k = 0; k < 10; k++) {
            shootBolt(p, base + k * Math.PI * 2 / 10, 165, 0, 2 * dmgMul, 1)
        }
    } else if (c == 2) {
        // frost nova
        spawnBlast(p.x, p.y, 2, true)
        scene.cameraShake(3, 150)
        for (let e of sprites.allOfKind(SpriteKind.Enemy)) {
            if (Math.abs(e.x - p.x) < 50 && Math.abs(e.y - p.y) < 50) {
                setD(e, "slow", now + 2500)
                hurtEnemy(e, 3.5 * dmgMul, p.x, p.y)
            }
        }
        if (boss != null && Math.abs(boss.x - p.x) < 58 && Math.abs(boss.y - p.y) < 58) {
            hurtBoss(5 * dmgMul, p.x, p.y)
        }
        for (let b of sprites.allOfKind(SpriteKind.EBullet)) {
            if (Math.abs(b.x - p.x) < 50 && Math.abs(b.y - p.y) < 50) {
                b.destroy(effects.disintegrate, 60)
            }
        }
    } else {
        // shadow step
        let a = aimDir(i, 60)
        let sx = p.x
        let sy = p.y
        let nx = sx + a[0] * 56
        let ny = sy + a[1] * 56
        spawnBlast(sx, sy, 0, true)
        p.setPosition(nx, ny)
        clampS(p, 12, 148, 28, 106)
        shieldUntil[i] = Math.max(shieldUntil[i], now + 700)
        spawnBlast(p.x, p.y, 0, true)
        for (let e of sprites.allOfKind(SpriteKind.Enemy)) {
            let hit = false
            for (let s = 0; s <= 6; s++) {
                let qx = sx + (p.x - sx) * s / 6
                let qy = sy + (p.y - sy) * s / 6
                if (Math.abs(e.x - qx) < 14 && Math.abs(e.y - qy) < 14) {
                    hit = true
                }
            }
            if (hit) {
                hurtEnemy(e, 4 * dmgMul, sx, sy)
            }
        }
        if (boss != null && Math.abs(boss.x - (sx + p.x) / 2) < 30 && Math.abs(boss.y - (sy + p.y) / 2) < 30) {
            hurtBoss(5 * dmgMul, sx, sy)
        }
    }
    sfx(music.powerUp)
}

function boltHit(b: Sprite, t: Sprite, isBoss: boolean) {
    let k = getD(b, "k")
    let d = getD(b, "d")
    if (isBoss) {
        hurtBoss(d, b.x - b.vx * 0.05, b.y - b.vy * 0.05)
    } else {
        hurtEnemy(t, d, b.x - b.vx * 0.05, b.y - b.vy * 0.05)
    }
    if (k == 1) {
        spawnBlast(b.x, b.y, 1, false)
        for (let o of sprites.allOfKind(SpriteKind.Enemy)) {
            if (o != t && Math.abs(o.x - b.x) < 22 && Math.abs(o.y - b.y) < 22) {
                hurtEnemy(o, d * 0.6, b.x, b.y)
            }
        }
        if (!isBoss && boss != null && Math.abs(boss.x - b.x) < 28 && Math.abs(boss.y - b.y) < 28) {
            hurtBoss(d * 0.6, b.x, b.y)
        }
        b.destroy()
        return
    }
    let pr = getD(b, "pr")
    if (pr > 0) {
        setD(b, "pr", pr - 1)
        setD(b, "last", getD(t, "uid"))
    } else {
        b.destroy()
    }
}

// =====================================================================
//  ENEMIES
// =====================================================================
function enemyShot(src: Sprite, ang: number, speed: number, kind: number) {
    let im = kind == 0 ? orbRed : (kind == 1 ? orbPurple : orbFire)
    let b = sprites.createProjectileFromSprite(im, src, Math.cos(ang) * speed, Math.sin(ang) * speed)
    b.setKind(SpriteKind.EBullet)
    b.lifespan = 4500
    b.z = 8
}

function spawnEnemyAt(t: number, x: number, y: number, scale: number) {
    let now = game.runtime()
    let frames = scale > 0 ? eliteImg[t] : eImg[t]
    let e = sprites.create(frames[0], SpriteKind.Enemy)
    animation.runImageAnimation(e, frames, t == 1 ? 110 : 240, true)
    e.setPosition(x, y)
    let hm = 1 + (floorN - 1) * 0.22
    if (floorMod == 4) {
        hm = hm * 1.35
    }
    let hpv = Math.ceil(tHp[t] * hm * (scale > 0 ? scale : 1))
    let sp = tSpd[t] * (floorMod == 2 ? 1.2 : 1) * (1 + Math.min(floorN, 12) * 0.02) * (scale > 0 ? 1.15 : 1)
    setD(e, "type", t)
    setD(e, "hp", hpv)
    setD(e, "mhp", hpv)
    setD(e, "spd", sp)
    setD(e, "el", scale)
    setD(e, "uid", newUid())
    setD(e, "ph", Math.randomRange(0, 6))
    setD(e, "next", now + Math.randomRange(900, 2000))
    setD(e, "t", now + Math.randomRange(500, 1500))
    setD(e, "st", 0)
    setD(e, "eth", 0)
    setD(e, "slow", 0)
    let cdm = 1
    if (t == 5) {
        cdm = 2
    }
    if (t == 6) {
        cdm = 0
    }
    if (scale > 0 && t != 6) {
        cdm += 1
    }
    setD(e, "cd", cdm)
    if (scale >= 5) {
        setD(e, "cn", now + 5000)
    }
}

function addPending(t: number, x: number, y: number, scale: number, now: number) {
    spT.push(t)
    spX.push(Math.max(14, Math.min(146, x)))
    spY.push(Math.max(30, Math.min(104, y)))
    spAt.push(now + 650)
    spScale.push(scale)
    let m = sprites.create(makeTele(7, false), SpriteKind.Fx)
    m.setPosition(Math.max(14, Math.min(146, x)), Math.max(30, Math.min(104, y)))
    m.setFlag(SpriteFlag.Ghost, true)
    m.lifespan = 650
    m.z = 1
}

function randomSpawnPos(): number[] {
    let x = 80
    let y = 60
    for (let tries = 0; tries < 8; tries++) {
        x = Math.randomRange(20, 140)
        y = Math.randomRange(34, 100)
        let p = nearestPlayer(x, y)
        if (p == null) {
            break
        }
        if ((p.x - x) * (p.x - x) + (p.y - y) * (p.y - y) > 2500) {
            break
        }
    }
    return [x, y]
}

function pickType(): number {
    let pool: number[] = [0, 1]
    if (floorN >= 2) {
        pool.push(2)
        pool.push(3)
    }
    if (floorN >= 3) {
        pool.push(5)
    }
    if (floorN >= 4) {
        pool.push(6)
    }
    if (floorN >= 5) {
        pool.push(7)
        pool.push(8)
    }
    if (floorN >= 7) {
        pool.push(5)
        pool.push(7)
        pool.push(2)
        pool.push(8)
    }
    return pool[Math.randomRange(0, pool.length - 1)]
}

function eliteType(): number {
    let pool = [0, 2, 3, 5, 6, 7]
    if (floorN < 3) {
        pool = [0, 2, 3]
    }
    return pool[Math.randomRange(0, pool.length - 1)]
}

function buildQueue(budget: number) {
    let b = budget
    while (b > 0) {
        let t = pickType()
        queue.push(t)
        b -= tCost[t]
    }
}

function updateEnemies(now: number) {
    for (let e of sprites.allOfKind(SpriteKind.Enemy)) {
        let t = getD(e, "type")
        let tg = nearestPlayer(e.x, e.y)
        if (tg == null) {
            e.vx = 0
            e.vy = 0
            continue
        }
        let dx = tg.x - e.x
        let dy = tg.y - e.y
        let d = Math.sqrt(dx * dx + dy * dy) + 0.01
        let ux = dx / d
        let uy = dy / d
        let spd = getD(e, "spd") * (now < getD(e, "slow") ? 0.45 : 1)
        if (t == 0 || t == 3 || t == 4) {
            e.vx = ux * spd
            e.vy = uy * spd
        } else if (t == 1) {
            let w = Math.sin(now / 200 + getD(e, "ph")) * 30
            e.vx = ux * spd - uy * w
            e.vy = uy * spd + ux * w
        } else if (t == 2) {
            if (d > 82) {
                e.vx = ux * spd
                e.vy = uy * spd
            } else if (d < 52) {
                e.vx = -ux * spd
                e.vy = -uy * spd
            } else {
                e.vx = -uy * spd * 0.6
                e.vy = ux * spd * 0.6
            }
            if (now > getD(e, "next")) {
                enemyShot(e, Math.atan2(dy, dx), 80, 2)
                setD(e, "next", now + Math.max(900, 1800 - floorN * 40))
            }
        } else if (t == 5) {
            let st = getD(e, "st")
            if (st == 0) {
                e.vx = ux * spd
                e.vy = uy * spd
                if (d < 90 && now > getD(e, "t")) {
                    setD(e, "st", 1)
                    setD(e, "t", now + 650)
                    setD(e, "dx", ux)
                    setD(e, "dy", uy)
                    e.vx = 0
                    e.vy = 0
                }
            } else if (st == 1) {
                e.vx = 0
                e.vy = 0
                e.setFlag(SpriteFlag.Invisible, Math.idiv(now, 70) % 2 == 0)
                if (now >= getD(e, "t")) {
                    e.setFlag(SpriteFlag.Invisible, false)
                    setD(e, "st", 2)
                    setD(e, "t", now + 450)
                }
            } else {
                e.vx = getD(e, "dx") * 175
                e.vy = getD(e, "dy") * 175
                if (now >= getD(e, "t")) {
                    setD(e, "st", 0)
                    setD(e, "t", now + 1600)
                }
            }
        } else if (t == 6) {
            let st = getD(e, "st")
            if (st == 0) {
                e.vx = ux * spd
                e.vy = uy * spd
                if (d < 26) {
                    setD(e, "st", 1)
                    setD(e, "t", now + 800)
                }
            } else {
                e.vx = ux * spd * 0.3
                e.vy = uy * spd * 0.3
                e.setFlag(SpriteFlag.Invisible, Math.idiv(now, 80) % 2 == 0)
                if (now >= getD(e, "t")) {
                    e.setFlag(SpriteFlag.Invisible, false)
                    killEnemy(e)
                }
            }
        } else if (t == 7) {
            if (d > 95) {
                e.vx = ux * spd
                e.vy = uy * spd
            } else if (d < 60) {
                e.vx = -ux * spd
                e.vy = -uy * spd
            } else {
                e.vx = uy * spd * 0.5
                e.vy = -ux * spd * 0.5
            }
            if (now > getD(e, "next")) {
                let a = Math.atan2(dy, dx)
                let n = floorN >= 8 ? 5 : 3
                for (let k = 0; k < n; k++) {
                    enemyShot(e, a + (k - (n - 1) / 2) * 0.3, 55, 1)
                }
                setD(e, "next", now + Math.max(1300, 2300 - floorN * 40))
            }
        } else {
            // ghost
            e.vx = ux * spd
            e.vy = uy * spd
            if (now >= getD(e, "t")) {
                let eth = getD(e, "eth") == 1 ? 0 : 1
                setD(e, "eth", eth)
                e.setFlag(SpriteFlag.Ghost, eth == 1)
                animation.runImageAnimation(e, eth == 1 ? ghostEth : eImg[8], 240, true)
                setD(e, "t", now + (eth == 1 ? 1200 : 1800))
            }
        }
        // champions call for help
        if (getD(e, "cn") > 0 && now >= getD(e, "cn")) {
            setD(e, "cn", now + 5500)
            addPending(1, e.x - 14, e.y + 10, 0, now)
            addPending(1, e.x + 14, e.y + 10, 0, now)
        }
        if (t != 8) {
            clampS(e, 10, 150, 26, 108)
        }
    }
}

function updatePending(now: number) {
    for (let k = spAt.length - 1; k >= 0; k--) {
        if (now >= spAt[k]) {
            spawnEnemyAt(spT[k], spX[k], spY[k], spScale[k])
            spT.removeAt(k)
            spX.removeAt(k)
            spY.removeAt(k)
            spAt.removeAt(k)
            spScale.removeAt(k)
        }
    }
    if (queue.length > 0 && now >= nextQ && sprites.allOfKind(SpriteKind.Enemy).length + spAt.length < 14) {
        let t = queue.removeAt(0)
        let pos = randomSpawnPos()
        addPending(t, pos[0], pos[1], 0, now)
        nextQ = now + Math.max(200, 560 - floorN * 12)
    }
}

// =====================================================================
//  HAZARDS
// =====================================================================
function addHazard(x: number, y: number, r: number, delay: number, d: number, now: number) {
    let frames = [makeTele(r, false), makeTele(r, true)]
    let h = sprites.create(frames[0], SpriteKind.Hazard)
    h.setPosition(Math.max(12, Math.min(148, x)), Math.max(28, Math.min(106, y)))
    h.setFlag(SpriteFlag.Ghost, true)
    h.z = 1
    animation.runImageAnimation(h, frames, 110, true)
    setD(h, "t", now + delay)
    setD(h, "r", r)
    setD(h, "d", d)
}

function updateHazards(now: number) {
    for (let h of sprites.allOfKind(SpriteKind.Hazard)) {
        if (now >= getD(h, "t")) {
            let r = getD(h, "r")
            spawnBlast(h.x, h.y, r <= 16 ? 0 : (r <= 24 ? 1 : 2), false)
            scene.cameraShake(2, 120)
            for (let i = 0; i < 2; i++) {
                let p = players[i]
                if (p != null) {
                    let dx = p.x - h.x
                    let dy = p.y - h.y
                    if (dx * dx + dy * dy < r * r) {
                        damagePlayer(i, getD(h, "d"))
                    }
                }
            }
            sfx(music.smallCrash)
            h.destroy()
        }
    }
}

// =====================================================================
//  BOSSES
// =====================================================================
function spawnBoss(now: number) {
    bossType = (Math.idiv(floorN, 5) - 1) % 3
    boss = sprites.create(bossImgs[bossType][0], SpriteKind.Boss)
    animation.runImageAnimation(boss, bossImgs[bossType], 380, true)
    boss.setPosition(80, 40)
    boss.z = 5
    bossMax = 140 + floorN * 26
    bossHp = bossMax
    setD(boss, "uid", newUid())
    bossT1 = now + 2500
    bossT2 = now + 5000
    bossT3 = now + 3500
    bossT4 = now + 4000
    bossT5 = 0
    bossSt = 0
    banner(bossName[bossType], "BOSS FIGHT")
    scene.cameraShake(3, 800)
    sfx(music.siren)
}

function hurtBoss(d: number, fx: number, fy: number) {
    if (boss == null) {
        return
    }
    let dd = d
    let ci = lowestHpIdx()
    let cc = ci >= 0 ? critNow(ci) : critCh
    if (Math.percentChance(cc)) {
        dd = d * 2
        popText("CRIT", boss.x, boss.y - 18, 5)
    }
    bossHp -= dd
    boss.startEffect(effects.ashes, 50)
    if (bossHp <= 0) {
        killBoss()
    }
}

function killBoss() {
    let b = boss
    boss = null
    b.setKind(SpriteKind.Fx)
    b.setFlag(SpriteFlag.Ghost, true)
    b.vx = 0
    b.vy = 0
    scene.cameraShake(9, 1200)
    b.startEffect(effects.spray, 1000)
    b.destroy(effects.fire, 1200)
    for (let eb of sprites.allOfKind(SpriteKind.EBullet)) {
        eb.destroy(effects.disintegrate, 100)
    }
    for (let h of sprites.allOfKind(SpriteKind.Hazard)) {
        h.destroy()
    }
    spT = []
    spX = []
    spY = []
    spAt = []
    spScale = []
    queue = []
    for (let e of sprites.allOfKind(SpriteKind.Enemy)) {
        killEnemy(e)
    }
    dropGold(b.x, b.y, 50 + floorN * 12)
    for (let k = 0; k < 3; k++) {
        spawnBlast(b.x + Math.randomRange(-14, 14), b.y + Math.randomRange(-10, 10), 1, false)
    }
    addScore(1500 + floorN * 150)
    kills += 1
    popText("BOSS DOWN!", 80, 60, 5)
    sfx(music.powerUp)
}

function updateBoss(now: number) {
    if (boss == null) {
        return
    }
    let tg = nearestPlayer(boss.x, boss.y)
    if (tg == null) {
        boss.vx = 0
        boss.vy = 0
        return
    }
    let dx = tg.x - boss.x
    let dy = tg.y - boss.y
    let d = Math.sqrt(dx * dx + dy * dy) + 0.01
    let frac = bossHp / bossMax
    let toP = Math.atan2(dy, dx)
    if (bossType == 0) {
        // SLIME KING: chases, rings, summons slimes, slams
        let sp = frac < 0.4 ? 26 : 18
        boss.vx = dx / d * sp
        boss.vy = dy / d * sp
        if (now >= bossT1) {
            let n = frac > 0.5 ? 12 : 18
            for (let k = 0; k < n; k++) {
                enemyShot(boss, k * Math.PI * 2 / n + now / 700, 58, 0)
            }
            bossT1 = now + (frac > 0.5 ? 2700 : 1900)
        }
        if (now >= bossT2) {
            addPending(3, boss.x - 20, boss.y + 14, 0, now)
            addPending(3, boss.x + 20, boss.y + 14, 0, now)
            bossT2 = now + 7000
        }
        if (frac < 0.5 && now >= bossT3) {
            for (let i = 0; i < 2; i++) {
                if (players[i] != null) {
                    addHazard(players[i].x, players[i].y, 20, 900, 2, now)
                }
            }
            bossT3 = now + 3800
        }
    } else if (bossType == 1) {
        // BONE LORD: walks, charges, bone fans, raises skeletons
        if (bossSt == 0) {
            boss.vx = dx / d * 24
            boss.vy = dy / d * 24
            if (now >= bossT3) {
                bossSt = 1
                bossT4 = now + 750
                bossDx = dx / d
                bossDy = dy / d
                boss.vx = 0
                boss.vy = 0
            }
        } else if (bossSt == 1) {
            boss.vx = 0
            boss.vy = 0
            boss.setFlag(SpriteFlag.Invisible, Math.idiv(now, 80) % 2 == 0)
            if (now >= bossT4) {
                boss.setFlag(SpriteFlag.Invisible, false)
                bossSt = 2
                bossT5 = now + 600
            }
        } else {
            boss.vx = bossDx * 170
            boss.vy = bossDy * 170
            if (now >= bossT5) {
                bossSt = 0
                bossT3 = now + (frac > 0.5 ? 3000 : 2200)
            }
        }
        if (now >= bossT1 && bossSt == 0) {
            let n = frac > 0.5 ? 5 : 7
            for (let k = 0; k < n; k++) {
                enemyShot(boss, toP + (k - (n - 1) / 2) * 0.26, 70, 2)
            }
            bossT1 = now + 1600
        }
        if (now >= bossT2) {
            addPending(0, boss.x - 24, boss.y + 16, 0, now)
            addPending(0, boss.x + 24, boss.y + 16, 0, now)
            if (frac < 0.5) {
                addPending(2, boss.x, boss.y + 26, 0, now)
            }
            bossT2 = now + 6500
        }
    } else {
        // EMBER DRAKE: hovers, fire breath, meteors, bat swarms
        let tx = 80 + Math.sin(now / 1100) * 50
        let ty = 38 + Math.cos(now / 1700) * 8
        boss.vx = (tx - boss.x) * 2
        boss.vy = (ty - boss.y) * 2
        if (now >= bossT1) {
            let n = frac > 0.5 ? 7 : 11
            for (let k = 0; k < n; k++) {
                enemyShot(boss, toP + (k - (n - 1) / 2) * 0.17, 62, 2)
            }
            bossT1 = now + 2300
        }
        if (now >= bossT3) {
            for (let i = 0; i < 2; i++) {
                if (players[i] != null) {
                    addHazard(players[i].x, players[i].y, 18, 1100, 2, now)
                }
            }
            addHazard(Math.randomRange(20, 140), Math.randomRange(50, 100), 18, 1100, 2, now)
            if (frac < 0.5) {
                addHazard(Math.randomRange(20, 140), Math.randomRange(50, 100), 18, 1100, 2, now)
            }
            bossT3 = now + (frac > 0.5 ? 2800 : 2000)
        }
        if (now >= bossT2) {
            addPending(1, boss.x - 20, boss.y + 18, 0, now)
            addPending(1, boss.x, boss.y + 22, 0, now)
            addPending(1, boss.x + 20, boss.y + 18, 0, now)
            bossT2 = now + 8000
        }
        if (frac < 0.4 && now >= bossT4) {
            for (let k = 0; k < 16; k++) {
                enemyShot(boss, k * Math.PI * 2 / 16 + now / 500, 56, 0)
            }
            bossT4 = now + 3200
        }
    }
    clampS(boss, 22, 138, 32, 100)
}

// =====================================================================
//  CHESTS, RELICS, SHOP
// =====================================================================
function applyRelic(id: number) {
    if (id == 0) {
        lifeKill += 12
    } else if (id == 1) {
        explodeKill = true
    } else if (id == 2) {
        thorns = true
    } else if (id == 3) {
        goldMul += 0.4
        critCh += 5
    } else if (id == 4) {
        slowHit = true
    } else if (id == 5) {
        dmgMul = dmgMul * 1.5
        maxHp = Math.max(3, maxHp - 1)
        for (let i = 0; i < 2; i++) {
            hp[i] = Math.min(hp[i], maxHp)
        }
    } else if (id == 6) {
        revives += 1
    } else if (id == 7) {
        berserk = true
    } else if (id == 8) {
        chain += 18
    } else {
        moveSpd += 16
        refreshSpeed()
    }
}

function refreshSpeed() {
    for (let i = 0; i < 2; i++) {
        if (players[i] != null) {
            ctrl(i).moveSprite(players[i], moveSpd, moveSpd)
        }
    }
}

function unownedRelics(): number[] {
    let r: number[] = []
    for (let k = 0; k < 10; k++) {
        if (!relicOwned[k]) {
            r.push(k)
        }
    }
    return r
}

function giveRelic(id: number) {
    relicOwned[id] = true
    applyRelic(id)
    banner("RELIC FOUND!", relicName[id])
    sfx(music.powerUp)
}

function spawnChest(x: number, y: number, treasure: boolean) {
    let c = sprites.create(chestClosed, SpriteKind.Chest)
    c.setPosition(x, y)
    c.z = 3
    setD(c, "tr", treasure ? 1 : 0)
    setD(c, "open", 0)
}

function openChest(c: Sprite) {
    if (getD(c, "open") == 1) {
        return
    }
    setD(c, "open", 1)
    c.setImage(chestOpen)
    let tr = getD(c, "tr") == 1
    let r = Math.randomRange(0, 99)
    let relicCh = tr ? 30 : 12
    let pool = unownedRelics()
    spawnBlast(c.x, c.y, 0, false)
    if (r < relicCh && pool.length > 0) {
        giveRelic(pool[Math.randomRange(0, pool.length - 1)])
    } else if (r < relicCh + 25) {
        dropHeart(c.x, c.y + 8)
        dropGold(c.x, c.y, 10)
    } else {
        dropGold(c.x, c.y, Math.round((20 + floorN * 7) * goldMul))
    }
    c.lifespan = 1500
    sfx(music.baDing)
}

function openRelicMenu() {
    let pool = unownedRelics()
    menuIds = []
    menuCost = []
    while (menuIds.length < 3 && pool.length > 0) {
        let k = Math.randomRange(0, pool.length - 1)
        menuIds.push(pool[k])
        menuCost.push(0)
        pool.removeAt(k)
    }
    if (menuIds.length == 0) {
        dropGold(80, 66, 60)
        return
    }
    menuKind = 1
    menuSel = 0
    menuOpen = true
}

function openShop() {
    let ids: number[] = []
    let pool = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]
    while (ids.length < 5 && pool.length > 0) {
        let k = Math.randomRange(0, pool.length - 1)
        ids.push(pool[k])
        pool.removeAt(k)
    }
    menuIds = []
    menuCost = []
    for (let id of ids) {
        menuIds.push(id)
        menuCost.push(shopBase[id] + floorN * 4)
    }
    menuIds.push(-1)
    menuCost.push(0)
    menuKind = 0
    menuSel = 0
    menuOpen = true
}

function applyShop(id: number) {
    if (id == 0) {
        healAll(4)
    } else if (id == 1) {
        maxHp = Math.min(12, maxHp + 1)
        healAll(1)
    } else if (id == 2) {
        dmgMul += 0.15
    } else if (id == 3) {
        cdMul = Math.max(0.5, cdMul * 0.9)
    } else if (id == 4) {
        moveSpd += 5
        refreshSpeed()
    } else if (id == 5) {
        critCh += 6
    } else if (id == 6) {
        coinMag += 15
    } else if (id == 7) {
        revives += 1
    } else if (id == 8) {
        lifeKill += 6
    } else {
        let pool = unownedRelics()
        if (pool.length > 0) {
            giveRelic(pool[Math.randomRange(0, pool.length - 1)])
        } else {
            gold += 60
        }
    }
}

function menuNext() {
    if (menuOpen && menuIds.length > 0) {
        menuSel = (menuSel + 1) % menuIds.length
    }
}

function menuConfirm() {
    if (!menuOpen || menuIds.length == 0) {
        return
    }
    let id = menuIds[menuSel]
    if (menuKind == 1) {
        giveRelic(id)
        menuOpen = false
        return
    }
    if (id < 0) {
        menuOpen = false
        return
    }
    let cost = menuCost[menuSel]
    if (gold >= cost) {
        gold -= cost
        applyShop(id)
        menuIds.removeAt(menuSel)
        menuCost.removeAt(menuSel)
        if (menuSel >= menuIds.length) {
            menuSel = menuIds.length - 1
        }
        sfx(music.baDing)
    } else {
        popText("NEED MORE $", 80, 112, 2)
    }
}

// =====================================================================
//  ROOMS AND FLOORS
// =====================================================================
function kindFor(f: number, r: number): number {
    if (r == 1 || r == 2 || r == 4) {
        return 0
    }
    if (r == 3) {
        if (f == 1) {
            return 1
        }
        let x = Math.randomRange(0, 99)
        if (x < 40) {
            return 2
        }
        if (x < 70) {
            return 1
        }
        return 3
    }
    if (r == 5) {
        return f >= 2 ? 4 : 0
    }
    return 5
}

function clearAllRoomSprites() {
    let kinds = [SpriteKind.Enemy, SpriteKind.EBullet, SpriteKind.PBullet, SpriteKind.Coin, SpriteKind.Pickup, SpriteKind.Chest, SpriteKind.Hazard, SpriteKind.Boss]
    for (let k of kinds) {
        for (let s of sprites.allOfKind(k)) {
            s.destroy()
        }
    }
    boss = null
    spT = []
    spX = []
    spY = []
    spAt = []
    spScale = []
    queue = []
}

function startRoom() {
    let now = game.runtime()
    clearAllRoomSprites()
    roomCleared = false
    menuOpen = false
    theme = (floorN - 1) % 5
    if (roomIdx == 1) {
        floorMod = floorN >= 2 ? Math.randomRange(0, 4) : 0
    }
    roomKind = kindFor(floorN, roomIdx)
    genDetails()
    doorLock = now + 1500
    // revive fallen players, reposition everyone
    for (let i = 0; i < 2; i++) {
        if (downed[i] && joined[i] && anyAlive()) {
            spawnPlayer(i, Math.max(2, Math.ceil(maxHp / 3)))
            popText("BACK IN!", players[i].x, players[i].y - 12, 5)
        }
        if (players[i] != null) {
            players[i].setPosition(i == 0 ? 70 : 90, 98)
            shieldUntil[i] = Math.max(shieldUntil[i], now + 1500)
        }
    }
    let sub = roomIdx == 1 ? thName[theme] + (floorMod > 0 ? " - " + modName[floorMod] : "") : kindName[roomKind]
    if (roomKind == 5 && floorN % 5 == 0) {
        sub = "A GIANT AWAITS"
    }
    banner("FLOOR " + floorN + "-" + roomIdx, sub)
    if (roomKind == 0) {
        let budget = 4 + floorN * 2 + roomIdx
        if (floorMod == 1) {
            budget = Math.round(budget * 1.35)
        }
        buildQueue(budget)
        nextQ = now + 1100
    } else if (roomKind == 1) {
        roomCleared = true
        spawnChest(48, 62, true)
        spawnChest(80, 50, true)
        spawnChest(112, 62, true)
    } else if (roomKind == 2) {
        roomCleared = true
        openShop()
    } else if (roomKind == 3) {
        roomCleared = true
        for (let i = 0; i < 2; i++) {
            if (players[i] != null) {
                hp[i] = maxHp
                spawnBlast(players[i].x, players[i].y, 0, true)
            }
        }
        popText("FULLY HEALED!", 80, 70, 7)
        sfx(music.powerUp)
    } else if (roomKind == 4) {
        addPending(eliteType(), 80, 54, 3, now)
        buildQueue(3 + floorN)
        nextQ = now + 1400
    } else {
        if (floorN % 5 == 0) {
            spawnBoss(now)
        } else {
            addPending(eliteType(), 80, 54, 6, now)
            buildQueue(3 + floorN)
            nextQ = now + 1400
        }
    }
}

function clearRoom() {
    roomCleared = true
    banner("ROOM CLEAR!", "THE DOOR OPENS")
    addScore(50 * floorN)
    if (Math.percentChance(22)) {
        dropHeart(80, 70)
    }
    let chestCh = roomKind == 4 ? 70 : (roomKind == 5 ? 100 : 22)
    if (Math.percentChance(chestCh)) {
        spawnChest(80, 62, roomKind >= 4)
    }
    if (roomKind == 5 && floorN % 5 == 0) {
        openRelicMenu()
    }
    sfx(music.powerUp)
}

function nextRoom() {
    if (roomIdx < 6) {
        roomIdx += 1
    } else {
        floorN += 1
        roomIdx = 1
    }
    startRoom()
}

// =====================================================================
//  CLASS SELECT + GAME START
// =====================================================================
function makePreview(i: number) {
    if (preview[i] != null) {
        preview[i].destroy()
    }
    let s = sprites.create(heroImgs[cls[i] * 2][0], SpriteKind.Fx)
    s.setPosition(i == 0 ? 40 : 120, 52)
    s.setFlag(SpriteFlag.Ghost, true)
    s.z = 30
    preview[i] = s
}

function selMove(i: number, d: number) {
    if (state != 0 || !joined[i] || ready[i]) {
        return
    }
    cls[i] = (cls[i] + d + 4) % 4
}

function selA(i: number) {
    if (state != 0) {
        return
    }
    let now = game.runtime()
    if (!joined[i]) {
        joined[i] = true
        ready[i] = false
        cls[i] = (cls[0] + 1) % 4
        makePreview(i)
        sfx(music.baDing)
        return
    }
    if (!ready[i]) {
        ready[i] = true
        if (i == 0) {
            startAt = now + (joined[1] ? 0 : 3200)
        }
        sfx(music.baDing)
    }
}

function startGame() {
    for (let i = 0; i < 2; i++) {
        if (preview[i] != null) {
            preview[i].destroy()
            preview[i] = null
        }
    }
    state = 1
    kills = 0
    score = 0
    gold = 0
    floorN = 1
    roomIdx = 1
    info.setScore(0)
    startTime = game.runtime()
    for (let i = 0; i < 2; i++) {
        if (joined[i]) {
            spawnPlayer(i, maxHp)
        }
    }
    startRoom()
}

// =====================================================================
//  INPUT
// =====================================================================
controller.player1.left.onEvent(ControllerButtonEvent.Pressed, function () {
    selMove(0, -1)
})
controller.player1.right.onEvent(ControllerButtonEvent.Pressed, function () {
    selMove(0, 1)
})
controller.player2.left.onEvent(ControllerButtonEvent.Pressed, function () {
    selMove(1, -1)
})
controller.player2.right.onEvent(ControllerButtonEvent.Pressed, function () {
    selMove(1, 1)
})

controller.player1.A.onEvent(ControllerButtonEvent.Pressed, function () {
    if (state == 0) {
        selA(0)
    } else if (menuOpen) {
        menuConfirm()
    }
})
controller.player2.A.onEvent(ControllerButtonEvent.Pressed, function () {
    if (state == 0) {
        selA(1)
    } else if (state == 1) {
        if (menuOpen) {
            menuConfirm()
        } else if (!joined[1]) {
            cls[1] = (cls[0] + 1) % 4
            spawnPlayer(1, Math.max(3, Math.ceil(maxHp / 2)))
            popText("P2 JOINED!", 90, 86, 3)
            sfx(music.baDing)
        }
    }
})
controller.player1.B.onEvent(ControllerButtonEvent.Pressed, function () {
    if (state == 0) {
        if (ready[0]) {
            ready[0] = false
        }
    } else if (menuOpen) {
        menuNext()
    } else {
        useSpecial(0)
    }
})
controller.player2.B.onEvent(ControllerButtonEvent.Pressed, function () {
    if (state == 0) {
        if (ready[1]) {
            ready[1] = false
        }
    } else if (menuOpen) {
        menuNext()
    } else {
        useSpecial(1)
    }
})

// =====================================================================
//  COLLISIONS
// =====================================================================
sprites.onOverlap(SpriteKind.PBullet, SpriteKind.Enemy, function (b: Sprite, e: Sprite) {
    if (getD(e, "eth") == 1) {
        return
    }
    if (getD(b, "last") == getD(e, "uid")) {
        return
    }
    boltHit(b, e, false)
})

sprites.onOverlap(SpriteKind.PBullet, SpriteKind.Boss, function (b: Sprite, t: Sprite) {
    if (getD(b, "last") == getD(t, "uid")) {
        return
    }
    boltHit(b, t, true)
})

sprites.onOverlap(SpriteKind.Player, SpriteKind.Enemy, function (p: Sprite, e: Sprite) {
    let cd = getD(e, "cd")
    if (cd > 0) {
        damagePlayer(idx(p), cd)
        e.x += (e.x - p.x) * 0.5
        e.y += (e.y - p.y) * 0.5
    }
})

sprites.onOverlap(SpriteKind.Player, SpriteKind.Boss, function (p: Sprite, b: Sprite) {
    damagePlayer(idx(p), 2)
})

sprites.onOverlap(SpriteKind.Player, SpriteKind.EBullet, function (p: Sprite, b: Sprite) {
    b.destroy()
    damagePlayer(idx(p), 1)
})

sprites.onOverlap(SpriteKind.Player, SpriteKind.Coin, function (p: Sprite, c: Sprite) {
    let v = getD(c, "v")
    gold += v
    addScore(v)
    c.setKind(SpriteKind.Fx)
    c.destroy()
    if (v >= 5) {
        popText("+" + v, p.x, p.y - 12, 5)
        sfx(music.baDing)
    }
})

sprites.onOverlap(SpriteKind.Player, SpriteKind.Pickup, function (p: Sprite, h: Sprite) {
    healPlayer(idx(p), 2)
    popText("+HEART", p.x, p.y - 12, 7)
    h.setKind(SpriteKind.Fx)
    h.destroy(effects.hearts, 200)
    sfx(music.baDing)
})

sprites.onOverlap(SpriteKind.Player, SpriteKind.Chest, function (p: Sprite, c: Sprite) {
    openChest(c)
})

// =====================================================================
//  MAIN LOOP
// =====================================================================
function updatePlayers(now: number) {
    for (let i = 0; i < 2; i++) {
        let p = players[i]
        if (p == null) {
            continue
        }
        let moving = Math.abs(p.vx) + Math.abs(p.vy) > 5
        if (moving) {
            let m = Math.sqrt(p.vx * p.vx + p.vy * p.vy)
            faceX[i] = p.vx / m
            faceY[i] = p.vy / m
        }
        let f = moving ? Math.idiv(now, 130) % 2 : 0
        p.setImage(heroImgs[cls[i] * 2 + f][faceX[i] < 0 ? 1 : 0])
        clampS(p, 12, 148, 28, 106)
        p.setFlag(SpriteFlag.Invisible, now < shieldUntil[i] && Math.idiv(now, 90) % 2 == 0)
        if (!menuOpen && ctrl(i).A.isPressed() && now >= nextAtk[i]) {
            doAttack(i, now)
        }
    }
}

function updateCoins() {
    for (let c of sprites.allOfKind(SpriteKind.Coin)) {
        let tg = nearestPlayer(c.x, c.y)
        if (tg == null) {
            continue
        }
        let dx = tg.x - c.x
        let dy = tg.y - c.y
        let d = Math.sqrt(dx * dx + dy * dy) + 0.01
        if (d < coinMag || roomCleared) {
            let sp = roomCleared ? 150 : 110
            c.vx = dx / d * sp
            c.vy = dy / d * sp
        } else {
            c.vx = 0
            c.vy = 0
        }
    }
}

function cullBullets() {
    for (let b of sprites.allOfKind(SpriteKind.PBullet)) {
        if (b.x < 6 || b.x > 154 || b.y < 20 || b.y > 112) {
            if (getD(b, "k") == 1) {
                spawnBlast(b.x, b.y, 0, false)
            }
            b.destroy()
        }
    }
    for (let b of sprites.allOfKind(SpriteKind.EBullet)) {
        if (b.x < 4 || b.x > 156 || b.y < 18 || b.y > 114) {
            b.destroy()
        }
    }
}

game.onUpdate(function () {
    let now = game.runtime()
    if (state == 0) {
        for (let i = 0; i < 2; i++) {
            if (preview[i] != null) {
                preview[i].setImage(heroImgs[cls[i] * 2 + Math.idiv(now, 250) % 2][0])
                preview[i].y = 52 + Math.sin(now / 300 + i) * 2
            }
        }
        if (ready[0] && (!joined[1] || ready[1]) && now >= startAt) {
            startGame()
        }
        return
    }
    if (state != 1) {
        return
    }
    updatePlayers(now)
    updateEnemies(now)
    updateBoss(now)
    updatePending(now)
    updateHazards(now)
    updateCoins()
    cullBullets()

    // room clear + door
    if (!roomCleared && (roomKind == 0 || roomKind == 4 || roomKind == 5)) {
        if (queue.length == 0 && spAt.length == 0 && boss == null && sprites.allOfKind(SpriteKind.Enemy).length == 0) {
            clearRoom()
        }
    }
    if (roomCleared && !menuOpen && now > doorLock) {
        for (let i = 0; i < 2; i++) {
            let p = players[i]
            if (p != null && p.y < 32 && Math.abs(p.x - 80) < 12) {
                nextRoom()
                return
            }
        }
    }
})

// =====================================================================
//  START
// =====================================================================
scene.setBackgroundColor(15)
genDetails()
makePreview(0)
info.setScore(0)
