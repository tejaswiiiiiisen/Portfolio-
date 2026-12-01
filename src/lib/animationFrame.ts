type FrameListener = (time: number) => void;
type FrameTask = () => void;

const frameListeners = new Set<FrameListener>();
const pendingTasks = new Set<FrameTask>();
let frameRequest: number | null = null;
let frameLoopEnabled = true;

function runFrame(time: number) {
  frameRequest = null;
  if (!frameLoopEnabled) return;

  while (pendingTasks.size > 0) {
    const task = pendingTasks.values().next().value as FrameTask | undefined;
    if (!task) break;
    pendingTasks.delete(task);
    task();
  }
  frameListeners.forEach((listener) => listener(time));

  if (frameLoopEnabled && (frameListeners.size > 0 || pendingTasks.size > 0)) {
    frameRequest = requestAnimationFrame(runFrame);
  }
}

function ensureFrame() {
  if (frameLoopEnabled && frameRequest === null && (frameListeners.size > 0 || pendingTasks.size > 0)) {
    frameRequest = requestAnimationFrame(runFrame);
  }
}

export function subscribeToFrame(listener: FrameListener) {
  frameListeners.add(listener);
  ensureFrame();
  return () => {
    frameListeners.delete(listener);
    if (frameListeners.size === 0 && pendingTasks.size === 0 && frameRequest !== null) {
      cancelAnimationFrame(frameRequest);
      frameRequest = null;
    }
  };
}

export function scheduleFrameTask(task: FrameTask) {
  pendingTasks.add(task);
  ensureFrame();
}

export function cancelFrameTask(task: FrameTask | null) {
  if (!task) return;
  pendingTasks.delete(task);
  if (frameListeners.size === 0 && pendingTasks.size === 0 && frameRequest !== null) {
    cancelAnimationFrame(frameRequest);
    frameRequest = null;
  }
}

export function setFrameLoopEnabled(enabled: boolean) {
  frameLoopEnabled = enabled;
  if (!enabled && frameRequest !== null) {
    cancelAnimationFrame(frameRequest);
    frameRequest = null;
  } else {
    ensureFrame();
  }
}
