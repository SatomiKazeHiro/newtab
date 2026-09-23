export class KeyListener {
  /**
   * @param {Function} handler - 事件处理函数
   * @param {Window|HTMLElement} target - 绑定目标，默认为 window
   * @param {string} eventType - 事件类型，默认为 "keydown"
   */
  constructor(handler, target = window, eventType = "keydown") {
    this.handler = handler;
    this.target = target;
    this.eventType = eventType;
    this.init();
  }

  // 初始化监听
  init() {
    this.target.addEventListener(this.eventType, this.handler);
  }

  // 销毁监听，防止内存泄漏
  destroy() {
    this.target.removeEventListener(this.eventType, this.handler);
  }
}
