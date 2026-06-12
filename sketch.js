let battery = 100;
let harvest = 0;
let sustainability = 100;
let drone;
let fields = [];
let gameActive = false;
let solarStation;
let particles = [];

function setup() {
    let canvas = createCanvas(800, 600);
    canvas.parent('game-container');
    
    // Criar campos da fazenda
    let cols = 4;
    let rows = 3;
    let w = width / cols;
    let h = height / rows;
    
    for(let i=0; i<cols; i++) {
        for(let j=0; j<rows; j++) {
            fields.push(new Field(i * w + w/2, j * h + h/2, w - 20, h - 20));
        }
    }
    
    solarStation = { x: 700, y: 100, r: 80 };
    drone = new Drone();
    
    textAlign(CENTER, CENTER);
}

function draw() {
    background(51, 105, 30);
    
    // Desenhar Estação Solar
    drawSolarStation();
    
    if (!gameActive) {
        drawStartScreen();
        return;
    }

    // Atualizar UI
    document.getElementById('battery').innerText = floor(battery);
    document.getElementById('harvest').innerText = harvest;
    document.getElementById('sust').innerText = floor(sustainability);

    // Processar Campos
    for (let f of fields) {
        f.update();
        f.display();
    }

    // Processar Drone
    drone.update();
    drone.display();

    // Processar Partículas
    for (let i = particles.length - 1; i >= 0; i--) {
        particles[i].update();
        particles[i].display();
        if (particles[i].finished()) particles.splice(i, 1);
    }

    // Lógica de Bateria
    if (dist(drone.x, drone.y, solarStation.x, solarStation.y) < solarStation.r/2) {
        battery = constrain(battery + 0.5, 0, 100);
        if (frameCount % 10 == 0) createParticles(drone.x, drone.y, color(255, 255, 0));
    } else {
        battery -= 0.05;
    }

    if (battery <= 0) {
        gameActive = false;
        battery = 0;
    }
}

function drawSolarStation() {
    fill(255, 255, 0, 150);
    ellipse(solarStation.x, solarStation.y, solarStation.r);
    fill(255);
    textSize(40);
    text("☀️", solarStation.x, solarStation.y);
    textSize(12);
    text("RECARGA", solarStation.x, solarStation.y + 30);
}

function drawStartScreen() {
    fill(0, 0, 0, 200);
    rect(0, 0, width, height);
    
    fill(255);
    textSize(50);
    text("🛸 AGRO-DRONE", width/2, height/2 - 80);
    
    textSize(20);
    text("Tecnologia e Sustentabilidade no Campo!", width/2, height/2 - 20);
    
    fill(255, 255, 0);
    if (battery <= 0) {
        text("BATERIA ESGOTADA!", width/2, height/2 + 40);
        text("COLHEITA TOTAL: " + harvest, width/2, height/2 + 80);
        text("CLIQUE PARA REINICIAR", width/2, height/2 + 140);
    } else {
        text("CLIQUE PARA DECOLAR", width/2, height/2 + 60);
    }
    
    fill(200);
    textSize(16);
    text("1. Mova o drone com o mouse\n2. Clique nos campos para Irrigar 💧 ou Colher 🌽\n3. Recarregue na Estação Solar ☀️ para não cair!", width/2, height/2 + 220);
}

function mousePressed() {
    if (!gameActive) {
        battery = 100;
        harvest = 0;
        sustainability = 100;
        for(let f of fields) f.reset();
        gameActive = true;
        return;
    }

    for (let f of fields) {
        if (f.isMouseOver()) {
            if (f.state === 'dry') {
                f.state = 'growing';
                createParticles(f.x, f.y, color(0, 191, 255));
                showMsg("Irrigação de Precisão Ativada! 💧");
            } else if (f.state === 'ready') {
                f.state = 'dry';
                harvest++;
                createParticles(f.x, f.y, color(255, 215, 0));
                showMsg("Colheita Automatizada Concluída! 🌽");
            }
        }
    }
}

function showMsg(t) {
    document.getElementById('msg-box').innerText = t;
}

function createParticles(x, y, col) {
    for(let i=0; i<10; i++) {
        particles.push(new Particle(x, y, col));
    }
}

class Field {
    constructor(x, y, w, h) {
        this.x = x;
        this.y = y;
        this.w = w;
        this.h = h;
        this.reset();
    }
    reset() {
        this.state = random(['dry', 'growing', 'ready']);
        this.timer = random(100, 300);
    }
    update() {
        if (this.state === 'growing') {
            this.timer--;
            if (this.timer <= 0) {
                this.state = 'ready';
                this.timer = random(200, 400);
            }
        }
    }
    display() {
        push();
        translate(this.x, this.y);
        if (this.state === 'dry') fill(139, 69, 19, 150);
        else if (this.state === 'growing') fill(124, 252, 0, 150);
        else fill(255, 215, 0, 200);
        
        rectMode(CENTER);
        rect(0, 0, this.w, this.h, 10);
        
        textSize(40);
        if (this.state === 'dry') text("🏜️", 0, 0);
        else if (this.state === 'growing') text("🌱", 0, 0);
        else text("🌽", 0, 0);
        pop();
    }
    isMouseOver() {
        return mouseX > this.x - this.w/2 && mouseX < this.x + this.w/2 &&
               mouseY > this.y - this.h/2 && mouseY < this.y + this.h/2;
    }
}

class Drone {
    constructor() {
        this.x = width/2;
        this.y = height/2;
    }
    update() {
        this.x = lerp(this.x, mouseX, 0.1);
        this.y = lerp(this.y, mouseY, 0.1);
    }
    display() {
        push();
        translate(this.x, this.y);
        // Hélices animadas
        stroke(200);
        strokeWeight(2);
        let r = frameCount * 0.5;
        line(cos(r)*30, sin(r)*30, cos(r+PI)*30, sin(r+PI)*30);
        line(cos(-r)*30, sin(-r)*30, cos(-r+PI)*30, sin(-r+PI)*30);
        
        textSize(50);
        text("🛸", 0, 0);
        pop();
    }
}

class Particle {
    constructor(x, y, col) {
        this.x = x;
        this.y = y;
        this.vel = p5.Vector.random2D().mult(random(1, 3));
        this.alpha = 255;
        this.col = col;
    }
    update() {
        this.x += this.vel.x;
        this.y += this.vel.y;
        this.alpha -= 10;
    }
    display() {
        noStroke();
        fill(red(this.col), green(this.col), blue(this.col), this.alpha);
        ellipse(this.x, this.y, 5);
    }
    finished() {
        return this.alpha < 0;
    }
}
