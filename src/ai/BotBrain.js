export class BotBrain {
  constructor() {
    this.state = 'patrol';
    this.seenFor = 0;
  }

  decide({ canSeePlayer, distance, reactionSeconds, attackRange }) {
    if (!canSeePlayer) {
      this.seenFor = 0;
      this.state = 'patrol';
      return this.state;
    }
    this.seenFor += 1 / 60;
    if (this.seenFor < reactionSeconds) {
      this.state = 'chase';
    } else {
      this.state = distance <= attackRange ? 'attack' : 'chase';
    }
    return this.state;
  }
}

