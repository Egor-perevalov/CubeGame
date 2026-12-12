// vars

// elements
const world = document.getElementById("world");
var x = 0;
var y = 0;
// other vars
const mats = {
    1: "earth"
}
const keys = {};
var blocks = {}
const blockSize = 20;
var blockID = 0;
const speed = 0.2;
const SpeedY = 0.2;
var isJump = false;
var isPd = true;
var fpsCount = 0;

// functions
function noise(x, z) {
    // noise for 3d
    return Math.sin(x * 0.04) * Math.cos(z * 0.04) + Math.sin((x + z) * 0.02);
}
function getHeight_3d(x, z) { 
    return Math.floor(noise(x, z) * 3 + 6); 
}
function getHeight(x) {
    // 3d in 2d getHeight
    let z = 0;
    return getHeight_3d(x, z)
}
function setSky(colorSky) {
    document.body.style.background = colorSky;
}
function get_mat(t, typeFormat=".png") {
    return "url(\"assets/textures/"+mats[t]+typeFormat +"\")";
}
function hg() {
    return window.innerHeight;
}
function wd() {
    return window.innerWidth;
}
function slowUp() {
    isJump = true;
    setTimeout(()=>{y-=0.34},100)
    setTimeout(()=>{y-=0.33},200)
    setTimeout(()=>{y-=0.33},300)
    setTimeout(()=>{y-=0.34},360)
    setTimeout(()=>{y-=0.33},400)
    setTimeout(()=>{y-=0.34;isJump=false;},500)
}
function del_block(id, el) {
    // 1. Delete element
    el.remove()
    // 2. Delete block
    delete blocks[id]
    // 3. console
    console.log(1)
}
function addBlock(x, y, t) {
    let xb = x*blockSize;
    let yb = y*blockSize;
    let material = get_mat(t);
    let block = document.createElement("div");
    block.style.cssText = `position: absolute;
left: ${xb}px;
top: ${yb}px;
background-image: ${material};
width: ${blockSize}px;
height: ${blockSize}px;`;
block.setAttribute("onclick", `del_block(${blockID}, this)`)
    world.appendChild(block)
    blocks[blockID] = {
        x: xb,
        y: yb,
        t: t
    }
    blockID++;
    return block;
}
function tp(x,y) {
    let xp = x*blockSize;
    let yp = y*blockSize;
    world.style.transform = `translate(${-xp}px, ${-yp}px)`;
}



// generate and unload chunks
// Настройки чанков
const chunkWidth = 16;   // ширина одного чанка в блоках
const renderDistance = 6; // сколько чанков прогружать влево и вправо от игрока
const worldDepth = 15;   // глубина мира вниз (в блоках)
const activeChunks = {}; // хранилище активных чанков: { chunkX: [div1, div2, ...] }

// Генерация одного чанка по его индексу (chunkX)
function loadChunk(chunkX) {
    if (activeChunks[chunkX]) return; // уже загружен
    activeChunks[chunkX] = [];

    let startX = chunkX * chunkWidth;
    for (let i = 0; i < chunkWidth; i++) {
        let bx = startX + i;
        let surfaceY = getHeight(bx); // высота поверхности (отсчет сверху вниз)

        // Заполняем землю от поверхности до дна мира
        for (let by = surfaceY; by < worldDepth; by++) {
            let blockEl = addBlock(bx, by, 1);
            activeChunks[chunkX].push(blockEl);
        }
    }
}

// Выгрузка чанка: удаляем и из DOM, и из blocks
function unloadChunk(chunkX) {
    if (!activeChunks[chunkX]) return;
    
    // Удаляем все div-блоки этого чанка со страницы и из blocks
    for (let blockEl of activeChunks[chunkX]) {
        for (let id in blocks) {
            if (blocks[id].x === blockEl.offsetLeft && blocks[id].y === blockEl.offsetTop) {
                delete blocks[id];
                break;
            }
        }
        blockEl.remove();
    }
    delete activeChunks[chunkX];
}


// Проверка, какие чанки загрузить, а какие выгрузить
function updateChunks() {
    // Вычисляем, в каком чанке сейчас находится игрок
    let currentChunk = Math.floor(x / chunkWidth);
    let minChunk = currentChunk - renderDistance;
    let maxChunk = currentChunk + renderDistance;

    // 1. Загружаем недостающие чанки вокруг игрока
    for (let cx = minChunk; cx <= maxChunk; cx++) {
        loadChunk(cx);
    }

    // 2. Выгружаем чанки, которые ушли далеко за экран
    for (let cx in activeChunks) {
        let chunkIndex = Number(cx);
        if (chunkIndex < minChunk || chunkIndex > maxChunk) {
            unloadChunk(chunkIndex);
        }
    }
}
function is(x, y) {
    // не спрашивайте почему O(n)
    // не лагает? так что молчите
    x = x * blockSize;
    y = y*blockSize;
    for (let id in blocks) {
        let blockData = blocks[id];
        if(Math.round(x) == Math.round(blockData.x) && Math.round(y) == Math.round(blockData.y)) {
            return true;
        }
        else {
            continue;
        }
    }
    return false;
}
function display_is(x, y) {
    let height = Math.floor((Math.floor(y)+Math.floor(hg()/2/blockSize)));
    let width = Math.floor(x)+Math.floor(wd()/2/blockSize);
    return is(width, height)
}

// 2 цикла
function update() {
    if(!isJump && !display_is(x, y+1.8)) {
        y+=SpeedY;
        isPd = true;
    }
    else {
        isPd = false;
    }
    if (keys["KeyA"] || keys["ArrowLeft"]) {
        x -= speed;
    }
    if (keys["KeyD"] || keys["ArrowRight"]) {
        x += speed;
    }
    if (keys["Space"]) {
        if(!isJump && !isPd) {
            slowUp()
            isJump = true
        }
    }
    updateChunks();
}
setInterval(() => {
    fps.textContent = fpsCount;
    fpsCount = 0;
},1000);
setInterval(() => {
    update()
}, 50)
function animate() {
    tp(x,y)
    fpsCount++;
    requestAnimationFrame(animate)
}
window.addEventListener("keydown", (e) => {
    keys[e.code] = true;
});
window.addEventListener("keyup", (e) => {
    keys[e.code] = false;
});
function start() {
    animate()
    y = -20
}
start()