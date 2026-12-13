var blocks = {};
const blockSize = 20
let id = 1;
var hr=0;
var x=0;
var y=0;
var invl={}
var deltas = {}
var seedw=5356
const world = document.getElementById('world');
function get_mat(t) {
        let mat=""
            if(t==1) {
                mat="url('assets/textures/earth.png')"
            }
            if(t==2) {
                mat="url('assets/textures/log.png')"
            }
            if(t==3) {
                mat="url('assets/textures/ls.png')"
            }
            if(t==4) {
                mat="url('assets/textures/board.png')"
            }
            if(t==5) {
                mat="url('assets/textures/board_sword.png')"
            }
            if(t==6) {
                mat="url('assets/textures/dirt_sword.png')"
            }
            if(t==7) {
                mat="url('assets/textures/stick.png')"
            }
            if(t==8)  {
                mat="url('assets/textures/stone.png')"
            }
            if(t==9)  {
                mat="url('assets/textures/med.png')"
            }
            if(t==10)  {
                mat="url('assets/textures/copper.png')"
            }
            if(t==11) {
                mat="url('assets/textures/stone_sword.png')"
            }
            if(t==12) {
                mat="url('assets/textures/copper_sword.png')"
            }
            if(t==13) {
                mat="url('assets/textures/obs.png')"
            }
            if(t==14) {
                mat="url('assets/textures/obs_sword.png')"
            }
            return mat
        }
function addinv(t,ts) {
if(!invl[t]) {
    invl[t]=ts;
}
else {
    invl[t]=invl[t]+ts;
}
}

function setSky(color) {
  document.body.style.background = color;
}

function width() {
    return Math.round(document.body.clientWidth);
}

function height() {
    return document.documentElement.clientHeight;
}

function init() {
    hr=Math.round(height()/blockSize);
}
function noise(x, z) {
            return Math.sin(x * 0.04) * Math.cos(z * 0.04) + Math.sin((x + z) * 0.02);
        }
        function getHeight(x) { 
        z=0;return Math.floor(noise(x, z) * 3 + 6); }
function is(x, y) {
  x = Math.floor(x)
  y = Math.floor(y)
  return Object.values(blocks).some(b => Math.round(b.x) === x && Math.round(b.y) === y);
}
function display_is(x,y) {
    w=Math.round(width()/blockSize/2)
    h=Math.round(hr/2)
    return is(x+w,y+h)
}
function slow_down() {
    y+=0.3
    setTimeout(() => {
  y+=0.3
}, 100);
setTimeout(() => {
  y+=0.3
}, 100);
}
function slow_up() {
    y-=1
    setTimeout(() => {
  y-=1
}, 100);
setTimeout(() => {
  y-=1.2
}, 100);
}
function dt(id,t,x,y,type) {
    deltas[id] = {x:x,y:y,t:t,type:type}
}
function slw(name,source) {
    localStorage.setItem("cubegame_"+name, JSON.stringify(source))
}
function glw(name) {
    return JSON.parse(localStorage.getItem("cubegame_"+name))
}
function bnw(sd) {
    if(!sd) return
    tid=1
    for ([key, vl] of Object.entries(sd)) {
    tid+=1
    console.log(vl)
    if(vl.t=="p") {
        dt(tid,vl.t,vl.x,vl.y,vl.type)
        addBlock(vl.x,vl.y,get_mat(vl.type),vl.type)
    }
}
}
function addBlock(x, y, mat, type) {
  const cube = document.createElement('div');
  cube.style.cssText = `
    background: ${mat};
    position: absolute;
    left: ${x * blockSize}px;
    top: ${y * blockSize}px;
    width: ${blockSize}px;
    height: ${blockSize}px;
  `;
  cube.setAttribute("onclick",`if(breaks){breakb(this);delete blocks[${id}];dt(${id},"b",${x},${y},${type});addinv(${type},1)};invu()`)
  blocks[id++] = { x, y, mat, type, cube };
  world.append(cube);
  return cube;
}

function tp(x, y) {
  world.style.transform =
    `translate(${-x * blockSize}px, ${-y * blockSize}px)`;
}
function full(y,mat,type) {
    w=width()/blockSize
    for (let x=0;x<w;x++) {
        addBlock(x,y,mat,type);
    }
}
function mulberry32(seed) {
  return function() {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(seedw);