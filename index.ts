const BEAR = 0x1
const FISH = 0x2
const EMPTY = 0x4
const WATER = 0x8
const ICE = 0x10
const ESKIMO = 0x20

// This is the map we need to fill with pieces
const map: number[] = [
    ICE, ICE, WATER, WATER,
    WATER, ICE, ICE, ICE,
    ICE, WATER, WATER, WATER,
    WATER, WATER, ICE, ICE
]

const width = 4
const height = 4

type Placement = {
    name: string
    x: number
    y: number
    rotation: number,
    newMap: Array<number>
}

type PieceElement = {
    x: number
    y: number
    character: number
}

type Piece = {
    name: string
    elements: Array<PieceElement>
}

type RotatedElement = {
    x: number,
    y: number,
    character: number,
}

type Pieces = Array<Piece>
type RotatedPiece = {
    width: number,
    height: number,
    rotation: number,
    name: string,
    elements: Array<PieceElement>
}
type RotatedPieces = Array<Array<RotatedPiece>>

// Here are the pieces that need to be placed on the board
const pieces: Pieces = [
    {
        name: 'BEF',
        elements: [{x: 0, y: 0, character: BEAR}, {x: 1, y: 0, character: EMPTY}, {x: 1, y: 1, character: FISH}]
    },
    {
        name: 'FEB',
        elements: [{x: 0, y: 0, character: FISH}, {x: 1, y: 0, character: EMPTY}, {x: 1, y: 1, character: BEAR}]
    },
    {
        name: 'BFE',
        elements: [{x: 0, y: 0, character: BEAR}, {x: 1, y: 0, character: FISH}, {x: 1, y: 1, character: EMPTY}]
    },
    {
        name: 'EBE',
        elements: [{x: 0, y: 0, character: EMPTY}, {x: 0, y: 1, character: BEAR}, {x: 1, y: 1, character: EMPTY}]
    },
    {name: 'FF', elements: [{x: 0, y: 0, character: FISH}, {x: 1, y: 0, character: FISH}]},
    {name: 'FB', elements: [{x: 0, y: 0, character: FISH}, {x: 1, y: 0, character: BEAR}]}
]

const rotatedPieces: RotatedPieces = pieces.map(piece => {
    const rotations: RotatedPiece[] = []
    for (let rotation = 0; rotation < 4; rotation++) {
        const origWidth = Math.max(...piece.elements.map(element => element.x)) + 1
        const origHeight = Math.max(...piece.elements.map(element => element.y)) + 1
        const rotatedElements: PieceElement[] = piece.elements.map(element => {
            const {x, y} = getRotatedElement(element.x, element.y, origWidth, origHeight, rotation, element.character)
            return {x, y, character: element.character}
        })
        const rotatedPiece: RotatedPiece = {
            width: rotation % 2 === 0 ? origWidth : origHeight,
            height: rotation % 2 === 0 ? origHeight : origWidth,
            name: piece.name,
            rotation,
            elements: rotatedElements
        }
        rotations.push(rotatedPiece)
    }
    return rotations
})

function showMap(map: number[]) {
    for (let y = 0; y < height; y++) {
        let line = ''
        for (let x = 0; x < width; x++) {
            const cell = map[y * width + x]
            //console.log(`cell=${cell}, cell|BEAR=${cell | BEAR}`)
            if (cell & BEAR) {
                line += 'B '
            } else if (cell & FISH) {
                line += 'F '
            } else if (cell & EMPTY) {
                if (cell & WATER) {
                    line += 'W '
                } else if (cell & ICE) {
                    line += 'I '
                } else if (cell & ESKIMO) {
                    line += 'E '
                } else {
                    line += 'o '
                }
            } else if (cell & WATER) {
                line += 'w '
            } else if (cell & ICE) {
                line += 'i '
            } else {
                line += '. '
            }
        }
        console.log(line)
    }
    console.log('---')
}

function isAllowed(terrainCell: number, pieceCell: number): boolean {
    switch (pieceCell) {
        case EMPTY:
            return terrainCell === WATER || terrainCell === ICE
        case FISH:
            return terrainCell === WATER
        case BEAR:
            return terrainCell === ICE
    }
    return false
}

function getRotatedElement(x: number, y: number, width: number, height: number, rotation: number, character: number): RotatedElement {
    switch (rotation) {
        case 0:
            return {x, y, character}
        case 1:
            return {x: y, y: width - x - 1, character}
        case 2:
            return {x: width - x - 1, y: height - y - 1, character}
        case 3:
            return {x: height - y - 1, y: x, character}
    }
}

function isPlaceable(origX: number, origY: number, piece: RotatedPiece, map: number[], debug: boolean = false): boolean {
    const rotation = piece.rotation ?? 0
    if (debug) {
        console.log(`Checking placeability of piece ${piece.name} rotation ${rotation} at ${origX},${origY}`)
    }
    for (const pieceElement of piece.elements) {
        const x = pieceElement.x
        const y = pieceElement.y
        if (debug) {
            console.log(`Checking piece element ${pieceElement.character} at orig ${origX},${origY} + ${x},${y}`)
        }
        const newY = origY + y
        const newX = origX + x
        if (newY > height - 1 || newX > width - 1) {
            if (debug) {
                console.log(`Out of bounds: ${newX},${newY}`)
            }
            return false
        }
        const index = (newY) * width + newX
        const mapCell = map[index]
        if (!isAllowed(mapCell, pieceElement.character)) {
            if (debug) {
                console.log(`Not allowed: map cell ${mapCell} for piece element ${pieceElement.character} at ${newX},${newY}`)
            }
            return false
        }
    }
    return true
}

function placePieces(rotatedPieces: RotatedPieces, map: number[], placements: Array<Placement>) {
    if (rotatedPieces.length === 0) {
        console.log(`Found allowed places for the pieces!`)
        for (const placement of placements.reverse()) {
            console.log(`Piece ${placement.name} rotation ${placement.rotation} at ${placement.x},${placement.y}`)
            showMap(placement.newMap)
        }
        return
    }
    const pieceRotations = rotatedPieces[0]
    const remainingRotatedPieces = rotatedPieces.slice(1)
    for (let rotationIndex = 0; rotationIndex < pieceRotations.length; rotationIndex++) {
        const rotatedPiece = pieceRotations[rotationIndex]
        for (let y = 0; y <= height - rotatedPiece.height; y++) {
            for (let x = 0; x <= width - rotatedPiece.width; x++) {
                if (isPlaceable(x, y, rotatedPiece, map)) {
                    const newMap = map.slice()
                    for (const pieceElement of rotatedPiece.elements) {
                        const ex = pieceElement.x
                        const ey = pieceElement.y
                        const index = (y + ey) * width + x + ex
                        newMap[index] |= pieceElement.character
                    }
                    placePieces(remainingRotatedPieces, newMap, [{
                        name: rotatedPiece.name, x, y, rotation: rotatedPiece.rotation, newMap
                    }, ...placements])
                }
            }
        }
    }
}

placePieces(rotatedPieces, map, [])
