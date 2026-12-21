(()=>{
 const screen=document.querySelector('.screen'),home=$('homeScreen'),overlay=$('overlay'),board=$('board');
 let sadTimer,hadResult=!overlay.hidden,lastFood=null,busy=false,turn=0,generation=0;
 const jobs=new Set(),queue=[],reduced=matchMedia('(prefers-reduced-motion: reduce)');
 function hosts(parent){const layer=document.createElement('div');layer.className='animatedHosts';layer.setAttribute('aria-hidden','true');layer.innerHTML='<i class="host left"></i><i class="host right"></i><span class="joyMarks"><span>♪</span><span>♪</span></span>';parent.append(layer);return layer}
 const gameHosts=hosts(screen);hosts(home);const resultHosts=hosts(overlay);
 const logo=document.createElement('div');logo.className='wallBrand';logo.setAttribute('aria-hidden','true');logo.innerHTML='<img src="assets/sushi/KappaLogo.png" alt="">';screen.append(logo);
 const lane=document.createElement('div');lane.className='sushiDelivery';lane.setAttribute('aria-hidden','true');lane.innerHTML='<div class="beltTrack"></div>';screen.append(lane);
 board.addEventListener('click',event=>{const button=event.target.closest('button.tile');if(button&&!button.disabled){lastFood=button.querySelector('.sushiIcon')?.cloneNode(true)||null}},true);
 function later(fn,ms){const id=generation;const job=setTimeout(()=>{jobs.delete(job);if(id===generation)fn()},ms);jobs.add(job)}
 function stopServing(){generation++;for(const job of jobs)clearTimeout(job);jobs.clear();queue.length=0;busy=false;screen.classList.remove('delivering','eating','celebrating');gameHosts.querySelectorAll('.host').forEach(h=>h.classList.remove('receiving'));lane.querySelectorAll('.servingCart').forEach(c=>c.remove());lane.dataset.phase='idle'}
 function next(){
  if(busy||!queue.length||document.hidden||!overlay.hidden)return;
  busy=true;clearTimeout(sadTimer);screen.classList.remove('sad');
  const food=queue.shift(),side=turn++%2?'right':'left',host=gameHosts.querySelector('.'+side);
  gameHosts.querySelectorAll('.host').forEach(h=>h.classList.remove('receiving'));host.classList.add('receiving');
  const cart=document.createElement('div');cart.className='servingCart';food.classList.add('servingFood');cart.append(food);lane.append(cart);cart.dataset.food=food.getAttribute('aria-label')||'';
  const lr=lane.getBoundingClientRect(),hr=host.getBoundingClientRect(),target=(hr.left+hr.right)/2-lr.left-18;
  cart.style.setProperty('--start-x',(lr.width+40)+'px');cart.style.setProperty('--target-x',target+'px');
  food.style.setProperty('--bite-rise',(hr.top+hr.height*.52-(lr.top+lr.height*.68-6))+'px');
  const travel=reduced.matches?150:850;
  cart.style.animation='sushiDeliver '+travel+'ms linear forwards';lane.dataset.phase='delivering';lane.dataset.target=side;screen.classList.add('delivering');
  later(()=>{cart.style.animation='none';cart.style.transform='translateX('+target+'px)';screen.classList.add('eating');lane.dataset.phase='eating';food.classList.add('takingBite')},travel);
  later(()=>{food.hidden=true;cart.classList.add('empty')},travel+450);
  later(()=>{screen.classList.remove('eating');screen.classList.add('celebrating');lane.dataset.phase='happy';cart.style.animation='sushiPlateReturn 650ms ease-in forwards'},travel+900);
  later(()=>{cart.remove();screen.classList.remove('delivering','eating','celebrating');host.classList.remove('receiving');lane.dataset.phase='idle';busy=false;next()},travel+1600);
 }
 function fail(){stopServing();clearTimeout(sadTimer);screen.classList.remove('sad');void screen.offsetWidth;screen.classList.add('sad');sadTimer=setTimeout(()=>{if(overlay.hidden)screen.classList.remove('sad')},1600)}
 function sync(){gameHosts.classList.toggle('stopped',document.hidden);resultHosts.classList.toggle('stopped',document.hidden);if(document.hidden||!overlay.hidden)stopServing();if(hadResult&&overlay.hidden){screen.classList.remove('sad','celebrating');lastFood=null}hadResult=!overlay.hidden}
 document.addEventListener('visibilitychange',sync);new MutationObserver(sync).observe(overlay,{attributes:true,attributeFilter:['hidden']});
 const sound=play;play=function(name){sound(name);if(document.hidden)return;if(name==='lifeLost'||name==='lose'){fail();return}if(name==='match'&&overlay.hidden&&lastFood){if(queue.length<4)queue.push(lastFood.cloneNode(true));next()}};
})();
