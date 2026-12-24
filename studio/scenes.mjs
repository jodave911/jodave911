// The scenes. Each has a size, a length in seconds, its markup, and at(t): what moves when.
// Characters come from Keralavatar (github.com/jodave911/keralavatar) and bring their own idle motion.
import { generateAvatar } from './keralavatar.mjs';

export const C = { ink:'#1C1C1C', cream:'#FFF7E3', yellow:'#F6BE3B', red:'#E4572E', green:'#3C8D68', blue:'#4A7FA7', pink:'#F4A698', road:'#33302E' };

const who = (character, size, seed = character, pins = {}) =>
  generateAvatar(seed, { character, size, animate:true, grain:false, prop:'none', expression:'wide-eyed', id:`${character}-${seed}`.replace(/\W/g,''), ...pins }).svg
    .replace(/<title>.*?<\/title>/, '');
const put = (id, x, y, html, css = '') => `<div id="${id}" style="position:absolute;left:${x}px;top:${y}px;${css}">${html}</div>`;
const bubble = (id, x, y, text, side = 'left', css = '') => put(id, x, y, `<div class="b ${side}">${text}</div>`, 'opacity:0;' + css);

// ---- Browser-side helpers, shared by every at() ----
export const helpers = `
const $=id=>document.getElementById(id);
const clamp=x=>Math.max(0,Math.min(1,x));
const span=(t,a,b)=>clamp((t-a)/(b-a));
const out=x=>1-Math.pow(1-x,3), io=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
const mix=(a,b,k)=>a+(b-a)*k;
const pop=x=>x<=0?0:x>=1?1:1+2.2*Math.pow(x-1,3)+1.2*Math.pow(x-1,2);
const move=(id,x,y=0,r=0)=>$(id).style.transform='translate('+x+'px,'+y+'px) rotate('+r+'deg)';
const say=(id,t,a,b)=>{const k=pop(span(t,a,a+.28)),o=1-span(t,b,b+.15);$(id).style.opacity=k>0&&o>0?1:0;$(id).style.transform='scale('+Math.max(.01,k*o)+')'};
`;

const palm = (id, x, y, s) => put(id, x, y, who('thengu', s, id, { palette:0, spot:'manjadikkuru' }));

export const scenes = {
  // A release to production meets the one thing with more authority than production.
  hero: { w:1200, h:600, len:9, fps:12, bg:C.yellow, still:4.9, html:`
    <div style="position:absolute;left:64px;top:44px;font:800 136px/1 Baloo;letter-spacing:-4px">Joshua David</div>
    <div style="position:absolute;left:70px;top:182px;font:600 47px/1.16 Baloo;letter-spacing:-.6px">I build AI agents. Then I supervise them.</div>
    <div style="position:absolute;left:0;top:452px;width:1200px;height:148px;background:${C.road}"></div>
    <div style="position:absolute;left:0;top:452px;width:1200px;height:8px;background:${C.ink}"></div>
    ${[0,1,2,3,4,5,6].map(i => `<div style="position:absolute;left:${i*190-20}px;top:546px;width:100px;height:9px;border-radius:5px;background:${C.cream}"></div>`).join('')}
    ${palm('p1', 985, 214, 250)}
    ${put('auto', 0, 330, who('auto', 200, 'auto', { palette:0, expression:'cheerful-grin' }) + '<div class="tag" style="left:44px;top:-22px">hotfix</div>')}
    ${put('bus', 0, 286, who('anavandi', 250, 'bus', { palette:0 }) + '<div class="tag" style="left:42px;top:-26px">v2.0 to prod</div>')}
    ${put('cat', 880, 372, who('naadan-poocha', 190, 'cat', { palette:0, expression:'sleepy-chill' }))}
    ${put('z1', 905, 372, 'z', 'font:800 40px/1 Baloo')}${put('z2', 885, 340, 'z', 'font:800 54px/1 Baloo')}
    ${bubble('s1', 726, 236, 'PEEEP!', 'left')}
    ${bubble('s2', 22, 330, 'Peep!', 'left side', 'transform-origin:100% 50%')}
    ${bubble('s3', 726, 236, 'OK. Monday.', 'left')}
  `, at:`
    const go=t<5.9; const bx=go?mix(-300,490,out(span(t,.3,2.2))):mix(490,-300,io(span(t,6.3,8.3)));
    const ax=go?mix(-260,200,out(span(t,1.5,2.9))):mix(200,-260,io(span(t,6.0,7.6)));
    const mv=(t>.3&&t<2.1)||(t>6.4&&t<8.2), b=mv?Math.sin(t*38)*3:0;
    const nod=t>1.9&&t<2.5?Math.sin((t-1.9)/.6*Math.PI)*5:0;
    move('bus',bx,b,nod); move('auto',ax,((t>1.5&&t<2.8)||(t>6.1&&t<7.5))?Math.sin(t*44)*3:0,t>2.6&&t<3.1?Math.sin((t-2.6)/.5*Math.PI)*5:0);
    say('s1',t,2.7,3.6); say('s2',t,3.3,4.3); say('s3',t,4.7,6.2);
    for(const [id,o] of [['z1',0],['z2',.5]]){const k=(t/1.5+o)%1;$(id).style.opacity=Math.sin(k*Math.PI);move(id,-k*14,-k*34,-8)}
  ` },

  // A parrot is the most honest picture of a language model there is.
  review: { w:1200, h:600, len:9.6, fps:12, bg:C.green, still:7.4, html:`
    ${put('parrot', 730, 118, who('thathamma', 460, 'llm', { palette:1, spot:'ink-stars' }))}
    ${bubble('m1', 64, 48, 'Did you fix the bug?', 'me')}
    ${bubble('a1', 270, 168, 'Yes! All tests pass.', 'left dark', 'transform-origin:100% 50%')}
    ${bubble('m2', 64, 304, 'Where are the tests?', 'me')}
    ${bubble('a2', 390, 424, 'What tests?', 'left dark', 'transform-origin:100% 50%')}
  `, at:`
    say('m1',t,.5,9.0);say('a1',t,2.1,9.0);say('m2',t,4.1,9.0);say('a2',t,6.4,9.0);
    const j=(a)=>t>a&&t<a+.5?-Math.abs(Math.sin((t-a)/.5*Math.PI*2))*24:0;
    const lean=(t>4.9&&t<6.4)?-9*Math.sin(span(t,4.9,6.4)*Math.PI):0;
    move('parrot',0,j(2.1)+j(6.4),lean);
    const away=io(span(t,4.75,5.05))*(1-io(span(t,9.15,9.45)));$('parrot').style.transform+=' scaleX('+(away*2-1||.02)+')';
  ` },

  // Whoever is chasing, the deadline is one boat length ahead.
  race: { w:1200, h:330, len:4.8, fps:12, bg:C.blue, still:1.2, html:`
    <div id="w1" class="wave" style="top:206px"></div>
    ${put('b1', 640, 60, who('chundan-vallam', 220, 'deadline', { palette:0, expression:'cheerful-grin' }) + '<div class="tag" style="left:14px;top:10px">deadline</div>')}
    ${put('b2', 300, 64, who('chundan-vallam', 220, 'me', { palette:1 }) + '<div class="tag" style="left:40px;top:10px">me</div>')}
    <div id="w2" class="wave" style="top:262px;background-position-x:60px"></div>
  `, at:`
    const s=t/4.8*Math.PI*2;
    move('b1',Math.sin(s)*40,Math.sin(s*3)*5,-2+Math.sin(s*3)*2);
    move('b2',Math.sin(s-.9)*78,Math.sin(s*3+1)*5,-2+Math.sin(s*3+1)*2);
    $('w1').style.transform='translateX('+(-t/4.8*240)+'px)';$('w2').style.transform='translateX('+(-t/4.8*480)+'px)';
  ` },
};

