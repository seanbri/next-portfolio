export const STORAGE_KEY = 'motion'

/** Runs in <head> before the first paint, so a paused page never starts moving. */
export const restorePausedMotion = `try{if(localStorage.getItem('${STORAGE_KEY}')==='paused')document.documentElement.dataset.motion='paused'}catch{}`
