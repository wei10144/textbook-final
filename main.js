// =========================================
// 1. 認識字母動畫邏輯
// =========================================
const letterContainer = document.getElementById('letter-container');
const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
letters.forEach(char => {
    let card = document.createElement('div');
    card.className = 'letter-card'; card.dataset.char = char; card.innerText = char;
    letterContainer.appendChild(card);
});
setInterval(() => {
    document.querySelectorAll('.letter-card').forEach(card => {
        let current = card.innerText; let original = card.dataset.char;
        if (current === original) { card.innerText = original.toLowerCase(); card.style.color = "#E67E22"; }
        else { card.innerText = original; card.style.color = "#5D4037"; }
    });
}, 1500);

// =========================================
// 2. 英文單字庫與詳情視窗
// =========================================
const vocabData = [
    { word: "Apple", chinese: "蘋果", icon: "🍎", type: "noun", pos: "名詞", count: "可數" },
    { word: "Cat", chinese: "貓咪", icon: "🐱", type: "noun", pos: "名詞", count: "可數" },
    { word: "House", chinese: "房子", icon: "🏠", type: "noun", pos: "名詞", count: "可數" },
    { word: "Ice Cream", chinese: "冰淇淋", icon: "🍦", type: "noun", pos: "名詞", count: "不可數" },
    { word: "Run", chinese: "跑", icon: "🏃", type: "verb", pos: "動詞", count: "動作" },
    { word: "Eat", chinese: "吃", icon: "🍽️", type: "verb", pos: "動詞", count: "動作" },
    { word: "Sleep", chinese: "睡覺", icon: "💤", type: "verb", pos: "動詞", count: "狀態" },
    { word: "Sing", chinese: "唱歌", icon: "🎤", type: "verb", pos: "動詞", count: "動作" },
    { word: "Happy", chinese: "快樂的", icon: "😄", type: "adj", pos: "形容詞", count: "感受" },
    { word: "Sad", chinese: "難過的", icon: "😢", type: "adj", pos: "形容詞", count: "感受" },
    { word: "Big", chinese: "大的", icon: "🐘", type: "adj", pos: "形容詞", count: "尺寸" },
    { word: "Small", chinese: "小的", icon: "🐜", type: "adj", pos: "形容詞", count: "尺寸" },
    { word: "Fast", chinese: "快速地", icon: "🚀", type: "adv", pos: "副詞", count: "程度" },
    { word: "Slow", chinese: "緩慢地", icon: "🐌", type: "adv", pos: "副詞", count: "程度" },
    { word: "Loudly", chinese: "大聲地", icon: "📢", type: "adv", pos: "副詞", count: "方式" },
    { word: "Quietly", chinese: "安靜地", icon: "🤫", type: "adv", pos: "副詞", count: "方式" }
];

const categories = [
    { type: 'noun', title: '📦 名詞區 (Nouns)' }, { type: 'verb', title: '🏃 動詞區 (Verbs)' },
    { type: 'adj', title: '✨ 形容詞區 (Adjectives)' }, { type: 'adv', title: '🚀 副詞區 (Adverbs)' }
];
const vocabContainer = document.getElementById('vocab-container');
const modal = document.getElementById('vocab-modal');
const closeBtn = document.querySelector('.close-btn');

categories.forEach(cat => {
    let titleEl = document.createElement('h3'); titleEl.className = 'vocab-category-title'; titleEl.innerText = cat.title; vocabContainer.appendChild(titleEl);
    let groupEl = document.createElement('div'); groupEl.className = 'vocab-group';
    vocabData.filter(item => item.type === cat.type).forEach(item => {
        let card = document.createElement('div'); card.className = 'vocab-card';
        card.innerHTML = `<div class="pixel-icon">${item.icon}</div><h3>${item.word}</h3><p>${item.chinese}</p>`;
        card.addEventListener('click', () => showModal(item)); groupEl.appendChild(card);
    });
    vocabContainer.appendChild(groupEl);
});

function showModal(item) {
    document.getElementById('modal-word').innerText = item.word; document.getElementById('modal-icon').innerText = item.icon;
    document.getElementById('modal-chinese').innerText = item.chinese; document.getElementById('modal-pos').innerText = item.pos;
    document.getElementById('modal-count').innerText = item.count; modal.classList.add('show');
}
closeBtn.onclick = () => modal.classList.remove('show');
window.onclick = (e) => { if (e.target == modal) modal.classList.remove('show'); }

// =========================================
// ★★★ 成就系統邏輯 (新增) ★★★
// =========================================
function unlockAchievement(type) {
    // 從 localStorage 讀取目前進度
    let progress = JSON.parse(localStorage.getItem('magicProgress')) || { fire: false, thunder: false, fusion: false };
    
    // 如果尚未解鎖，則解鎖並儲存
    if (!progress[type]) {
        progress[type] = true;
        localStorage.setItem('magicProgress', JSON.stringify(progress));
        console.log(`Unlocked: ${type}`);
    }
}

function openCollectionModal() {
    let progress = JSON.parse(localStorage.getItem('magicProgress')) || { fire: false, thunder: false, fusion: false };
    const modal = document.getElementById('collection-modal');
    
    // 檢查並移除鎖定樣式
    if (progress.fire) document.querySelector('#col-fire .pixel-book').classList.remove('locked');
    if (progress.thunder) document.querySelector('#col-thunder .pixel-book').classList.remove('locked');
    if (progress.fusion) document.querySelector('#col-fusion .pixel-book').classList.remove('locked');
    
    modal.classList.add('show');
}

