// =========================================
// 小測驗 (Quiz) 邏輯 - p5.js Instance Mode
// =========================================

const quizSketch = (p) => {
    let table;
    let allQuestions = [];
    let stages = [];
    let currentStageIndex = 0;
    let totalScore = 0;
    let gameState = 'start'; 
    let dropZones = [];
    let dragItems = [];
    let feedbackAnims = [];
    let submitBtn; 

    const COLORS = { 
        bg: '#FFF2CC', zone: '#8B4513', item: '#E67E22', itemHover: '#F39C12', 
        placed: '#2980B9', correct: '#27AE60', wrong: '#C0392B', text: '#5D4037', 
        btn: '#D35400', btnHover: '#E67E22' 
    };
    let finalModalTriggered = false;

    p.preload = () => { 
        try { table = p.loadTable('data.csv', 'csv', 'header'); } catch (e) { console.log("CSV 載入失敗"); } 
    }

    p.setup = () => { 
        let canvas = p.createCanvas(800, 600); 
        canvas.parent('canvas-container'); 
        p.textFont("'Cubic 11', 'Microsoft JhengHei', monospace"); 
        initGame(); 

        // 綁定外部重置函式到這個實例
        window.resetP5Game = () => { initGame(); };
    }

    function initGame() {
        allQuestions = []; stages = []; currentStageIndex = 0; totalScore = 0; finalModalTriggered = false;
        if (table && table.getRowCount() >= 16) { 
            for (let r = 0; r < table.getRowCount(); r++) { 
                allQuestions.push({ eng: table.getString(r, 'english'), chi: table.getString(r, 'chinese') }); 
            } 
        } else { 
            allQuestions = [ 
                {eng:"Apple",chi:"蘋果"}, {eng:"Cat",chi:"貓咪"}, {eng:"Run",chi:"跑"}, {eng:"Happy",chi:"快樂"}, 
                {eng:"House",chi:"房子"}, {eng:"Dog",chi:"狗狗"}, {eng:"Eat",chi:"吃"}, {eng:"Big",chi:"大的"}, 
                {eng:"Fish",chi:"魚"}, {eng:"Sing",chi:"唱歌"}, {eng:"Jump",chi:"跳"}, {eng:"Fast",chi:"快"}, 
                {eng:"Sad",chi:"難過"}, {eng:"Blue",chi:"藍色"}, {eng:"Read",chi:"讀"}, {eng:"Cold",chi:"冷的"} 
            ]; 
        }
        allQuestions.sort(() => Math.random() - 0.5); 
        for (let i = 0; i < 16; i += 4) { stages.push(allQuestions.slice(i, i + 4)); } 
        gameState = 'start';
    }

    function setupStage(idx) {
        if (idx >= stages.length) { gameState = 'final_result'; return; }
        dropZones = []; dragItems = []; let data = stages[idx];
        for (let i = 0; i < 4; i++) { dropZones.push(new DropZone(100, 130 + i * 90, data[i])); }
        let shuffled = [...data].sort(() => Math.random() - 0.5); 
        for (let i = 0; i < 4; i++) { dragItems.push(new DragItem(500, 130 + i * 90, shuffled[i])); }
        submitBtn = new Button(300, 520, 200, 50, "檢查答案"); 
        gameState = 'playing';
    }

    p.draw = () => {
        p.background(COLORS.bg); 
        p.fill(COLORS.zone); p.rect(0, 0, p.width, 60); 
        p.fill(255); p.textSize(20); p.textAlign(p.LEFT, p.CENTER); 
        p.text(`關卡: ${currentStageIndex + 1} / 4`, 30, 30); 
        p.textAlign(p.RIGHT, p.CENTER); 
        p.text(`分數: ${totalScore}`, p.width - 30, 30);

        if (gameState === 'start') drawStart();
        else if (gameState === 'playing' || gameState === 'grading') drawPlay();
        else if (gameState === 'stage_complete') drawStageEnd();
        else if (gameState === 'final_result') drawFinal();

        for (let i = feedbackAnims.length - 1; i >= 0; i--) { 
            feedbackAnims[i].update(); feedbackAnims[i].display(); 
            if (feedbackAnims[i].life < 0) feedbackAnims.splice(i, 1); 
        }
    }

    function drawStart() {
        p.textAlign(p.CENTER, p.CENTER); 
        p.fill(COLORS.text); p.textSize(40); p.text("像素單字挑戰", p.width/2, p.height/2 - 40); 
        p.textSize(18); p.text("將單字拖入空格，完成後按按鈕！", p.width/2, p.height/2 + 20); 
        p.fill(COLORS.btn); p.text("點擊畫面開始", p.width/2, p.height/2 + 70); 
    }
    function drawPlay() {
        for (let z of dropZones) z.display(); 
        if (gameState === 'playing') { 
            let allPlaced = dragItems.every(item => item.currentZone !== null); 
            submitBtn.active = allPlaced; submitBtn.display(); 
        } 
        let draggingItem = null; 
        for (let item of dragItems) { if (item.isDragging) draggingItem = item; else item.display(); } 
        if (draggingItem) draggingItem.display(); 
    }
    function drawStageEnd() {
        p.fill(0, 150); p.rect(0, 0, p.width, p.height); 
        p.fill(255); p.textAlign(p.CENTER, p.CENTER); 
        p.textSize(30); p.text("關卡完成！", p.width/2, p.height/2 - 20); 
        p.textSize(16); p.text("點擊進入下一關", p.width/2, p.height/2 + 30); 
    }
    function drawFinal() {
        p.textAlign(p.CENTER, p.CENTER);
        if (totalScore >= 12) {
            if (!finalModalTriggered) { window.showFinalFusionModal(); finalModalTriggered = true; }
            p.fill(COLORS.text); p.textSize(30); p.text("試煉完成！", p.width/2, p.height/2);
        } else {
            p.fill(COLORS.wrong); p.textSize(50); p.text("再接再厲！", p.width/2, 120); 
            drawSadFace(p.width/2, p.height/2 - 30);
            p.fill(COLORS.text); p.textSize(24); p.text(`最終成績: ${totalScore} / 16`, p.width/2, p.height - 140); 
            // 返回按鈕
            let btnX = p.width/2 - 100; let btnY = p.height - 100; let btnW = 200; let btnH = 50;
            let isHover = p.mouseX > btnX && p.mouseX < btnX + btnW && p.mouseY > btnY && p.mouseY < btnY + btnH;
            p.stroke(255); p.strokeWeight(4); p.fill(isHover ? COLORS.btnHover : COLORS.btn);
            p.rect(btnX, btnY, btnW, btnH);
            p.noStroke(); p.fill(255); p.textSize(20); p.text("返回 (Return)", p.width/2, btnY + 25);
        }
    }

    p.mousePressed = () => {
        if (gameState === 'start') { setupStage(0); return; }
        if (gameState === 'stage_complete') { currentStageIndex++; setupStage(currentStageIndex); return; }
        if (gameState === 'final_result' && totalScore < 12) { 
            if (p.mouseX > p.width/2 - 100 && p.mouseX < p.width/2 + 100 && p.mouseY > p.height - 100 && p.mouseY < p.height - 50) {
                initGame(); 
            }
            return; 
        }
        if (gameState === 'playing') { 
            if (submitBtn.isHover() && submitBtn.active) { submitAnswers(); return; } 
            for (let i = dragItems.length - 1; i >= 0; i--) { 
                let item = dragItems[i]; 
                if (item.isOver()) { 
                    item.isDragging = true; 
                    if (item.currentZone) { item.currentZone.occupied = false; item.currentZone = null; } 
                    break; 
                } 
            } 
        }
    }
    p.mouseReleased = () => { if (gameState === 'playing') { for (let item of dragItems) { if (item.isDragging) { item.isDragging = false; checkDrop(item); } } } }

    function checkDrop(item) { 
        let targetZone = null; 
        for (let z of dropZones) { if (!z.occupied && p.dist(item.x + 90, item.y + 25, z.x + 100, z.y + 30) < 60) { targetZone = z; break; } } 
        if (targetZone) { item.x = targetZone.x + 5; item.y = targetZone.y + 5; item.currentZone = targetZone; targetZone.occupied = true; } 
        else { item.reset(); item.currentZone = null; } 
    }
    function submitAnswers() { 
        gameState = 'grading'; 
        dragItems.forEach((item, index) => { 
            setTimeout(() => { 
                if (item.currentZone && item.currentZone.data.eng === item.data.eng) { 
                    item.status = 'correct'; totalScore++; feedbackAnims.push(new ScoreEffect("+1", item.x + 90, item.y, COLORS.correct)); 
                } else { 
                    item.status = 'wrong'; feedbackAnims.push(new ScoreEffect("X", item.x + 90, item.y, COLORS.wrong)); 
                } 
            }, index * 300); 
        }); 
        setTimeout(() => { gameState = 'stage_complete'; }, dragItems.length * 300 + 1000); 
    }
    function drawSadFace(x, y) {
        p.push(); p.translate(x, y); p.scale(3); p.noStroke();
        p.fill('#FFCC00'); p.rect(-15, -15, 30, 30);
        p.fill(0); p.rect(-10, -5, 6, 6); p.rect(4, -5, 6, 6);
        p.rect(-10, 8, 20, 2); p.rect(-10, 8, 2, 5); p.rect(8, 8, 2, 5);
        p.fill('#00BFFF'); let tearY = (p.frameCount % 60) * 0.5;
        if (tearY < 20) { p.rect(-8, 2 + tearY, 2, 4); p.rect(6, 2 + tearY + 2, 2, 4); }
        p.pop();
    }
    class Button { 
        constructor(x, y, w, h, label) { this.x = x; this.y = y; this.w = w; this.h = h; this.label = label; this.active = false; } 
        display() { 
            if (this.active) { p.stroke(255); p.strokeWeight(4); p.fill(this.isHover() ? COLORS.btnHover : COLORS.btn); } 
            else { p.stroke(150); p.strokeWeight(4); p.fill(200); } 
            p.rect(this.x, this.y, this.w, this.h); p.noStroke(); p.fill(this.active ? 255 : 100); 
            p.textSize(20); p.textAlign(p.CENTER, p.CENTER); p.text(this.label, this.x + this.w/2, this.y + this.h/2); 
        } 
        isHover() { return p.mouseX > this.x && p.mouseX < this.x + this.w && p.mouseY > this.y && p.mouseY < this.y + this.h; } 
    }
    class DropZone { 
        constructor(x, y, data) { this.x = x; this.y = y; this.data = data; this.occupied = false; } 
        display() { p.stroke(COLORS.zone); p.strokeWeight(4); p.fill('#FFEBCD'); p.rect(this.x, this.y, 200, 50); p.noStroke(); p.fill(COLORS.text); p.textAlign(p.CENTER, p.CENTER); p.textSize(18); p.text(this.data.chi, this.x + 100, this.y + 25); } 
    }
    class DragItem { 
        constructor(x, y, data) { this.ox = x; this.oy = y; this.x = x; this.y = y; this.data = data; this.isDragging = false; this.currentZone = null; this.status = 'normal'; } 
        display() { 
            if (this.isDragging) { this.x = p.mouseX - 90; this.y = p.mouseY - 25; } 
            let bg = COLORS.item; let border = COLORS.zone; 
            if (this.status === 'correct') { bg = '#D5F5E3'; border = COLORS.correct; } 
            else if (this.status === 'wrong') { bg = '#FADBD8'; border = COLORS.wrong; } 
            else if (this.currentZone !== null && !this.isDragging) { bg = COLORS.placed; border = '#2E86C1'; } 
            else if (this.isDragging) { bg = COLORS.itemHover; } 
            p.stroke(border); p.strokeWeight(4); p.fill(bg); p.rect(this.x, this.y, 180, 50); 
            p.noStroke(); p.fill(this.currentZone ? 255 : (this.status === 'normal' ? 255 : 0)); 
            p.textSize(16); p.textAlign(p.CENTER, p.CENTER); p.text(this.data.eng, this.x + 90, this.y + 25); 
        } 
        isOver() { return p.mouseX > this.x && p.mouseX < this.x + 180 && p.mouseY > this.y && p.mouseY < this.y + 50; } 
        reset() { this.x = this.ox; this.y = this.oy; } 
    }
    class ScoreEffect { 
        constructor(txt, x, y, col) { this.txt = txt; this.x = x; this.y = y; this.col = col; this.life = 60; } 
        update() { this.y -= 1; this.life -= 1; } 
        display() { p.fill(p.red(this.col), p.green(this.col), p.blue(this.col), this.life * 4); p.textSize(30); p.text(this.txt, this.x, this.y); } 
    }
};
new p5(quizSketch);