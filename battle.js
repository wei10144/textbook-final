// =========================================
// 像素戰鬥小遊戲核心邏輯 (p5.js Instance Mode)
// =========================================

const battleSketch = (p) => {
    // --- 遊戲設定 ---
    const CW = 800; const CH = 400;
    const GROUND_Y = CH - 50;
    const GRAVITY = 0.6;
    const JUMP_FORCE = -12;
    const MOVE_SPEED = 5;

    // --- 遊戲狀態 ---
    let gameState = 'start_screen'; 
    let battleEndControls, battleEndMessage, battleStartScreen;

    // --- 實體物件 ---
    let player, enemy;
    let projectiles = [];
    let particles = []; 

    // --- 玩家技能冷卻 ---
    const COOLDOWNS = { fire: 3000, thunder: 3000, fusion: 5000 };
    let lastCastTime = { fire: 0, thunder: 0, fusion: 0 };
    
    // 按鈕變數
    let btnFire, btnThunder, btnFusion;

    // ================== P5.js 生命週期 ==================
    p.setup = () => {
        let cnv = p.createCanvas(CW, CH);
        cnv.parent('battle-canvas-container');
        p.textFont("'Cubic 11', monospace");
        p.noSmooth(); 

        cnv.mousePressed(() => { 
            if (gameState === 'playing') p.loop(); 
        });

        // 1. 獲取 DOM 元素
        battleEndControls = document.getElementById('battle-end-controls');
        battleEndMessage = document.getElementById('battle-end-message');
        battleStartScreen = document.getElementById('battle-start-screen');
        
        btnFire = document.getElementById('spell-btn-fire');
        btnThunder = document.getElementById('spell-btn-thunder');
        btnFusion = document.getElementById('spell-btn-fusion');

        // 2. 綁定技能按鈕
        if(btnFire) btnFire.onclick = () => triggerSpell('fire');
        if(btnThunder) btnThunder.onclick = () => triggerSpell('thunder');
        if(btnFusion) btnFusion.onclick = () => triggerSpell('fusion');

        // 3. 綁定「開始戰鬥」按鈕
        const startBtn = document.getElementById('btn-start-game');
        if (startBtn) {
            startBtn.onclick = () => {
                if(battleStartScreen) battleStartScreen.classList.add('hidden');
                gameState = 'playing';
                initBattle(); 
                p.loop(); 
            };
        }

        // 4. ★★★ 修正：綁定「返回」按鈕 (改用 ID 綁定，不用 window 全域) ★★★
        const returnBtn = document.getElementById('btn-battle-return');
        if (returnBtn) {
            returnBtn.onclick = () => {
                // 隱藏結束訊息
                battleEndControls.classList.add('hidden');
                // 顯示開始畫面
                battleStartScreen.classList.remove('hidden');
                // 重置狀態
                gameState = 'start_screen';
                initBattle();
                // 畫一次背景預覽
                p.background('#222');
                drawEnvironment();
                if(player) player.display();
                if(enemy) enemy.display();
                // 暫停等待
                p.noLoop();
            };
        }

        // 初始化但不開始
        initBattle(); 
        p.background('#222');
        drawEnvironment();
        if(player) player.display();
        if(enemy) enemy.display();
        p.noLoop(); 
    };

    // 核心攻擊觸發
    function triggerSpell(type) {
        if (gameState !== 'playing' || !player) return;
        let now = p.millis();
        let cdTime = COOLDOWNS[type];
        if (now - lastCastTime[type] > cdTime) {
            player.attack(type);
            lastCastTime[type] = now;
            startCooldownUI(type, cdTime);
        }
    }

    function initBattle() {
        player = new Player(100, GROUND_Y - 60);
        enemy = new Enemy(CW - 150, GROUND_Y - 80);
        projectiles = [];
        particles = [];
        resetCooldownUI();
    }

    p.draw = () => {
        p.background('#222'); 
        drawEnvironment();

        if (gameState === 'playing') {
            updateGame();
        }

        if (player) { player.update(); player.display(); }
        if (enemy) { enemy.update(); enemy.display(); }

        for (let i = projectiles.length - 1; i >= 0; i--) {
            projectiles[i].update();
            projectiles[i].display();
            if (projectiles[i].offScreen() || projectiles[i].hit) {
                projectiles.splice(i, 1);
            }
        }

        for (let i = particles.length - 1; i >= 0; i--) {
            particles[i].update(); particles[i].display();
            if (particles[i].life < 0) particles.splice(i, 1);
        }

        drawUI();

        if (gameState === 'victory' || gameState === 'defeat') {
            drawEndScreenOverlay();
            p.noLoop(); 
            showEndControls();
        }
    };

    function updateGame() {
        player.vx = 0;
        if (p.keyIsDown(65) || p.keyIsDown(p.LEFT_ARROW)) player.vx = -MOVE_SPEED;
        if (p.keyIsDown(68) || p.keyIsDown(p.RIGHT_ARROW)) player.vx = MOVE_SPEED;
        if ((p.keyIsDown(87) || p.keyIsDown(p.UP_ARROW)) && player.y > GROUND_Y - 120) player.y -= 2; 
        if ((p.keyIsDown(83) || p.keyIsDown(p.DOWN_ARROW)) && player.y < GROUND_Y - 20) player.y += 2;       
        if (p.keyIsDown(32) && !player.jumping) { 
            player.vy = JUMP_FORCE;
            player.jumping = true;
        }

        checkCollisions();

        if (player.hp <= 0) {
            gameState = 'defeat';
            spawnExplosion(player.x, player.y, '#C0392B', 50);
        } else if (enemy.hp <= 0) {
            gameState = 'victory';
            spawnExplosion(enemy.x, enemy.y, '#F1C40F', 80);
        }
    }

    p.keyPressed = () => {
        if (p.keyCode === 32 && gameState === 'playing') return false; 
    }

    function checkCollisions() {
        projectiles.forEach(proj => {
            if (proj.owner === 'player') {
                if (enemy.hits(proj)) {
                    enemy.takeDamage(proj.damage);
                    if (proj.spellType === 'fire') enemy.inflictBurn();
                    proj.hit = true;
                    spawnExplosion(proj.x, proj.y, proj.color, 20);
                }
            } else {
                if (player.hits(proj)) {
                    player.takeDamage(proj.damage);
                    if (proj.spellType === 'fire') player.inflictBurn();
                    proj.hit = true;
                    spawnExplosion(proj.x, proj.y, proj.color, 20);
                }
            }
        });
    }

    function drawEnvironment() {
        p.noStroke();
        p.fill('#3E2723'); p.rect(0, GROUND_Y, CW, CH - GROUND_Y);
        p.fill('#5D4037'); p.rect(0, GROUND_Y, CW, 10); 
        p.fill(50); p.rect(100, GROUND_Y-150, 40, 150); 
        p.rect(CW-150, GROUND_Y-200, 60, 200); 
    }

    function drawUI() {
        if (!player || !enemy) return; 
        drawHealthBar(20, 20, player.hp, player.maxHp, '#2ECC71', 'PLAYER HP');
        drawHealthBar(CW - 220, 20, enemy.hp, enemy.maxHp, '#C0392B', 'ENEMY HP');
        if (player.isBurning) { p.fill('#E67E22'); p.textSize(12); p.text("BURNING!", 20, 50); }
        if (enemy.isBurning) { p.fill('#E67E22'); p.textSize(12); p.text("BURNING!", CW - 220, 50); }
    }

    function drawHealthBar(x, y, hp, maxHp, color, label) {
        p.textAlign(p.LEFT, p.TOP); p.textSize(14); p.fill(255); p.text(label, x, y - 18);
        p.noStroke(); p.fill(100); p.rect(x, y, 200, 20); 
        let hpWidth = p.map(hp, 0, maxHp, 0, 200);
        p.fill(color); p.rect(x, y, hpWidth, 20); 
        p.stroke(0); p.noFill(); p.rect(x, y, 200, 20); 
        p.fill(255); p.textAlign(p.CENTER, p.CENTER); p.text(`${Math.floor(hp)}/${maxHp}`, x + 100, y + 10);
    }

    function drawEndScreenOverlay() {
        p.fill(0, 150); p.rect(0, 0, CW, CH); 
        p.textAlign(p.CENTER, p.CENTER); p.textSize(40);
        if (gameState === 'victory') {
            p.fill('#F1C40F'); p.text("VICTORY!", CW/2, CH/2 - 40);
             if(p.frameCount % 10 === 0) spawnExplosion(p.random(CW), p.random(CH/2), p.random(['#FFD700', '#FF4500']), 30);
        } else if (gameState === 'defeat') {
            p.fill('#C0392B'); p.text("DEFEAT...", CW/2, CH/2 - 40);
            drawPixelSadFace(CW/2, CH/2 + 20);
        }
    }
    
    function drawPixelSadFace(x,y) {
        p.push(); p.translate(x, y); p.scale(4); p.noStroke();
        p.fill('#FFCC00'); p.rect(-5, -5, 10, 10); 
        p.fill(0); p.rect(-3, -2, 2, 2); p.rect(1, -2, 2, 2); 
        p.rect(-3, 2, 6, 1); p.rect(-3, 3, 1, 2); p.rect(2, 3, 1, 2); 
        p.pop();
    }

    function showEndControls() {
        if(battleEndControls) {
            battleEndControls.classList.remove('hidden');
            battleEndMessage.innerText = gameState === 'victory' ? 
                "恭喜！你擊敗了邪惡巫師！" : "你被打倒了...再試一次？";
            battleEndMessage.style.color = gameState === 'victory' ? '#F1C40F' : '#C0392B';
        }
    }

    function startCooldownUI(type, duration) {
        let btn;
        if(type === 'fire') btn = btnFire;
        else if(type === 'thunder') btn = btnThunder;
        else if(type === 'fusion') btn = btnFusion;
        if(!btn) return;

        btn.disabled = true;
        let overlay = btn.querySelector('.cooldown-overlay');
        overlay.style.transition = `height ${duration/1000}s linear`;
        overlay.style.height = '100%';
        setTimeout(() => { overlay.style.height = '0%'; }, 50);
        setTimeout(() => { 
            btn.disabled = false; 
            overlay.style.transition = 'none';
        }, duration);
    }

    function resetCooldownUI() {
        [btnFire, btnThunder, btnFusion].forEach(btn => {
            if(btn) {
                btn.disabled = false;
                let overlay = btn.querySelector('.cooldown-overlay');
                overlay.style.height = '0%';
                overlay.style.transition = 'none';
            }
        });
    }

    // ================== 實體類別定義 ==================
    class Entity {
        constructor(x, y, w, h, hp, color) {
            this.x = x; this.y = y; this.w = w; this.h = h;
            this.vx = 0; this.vy = 0;
            this.hp = hp; this.maxHp = hp;
            this.color = color;
            this.jumping = false;
        }
        update() {
            if (gameState !== 'playing') return;
            this.vy += GRAVITY;
            this.x += this.vx;
            this.y += this.vy;
            if (this.y + this.h > GROUND_Y) {
                this.y = GROUND_Y - this.h;
                this.vy = 0;
                this.jumping = false;
            }
            this.x = p.constrain(this.x, 0, CW - this.w);
        }
        display() {
            p.push();
            p.translate(this.x, this.y);
            if (this.hp < this.maxHp && p.frameCount % 10 < 5 && this.dmgFrame > p.frameCount - 30) p.tint(255, 100, 100); 
            this.drawSprite();
            p.pop();
        }
        takeDamage(dmg) {
            this.hp = p.max(0, this.hp - dmg);
            this.dmgFrame = p.frameCount;
        }
        hits(proj) {
            return proj.x > this.x && proj.x < this.x + this.w &&
                   proj.y > this.y && proj.y < this.y + this.h;
        }
        drawSprite() { }
    }

    class Player extends Entity {
        constructor(x, y) { 
            super(x, y, 40, 60, 100, '#3498DB'); 
            this.isBurning = false; this.burnEndTime = 0; this.nextBurnTick = 0;
        }
        update() {
            super.update();
            if (gameState === 'playing' && this.isBurning) {
                if (p.millis() < this.burnEndTime) {
                    if (p.millis() > this.nextBurnTick) {
                        this.takeDamage(1); 
                        spawnExplosion(this.x + this.w/2, this.y + this.h/2, '#E67E22', 5); 
                        this.nextBurnTick = p.millis() + 1000;
                    }
                } else this.isBurning = false; 
            }
        }
        display() {
            super.display();
            if (this.isBurning && p.frameCount % 5 === 0) {
                p.noStroke(); p.fill(255, 100, 0, 150); p.circle(this.x + p.random(this.w), this.y + p.random(this.h), 5);
            }
        }
        inflictBurn() { this.isBurning = true; this.burnEndTime = p.millis() + 5000; this.nextBurnTick = p.millis() + 1000; }
        drawSprite() {
            p.noStroke(); p.fill(this.color); p.rect(0, 20, 40, 40); 
            p.fill('#FFCC99'); p.rect(10, 10, 20, 20); 
            p.fill('#2980B9'); p.triangle(0, 10, 40, 10, 20, -10); 
            p.fill('#8B4513'); p.rect(35, 25, 5, 25); p.fill('#F1C40F'); p.rect(34, 20, 7, 7);
        }
        attack(type) {
            let dmg, color, size, speed, spellType;
            if (type === 'fire') { dmg = 35; color = '#E74C3C'; size = 20; speed = 8; spellType = 'fire'; } 
            else if (type === 'thunder') { dmg = 40; color = '#F1C40F'; size = 20; speed = 16; spellType = 'thunder'; } 
            else { dmg = 50; color = '#8E44AD'; size = 30; speed = 8; spellType = 'homing'; }
            projectiles.push(new Projectile(this.x + this.w, this.y + this.h/2, speed, 0, dmg, color, size, 'player', spellType));
        }
    }

    class Enemy extends Entity {
        constructor(x, y) { 
            super(x, y, 60, 80, 200, '#C0392B');
            this.attackTimer = p.millis() + 2000; this.moveTimer = 0; this.targetX = x;
            this.enemyCooldowns = { fire: -5000, homing: -5000, water: -5000 }; this.lastSpellType = null;
            this.isBurning = false; this.burnEndTime = 0; this.nextBurnTick = 0;
        }
        update() {
            if (gameState === 'playing') {
                if (p.millis() > this.moveTimer) {
                    this.targetX = p.random(CW / 2, CW - 70);
                    this.moveTimer = p.millis() + p.random(500, 2000);
                    if (p.random() < 0.6 && !this.jumping) { this.vy = JUMP_FORCE; this.jumping = true; }
                }
                let dist = this.targetX - this.x;
                if (Math.abs(dist) > 5) { this.vx = dist > 0 ? 4 : -4; } else { this.vx = 0; }
                if (this.isBurning) {
                    if (p.millis() < this.burnEndTime) {
                        if (p.millis() > this.nextBurnTick) {
                            this.takeDamage(1); 
                            spawnExplosion(this.x + this.w/2, this.y + this.h/2, '#E67E22', 5);
                            this.nextBurnTick = p.millis() + 1000;
                        }
                    } else this.isBurning = false;
                }
            }
            super.update();
            if (gameState !== 'playing') return;
            if (p.millis() > this.attackTimer) { this.tryAttack(); this.attackTimer = p.millis() + p.random(1500, 2500); }
        }
        display() {
            super.display();
            if (this.isBurning && p.frameCount % 5 === 0) {
                p.noStroke(); p.fill(255, 100, 0, 150); p.circle(this.x + p.random(this.w), this.y + p.random(this.h), 8);
            }
        }
        inflictBurn() { this.isBurning = true; this.burnEndTime = p.millis() + 5000; this.nextBurnTick = p.millis() + 1000; }
        drawSprite() {
             p.noStroke(); p.fill(this.color); p.rect(0, 30, 60, 50); 
            p.fill('#7F8C8D'); p.rect(15, 15, 30, 30); p.fill(0); p.rect(20, 25, 5, 5); p.rect(35, 25, 5, 5); 
            p.fill('#2c3e50'); p.triangle(-10, 15, 70, 15, 30, -20); p.fill('#4a3121'); p.rect(-10, 30, 8, 40); p.fill('#FF0000'); p.circle(-6, 25, 10);
        }
        tryAttack() {
            let now = p.millis();
            let availableSpells = [];
            let ENEMY_CD = 3000;
            if (now - this.enemyCooldowns.fire > ENEMY_CD) availableSpells.push('fire');
            if (now - this.enemyCooldowns.homing > ENEMY_CD) availableSpells.push('homing');
            if (now - this.enemyCooldowns.water > ENEMY_CD) availableSpells.push('water');
            if (availableSpells.length > 1 && this.lastSpellType) availableSpells = availableSpells.filter(type => type !== this.lastSpellType);
            if (availableSpells.length === 0) return;
            let chosenType = p.random(availableSpells);
            this.executeAttack(chosenType);
            this.enemyCooldowns[chosenType] = now; this.lastSpellType = chosenType;
        }
        executeAttack(type) {
            let damage, color, size, speed;
            if (type === 'fire') { damage = 20; color = '#E67E22'; size = 20; speed = -6; } 
            else if (type === 'homing') { damage = 30; color = '#8E44AD'; size = 18; speed = -8; } 
            else { damage = 40; color = '#3498DB'; size = 25; speed = -16; }
            projectiles.push(new Projectile(this.x, this.y + this.h/2, speed, 0, damage, color, size, 'enemy', type));
        }
    }

    class Projectile {
        constructor(x, y, vx, vy, damage, color, size, owner, spellType) {
            this.x = x; this.y = y; this.vx = vx; this.vy = vy;
            this.damage = damage; this.color = color; this.size = size;
            this.owner = owner; this.spellType = spellType || 'normal'; this.hit = false;
        }
        update() {
            if (this.spellType === 'homing') {
                let target = null;
                if (this.owner === 'player') target = enemy;
                else if (this.owner === 'enemy') target = player;
                if (target) {
                    let angle = p.atan2((target.y + target.h/2) - this.y, (target.x + target.w/2) - this.x);
                    let speed = (this.owner === 'player') ? 8 : 9; 
                    this.vx = p.cos(angle) * speed; this.vy = p.sin(angle) * speed;
                }
            }
            this.x += this.vx; this.y += this.vy;
            if(p.frameCount % 3 === 0) particles.push(new Particle(this.x, this.y, this.color, this.size/2));
        }
        display() {
            p.noStroke(); p.fill(this.color);
            if (this.owner === 'player') p.rect(this.x, this.y, this.size, this.size/2, 5); 
            else p.circle(this.x, this.y, this.size); 
        }
        offScreen() { return this.x < -50 || this.x > CW + 50; }
    }

    class Particle {
        constructor(x, y, color, size) {
            this.x = x; this.y = y; this.color = color; this.size = size;
            this.vx = p.random(-2, 2); this.vy = p.random(-2, 2); this.life = 255;
        }
        update() { this.x += this.vx; this.y += this.vy; this.life -= 10; this.size *= 0.95;}
        display() { p.noStroke(); p.fill(p.color(this.color + p.hex(this.life, 2))); p.circle(this.x, this.y, this.size); }
    }
    function spawnExplosion(x, y, color, count) {
        for(let i=0; i<count; i++) particles.push(new Particle(x, y, color, p.random(5, 15)));
    }
};

new p5(battleSketch);