function closeCollectionModal() {
    document.getElementById('collection-modal').classList.remove('show');
}

function resetProgress() {
    if(confirm("確定要重置所有魔法成就嗎？")) {
        localStorage.removeItem('magicProgress');
        location.reload();
    }
}

// =========================================
// 3. 打字詠唱練習機制 (火魔法)
// =========================================
const challengeTextEl = document.getElementById('challenge-text');
const magicInput = document.getElementById('magic-input');
const feedbackEl = document.getElementById('magic-feedback');
const fireModal = document.getElementById('fire-magic-modal');
function generateChallenge() { const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"; let result = ""; for (let i = 0; i < 4; i++) result += chars.charAt(Math.floor(Math.random() * chars.length)); challengeTextEl.innerText = result; magicInput.value = ""; feedbackEl.innerText = ""; }

function checkMagic() { 
    if (magicInput.value.toUpperCase() === challengeTextEl.innerText) { 
        fireModal.classList.add('show'); 
        feedbackEl.innerText = ""; 
        unlockAchievement('fire'); // ★ 解鎖火魔法
    } else { 
        feedbackEl.innerText = "咒語唸錯了！"; 
        magicInput.style.animation = "shake 0.3s"; 
        setTimeout(() => magicInput.style.animation = "", 300); 
    } 
}
function closeFireModal() { fireModal.classList.remove('show'); generateChallenge(); }
magicInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') checkMagic(); });
generateChallenge();
const styleSheet = document.createElement("style"); styleSheet.innerText = `@keyframes shake { 0% { transform: translateX(0); } 25% { transform: translateX(-5px); } 50% { transform: translateX(5px); } 75% { transform: translateX(-5px); } 100% { transform: translateX(0); } }`; document.head.appendChild(styleSheet);

// =========================================
// 4. 雷之試煉
// =========================================
const thunderContainer = document.getElementById('thunder-questions-container');
const thunderSubmitBtn = document.getElementById('thunder-submit-btn');
const thunderModal = document.getElementById('thunder-magic-modal');
const retryModal = document.getElementById('retry-modal');
const retryText = document.getElementById('retry-score-text');
let currentThunderQuestions = []; 
function initThunderChallenge() {
    thunderContainer.innerHTML = ""; thunderContainer.classList.remove('hidden'); thunderSubmitBtn.classList.remove('hidden'); document.querySelector('.thunder-start-btn').classList.add('hidden'); 
    let shuffledData = [...vocabData].sort(() => 0.5 - Math.random()); let targets = shuffledData.slice(0, 4); currentThunderQuestions = [];
    targets.forEach((target, index) => {
        let distractors = vocabData.filter(w => w.word !== target.word).sort(() => 0.5 - Math.random()).slice(0, 3);
        let options = [...distractors, target].sort(() => 0.5 - Math.random());
        currentThunderQuestions.push({ id: index, correctAnswer: target.word, userAnswer: null });
        let qCard = document.createElement('div'); qCard.className = 'question-card';
        qCard.innerHTML = `<div class="question-title">Q${index+1}: ${target.chinese} (${target.pos})</div><div class="options-grid">${options.map(opt => `<button class="option-btn" onclick="selectThunderOption(${index}, '${opt.word}', this)">${opt.word}</button>`).join('')}</div>`;
        thunderContainer.appendChild(qCard);
    });
}
function selectThunderOption(qIndex, answer, btnElement) { currentThunderQuestions[qIndex].userAnswer = answer; let parentGrid = btnElement.parentElement; parentGrid.querySelectorAll('.option-btn').forEach(b => b.classList.remove('selected')); btnElement.classList.add('selected'); }

function checkThunderAnswers() {
    let unanswered = currentThunderQuestions.some(q => q.userAnswer === null); if(unanswered) { alert("請完成所有題目再提交！"); return; }
    let score = 0; currentThunderQuestions.forEach(q => { if(q.userAnswer === q.correctAnswer) score++; });
    if(score === 4) {
        thunderModal.classList.add('show'); 
        unlockAchievement('thunder'); // ★ 解鎖雷魔法
    } else { 
        retryText.innerText = `你答對了 ${score} 題`; retryModal.classList.add('show'); 
    }
}
function closeThunderModal() { thunderModal.classList.remove('show'); resetThunderUI(); }
function closeRetryModal() { retryModal.classList.remove('show'); resetThunderUI(); }
function resetThunderUI() { thunderContainer.innerHTML = ""; thunderContainer.classList.add('hidden'); thunderSubmitBtn.classList.add('hidden'); document.querySelector('.thunder-start-btn').classList.remove('hidden'); }

// =========================================
// 5. 終極融合魔法控制
// =========================================
const finalModal = document.getElementById('final-fusion-modal');

// 公開給 p5.js 呼叫的函式
window.showFinalFusionModal = function() {
    finalModal.classList.add('show');
    unlockAchievement('fusion'); // ★ 解鎖融合魔法
}

window.closeFinalFusionModal = function() {
    finalModal.classList.remove('show');
    if (window.resetP5Game) { window.resetP5Game(); }
}