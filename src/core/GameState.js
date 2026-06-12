export class GameState {
  constructor({ durationSeconds, killTarget }) {
    this.durationSeconds = durationSeconds;
    this.timeRemaining = durationSeconds;
    this.killTarget = killTarget;
    this.scores = { player: 0, bots: 0 };
    this.winner = null;
    this.ended = false;
  }

  recordKill(team) {
    if (this.ended || !(team in this.scores)) return;
    this.scores[team] += 1;
    if (this.scores[team] >= this.killTarget) this.#finish(team);
  }

  update(deltaSeconds) {
    if (this.ended) return;
    this.timeRemaining = Math.max(0, this.timeRemaining - deltaSeconds);
    if (this.timeRemaining === 0) {
      const winner = this.scores.player === this.scores.bots
        ? 'draw'
        : this.scores.player > this.scores.bots ? 'player' : 'bots';
      this.#finish(winner);
    }
  }

  reset() {
    this.timeRemaining = this.durationSeconds;
    this.scores.player = 0;
    this.scores.bots = 0;
    this.winner = null;
    this.ended = false;
  }

  #finish(winner) {
    this.winner = winner;
    this.ended = true;
  }
}

