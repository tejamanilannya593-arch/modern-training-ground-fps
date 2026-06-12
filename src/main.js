import './styles.css';
import { Game } from './core/Game.js';

try {
  new Game(document.querySelector('#app'));
} catch (error) {
  console.error(error);
  document.querySelector('#app').innerHTML = `
    <section class="fatal-error">
      <p class="eyebrow">INITIALIZATION FAILED</p>
      <h1>无法启动训练模拟</h1>
      <p>请使用支持 WebGL 的最新版 Chrome 或 Edge，并尝试开启硬件加速。</p>
      <pre>${String(error.message)}</pre>
    </section>
  `;
}