// The crew: one square tile each.
const crew = [
  ['memory',   'anakutty',      C.yellow, { palette:1, prop:'wire-glasses', expression:'cheerful-grin' }],
  ['sre',      'chaya',         C.red,    { palette:0, expression:'cozy-squint' }],
  ['deploys',  'auto',          C.blue,   { palette:0, expression:'cheerful-grin' }],
  ['alerts',   'naadan-poocha', C.pink,   { palette:0, expression:'sleepy-chill' }],
  ['security', 'pulikali',      C.green,  { palette:1, expression:'cheerful-grin' }],
  ['packages', 'thengu',        C.cream,  { palette:0 }],
];
for (const [name, ch, bg, pins] of crew) scenes[name] = { w:400, h:400, len:3.2, fps:12, bg, still:.4,
  html: put('c', 50, 54, who(ch, 300, name, pins)) + (name === 'packages' ? put('nut', 214, 128, '<svg width="46" height="46" viewBox="0 0 46 46"><circle cx="23" cy="23" r="19" fill="#739166" stroke="#1C1C1C" stroke-width="4"/><circle cx="18" cy="16" r="2.4"/><circle cx="26" cy="15" r="2.4"/><circle cx="22" cy="23" r="2.4"/></svg>') : ''),
  at: name === 'packages' ? `const k=span(t,1.2,1.75),r=span(t,1.75,2.3);$('nut').style.opacity=t>1.2&&t<2.7?1:0;move('nut',10+r*44,k*k*176-Math.sin(r*Math.PI)*34,r*200)`
    : name === 'deploys' ? `const z=span(t,1.4,1.9),b=span(t,2.0,2.6);move('c',z<1?mix(0,420,z*z):mix(-420,0,out(b)))`
    : `` };

export const css = `
*{box-sizing:border-box}body{margin:0;overflow:hidden;color:${C.ink}}
.tag{position:absolute;white-space:nowrap;background:${C.cream};border:4px solid ${C.ink};border-radius:8px;padding:4px 12px 0;font:800 27px/1.1 Baloo}
.b{position:relative;white-space:nowrap;background:${C.cream};border:5px solid ${C.ink};border-radius:26px;padding:15px 28px 9px;font:800 44px/1.1 Baloo;letter-spacing:-.5px}
.b.dark{background:${C.yellow}}
.b::after{content:'';position:absolute;width:24px;height:24px;background:inherit;border:solid ${C.ink};border-width:0 5px 5px 0;transform:rotate(45deg);bottom:-15px;left:44px}
.b.dark::after,.b.side::after{left:auto;right:-15px;bottom:24px;transform:rotate(-45deg)}
.wave{position:absolute;left:0;width:1800px;height:130px;background:url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='120' height='130'><path d='M0 18Q30 -6 60 18T120 18V130H0Z' fill='#2F5F86'/><path d='M0 18Q30 -6 60 18T120 18' fill='none' stroke='#1C1C1C' stroke-width='5'/></svg>`)}") repeat-x}`;
