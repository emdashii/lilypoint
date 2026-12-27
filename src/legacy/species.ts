import { createRandom, RandomSource } from '../random.js';

export abstract class Species {
    protected noteBefore: number = 0;
    protected noteBelow: number = 0;
    protected noteBeforeAndBelow: number = 0;

    constructor(protected random: RandomSource = createRandom()) {}

    setNoteBefore(noteBefore: number): void {
        this.noteBefore = noteBefore;
    }

    setNoteBelow(noteBelow: number): void {
        this.noteBelow = noteBelow;
    }

    setNoteBeforeAndBelow(noteBeforeAndBelow: number): void {
        this.noteBeforeAndBelow = noteBeforeAndBelow;
    }
}
