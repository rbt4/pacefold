// Leaves for the simple clock, a separate light page that shares these settings.
export function installSimpleSwitch(ctx){
  ctx.openSimpleClock=()=>{localStorage.setItem(ctx.KEYS.mode,'simple');location.href='./simple.html'};
  document.getElementById('simple-clock-button')?.addEventListener('click',ctx.openSimpleClock);
}
