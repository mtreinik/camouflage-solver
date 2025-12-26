# Camouflage solver

Solver for the game [Camouflage North Pole](https://www.smartgamesandpuzzles.com/camouflage.html)

## Running

To run the program, use the following commands:

```bash
nvm use  # Ensure the correct Node.js version is used
npm run start
```

The program will print out the correct placement of the game pieces to the console.

## Solving different boards

You need to edit the part of the code that defines the board:

```
const map: number[] = [
    ICE, ICE, WATER, WATER,
    WATER, ICE, ICE, ICE,
    ICE, WATER, WATER, WATER,
    WATER, WATER, ICE, ICE
]
```
