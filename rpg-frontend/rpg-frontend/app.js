// API Configuration
const API_CONFIG = {
    AUTH_SERVICE: 'http://localhost:8080/api/auth',
    CHARACTER_SERVICE: 'http://localhost:8081/api/characters',
    COMBAT_SERVICE: 'http://localhost:8082/api/combat'
};

// Global State
let currentUser = null;
let currentToken = null;
let currentCharacter = null;
let currentCombatMatch = null;
let enemyEntity = null;
let playerPotions = 3;
let isPlayerTurn = true;
let isDefending = false;

// ==================== UTILITY FUNCTIONS ====================

function showMessage(message, type = 'info') {
    const container = document.getElementById('message-container');
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}`;
    messageDiv.textContent = message;
    container.appendChild(messageDiv);

    setTimeout(() => {
        messageDiv.remove();
    }, 4000);
}

function showAuthTab(tab, element) {
    document.getElementById('login-form').style.display = tab === 'login' ? 'block' : 'none';
    document.getElementById('register-form').style.display = tab === 'register' ? 'block' : 'none';
    
    const tabs = document.querySelectorAll('.tab-btn');
    tabs.forEach(t => t.classList.remove('active'));
    
    if (element) {
        element.classList.add('active');
    }
}

function showGameTab(tab, element) {
    document.getElementById('characters-tab').style.display = tab === 'characters' ? 'block' : 'none';
    document.getElementById('combat-tab').style.display = tab === 'combat' ? 'block' : 'none';
    
    const tabs = document.querySelectorAll('.game-tab-btn');
    tabs.forEach(t => t.classList.remove('active'));
    
    if (element) {
        element.classList.add('active');
    }

    if (tab === 'combat') {
        loadCharactersForCombat();
    }
}

// ==================== AUTH FUNCTIONS ====================

async function register() {
    const username = document.getElementById('register-username').value;
    const email = document.getElementById('register-email').value;
    const password = document.getElementById('register-password').value;

    if (!username || !email || !password) {
        showMessage('Preencha todos os campos!', 'error');
        return;
    }

    try {
        const response = await fetch(`${API_CONFIG.AUTH_SERVICE}/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, email, password })
        });

        if (response.ok) {
            const user = await response.json();
            showMessage('Usuário registrado com sucesso!', 'success');
            showAuthTab('login');
            document.getElementById('login-username').value = username;
        } else {
            const error = await response.text();
            showMessage(`Erro ao registrar: ${error}`, 'error');
        }
    } catch (error) {
        showMessage('Erro de conexão com o servidor de autenticação', 'error');
        console.error('Register error:', error);
    }
}

async function login() {
    const username = document.getElementById('login-username').value;
    const password = document.getElementById('login-password').value;

    if (!username || !password) {
        showMessage('Preencha todos os campos!', 'error');
        return;
    }

    try {
        const response = await fetch(`${API_CONFIG.AUTH_SERVICE}/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, password })
        });

        if (response.ok) {
            const token = await response.text();
            currentToken = token;
            
            // Decode JWT to get user info
            try {
                const payload = JSON.parse(atob(token.split('.')[1]));
                console.log('JWT Payload:', payload);
                
                currentUser = {
                    id: payload.userId,
                    username: payload.sub || username
                };
                
                console.log('Current User:', currentUser);
            } catch (e) {
                console.error('Error decoding JWT:', e);
                showMessage('Erro ao processar token de autenticação', 'error');
                return;
            }

            showMessage('Login realizado com sucesso!', 'success');
            showGameSection();
            loadCharacters();
        } else {
            showMessage('Credenciais inválidas!', 'error');
        }
    } catch (error) {
        showMessage('Erro de conexão com o servidor de autenticação', 'error');
        console.error('Login error:', error);
    }
}

function logout() {
    currentUser = null;
    currentToken = null;
    currentCharacter = null;
    document.getElementById('auth-section').style.display = 'block';
    document.getElementById('game-section').style.display = 'none';
    document.getElementById('user-info').style.display = 'none';
    showMessage('Logout realizado com sucesso!', 'info');
}

function showGameSection() {
    document.getElementById('auth-section').style.display = 'none';
    document.getElementById('game-section').style.display = 'block';
    document.getElementById('user-info').style.display = 'flex';
    document.getElementById('username-display').textContent = `👤 ${currentUser.username}`;
}

// ==================== CHARACTER FUNCTIONS ====================

async function loadCharacters() {
    try {
        const response = await fetch(`${API_CONFIG.CHARACTER_SERVICE}/user/${currentUser.id}`);
        
        if (response.ok) {
            const characters = await response.json();
            displayCharacters(characters);
        } else {
            showMessage('Erro ao carregar personagens', 'error');
        }
    } catch (error) {
        showMessage('Erro de conexão com o servidor de personagens', 'error');
        console.error('Load characters error:', error);
    }
}

function displayCharacters(characters) {
    const container = document.getElementById('characters-list');
    
    if (characters.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <h3>Nenhum personagem criado</h3>
                <p>Crie seu primeiro personagem para começar a jogar!</p>
            </div>
        `;
        return;
    }

    container.innerHTML = characters.map(char => `
        <div class="character-card" onclick="viewCharacterDetails(${char.id})">
            <h3>${char.name}</h3>
            <div class="class-badge">${char.characterClass}</div>
            <div class="character-stats">
                <div class="stat-item">
                    <strong>❤️ Vida</strong>
                    <span>${char.health}</span>
                </div>
                <div class="stat-item">
                    <strong>⚔️ Ataque</strong>
                    <span>${char.attack}</span>
                </div>
                <div class="stat-item">
                    <strong>🛡️ Defesa</strong>
                    <span>${char.defense}</span>
                </div>
                <div class="stat-item">
                    <strong>⭐ Nível</strong>
                    <span>${char.level}</span>
                </div>
            </div>
        </div>
    `).join('');
}

async function viewCharacterDetails(characterId) {
    try {
        const response = await fetch(`${API_CONFIG.CHARACTER_SERVICE}/${characterId}`);
        
        if (response.ok) {
            const character = await response.json();
            currentCharacter = character;
            displayCharacterDetails(character);
            loadInventory(characterId);
        } else {
            showMessage('Erro ao carregar detalhes do personagem', 'error');
        }
    } catch (error) {
        showMessage('Erro de conexão', 'error');
        console.error('View character error:', error);
    }
}

function displayCharacterDetails(character) {
    document.getElementById('characters-list').style.display = 'none';
    document.querySelector('.characters-section .section-header').style.display = 'none';
    document.getElementById('character-details').style.display = 'block';

    const infoContainer = document.getElementById('character-info');
    infoContainer.innerHTML = `
        <div class="character-info-card">
            <h2>${character.name}</h2>
            <div class="class-badge">${character.characterClass}</div>
            <div class="character-full-stats">
                <div class="stat-item">
                    <strong>❤️ Vida</strong>
                    <span>${character.health}</span>
                </div>
                <div class="stat-item">
                    <strong>⚔️ Ataque</strong>
                    <span>${character.attack}</span>
                </div>
                <div class="stat-item">
                    <strong>🛡️ Defesa</strong>
                    <span>${character.defense}</span>
                </div>
                <div class="stat-item">
                    <strong>⭐ Nível</strong>
                    <span>${character.level}</span>
                </div>
            </div>
        </div>
    `;
}

function closeCharacterDetails() {
    document.getElementById('characters-list').style.display = 'grid';
    document.querySelector('.characters-section .section-header').style.display = 'flex';
    document.getElementById('character-details').style.display = 'none';
    currentCharacter = null;
}

async function loadInventory(characterId) {
    try {
        const response = await fetch(`${API_CONFIG.CHARACTER_SERVICE}/${characterId}/inventory?userId=${currentUser.id}`);
        
        if (response.ok) {
            const items = await response.json();
            displayInventory(items);
        } else {
            showMessage('Erro ao carregar inventário', 'error');
        }
    } catch (error) {
        showMessage('Erro de conexão', 'error');
        console.error('Load inventory error:', error);
    }
}

function displayInventory(items) {
    const container = document.getElementById('inventory-list');
    
    if (items.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <p>Inventário vazio</p>
            </div>
        `;
        return;
    }

    container.innerHTML = items.map(item => `
        <div class="inventory-item">
            <h4>${item.name}</h4>
            <div class="item-type">${item.type}</div>
            <div class="item-stats">
                <div>📦 Quantidade: ${item.quantity}</div>
                ${item.attackBonus > 0 ? `<div>⚔️ Ataque: +${item.attackBonus}</div>` : ''}
                ${item.defenseBonus > 0 ? `<div>🛡️ Defesa: +${item.defenseBonus}</div>` : ''}
            </div>
        </div>
    `).join('');
}

// ==================== MODAL FUNCTIONS ====================

function showCreateCharacterModal() {
    document.getElementById('create-character-modal').style.display = 'block';
}

function closeCreateCharacterModal() {
    document.getElementById('create-character-modal').style.display = 'none';
    document.getElementById('create-character-form').reset();
}

function showAddItemModal() {
    if (!currentCharacter) {
        showMessage('Selecione um personagem primeiro!', 'error');
        return;
    }
    document.getElementById('add-item-modal').style.display = 'block';
}

function closeAddItemModal() {
    document.getElementById('add-item-modal').style.display = 'none';
    document.getElementById('add-item-form').reset();
}

// Close modals when clicking outside
window.onclick = function(event) {
    const createModal = document.getElementById('create-character-modal');
    const itemModal = document.getElementById('add-item-modal');
    
    if (event.target === createModal) {
        closeCreateCharacterModal();
    }
    if (event.target === itemModal) {
        closeAddItemModal();
    }
}

// ==================== CREATE CHARACTER ====================

document.getElementById('create-character-form').addEventListener('submit', async (e) => {
    e.preventDefault();

    const character = {
        userId: currentUser.id,
        name: document.getElementById('char-name').value,
        characterClass: document.getElementById('char-class').value,
        health: parseInt(document.getElementById('char-health').value),
        attack: parseInt(document.getElementById('char-attack').value),
        defense: parseInt(document.getElementById('char-defense').value),
        level: parseInt(document.getElementById('char-level').value)
    };

    try {
        const response = await fetch(`${API_CONFIG.CHARACTER_SERVICE}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(character)
        });

        if (response.ok) {
            const newCharacter = await response.json();
            showMessage('Personagem criado com sucesso!', 'success');
            closeCreateCharacterModal();
            loadCharacters();
        } else {
            showMessage('Erro ao criar personagem', 'error');
        }
    } catch (error) {
        showMessage('Erro de conexão', 'error');
        console.error('Create character error:', error);
    }
});

// ==================== ADD ITEM ====================

document.getElementById('add-item-form').addEventListener('submit', async (e) => {
    e.preventDefault();

    const item = {
        name: document.getElementById('item-name').value,
        type: document.getElementById('item-type').value,
        quantity: parseInt(document.getElementById('item-quantity').value),
        attackBonus: parseInt(document.getElementById('item-attack-bonus').value),
        defenseBonus: parseInt(document.getElementById('item-defense-bonus').value)
    };

    try {
        const response = await fetch(`${API_CONFIG.CHARACTER_SERVICE}/${currentCharacter.id}/inventory`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(item)
        });

        if (response.ok) {
            showMessage('Item adicionado com sucesso!', 'success');
            closeAddItemModal();
            loadInventory(currentCharacter.id);
        } else {
            showMessage('Erro ao adicionar item', 'error');
        }
    } catch (error) {
        showMessage('Erro de conexão', 'error');
        console.error('Add item error:', error);
    }
});

// ==================== COMBAT FUNCTIONS ====================

async function loadCharactersForCombat() {
    try {
        const response = await fetch(`${API_CONFIG.CHARACTER_SERVICE}/user/${currentUser.id}`);
        
        if (response.ok) {
            const characters = await response.json();
            const select = document.getElementById('player-select');
            select.innerHTML = '<option value="">Selecione um personagem</option>' +
                characters.map(char => 
                    `<option value="${char.id}">${char.name} (${char.characterClass}) - Nv.${char.level}</option>`
                ).join('');
        }
    } catch (error) {
        console.error('Load characters for combat error:', error);
    }
}

document.getElementById('player-select').addEventListener('change', async (e) => {
    const characterId = e.target.value;
    
    if (!characterId) {
        document.getElementById('player-preview').innerHTML = '';
        document.getElementById('start-combat-btn').disabled = true;
        return;
    }

    try {
        const response = await fetch(`${API_CONFIG.CHARACTER_SERVICE}/${characterId}`);
        
        if (response.ok) {
            const character = await response.json();
            displayFighterPreview('player-preview', character);
            
            if (enemyEntity) {
                document.getElementById('start-combat-btn').disabled = false;
            }
        }
    } catch (error) {
        console.error('Load character error:', error);
    }
});

function displayFighterPreview(containerId, entity) {
    const container = document.getElementById(containerId);
    container.innerHTML = `
        <h4>${entity.name}</h4>
        <div class="preview-stats">
            <div class="preview-stat">❤️ ${entity.health} HP</div>
            <div class="preview-stat">⚔️ ${entity.attack} ATK</div>
            <div class="preview-stat">🛡️ ${entity.defense} DEF</div>
            ${entity.level ? `<div class="preview-stat">⭐ Nv.${entity.level}</div>` : ''}
        </div>
    `;
}

function generateEnemy() {
    const enemyTypes = [
        { name: 'Goblin', healthRange: [50, 80], attackRange: [15, 25], defenseRange: [5, 10] },
        { name: 'Orc', healthRange: [80, 120], attackRange: [20, 30], defenseRange: [10, 15] },
        { name: 'Troll', healthRange: [100, 150], attackRange: [25, 35], defenseRange: [15, 20] },
        { name: 'Dragon', healthRange: [150, 200], attackRange: [30, 50], defenseRange: [20, 30] },
        { name: 'Skeleton', healthRange: [40, 70], attackRange: [10, 20], defenseRange: [5, 8] }
    ];

    const type = enemyTypes[Math.floor(Math.random() * enemyTypes.length)];
    
    enemyEntity = {
        id: Date.now(),
        name: type.name,
        health: Math.floor(Math.random() * (type.healthRange[1] - type.healthRange[0] + 1)) + type.healthRange[0],
        attack: Math.floor(Math.random() * (type.attackRange[1] - type.attackRange[0] + 1)) + type.attackRange[0],
        defense: Math.floor(Math.random() * (type.defenseRange[1] - type.defenseRange[0] + 1)) + type.defenseRange[0]
    };

    displayFighterPreview('enemy-preview', enemyEntity);
    
    if (document.getElementById('player-select').value) {
        document.getElementById('start-combat-btn').disabled = false;
    }
    
    showMessage(`${enemyEntity.name} apareceu!`, 'info');
}

async function startCombat() {
    const characterId = document.getElementById('player-select').value;
    
    if (!characterId || !enemyEntity) {
        showMessage('Selecione um personagem e gere um inimigo!', 'error');
        return;
    }

    try {
        const charResponse = await fetch(`${API_CONFIG.CHARACTER_SERVICE}/${characterId}`);
        const playerChar = await charResponse.json();

        const playerEntity = {
            id: playerChar.id,
            name: playerChar.name,
            health: playerChar.health,
            attack: playerChar.attack,
            defense: playerChar.defense
        };

        const combatResponse = await fetch(`${API_CONFIG.COMBAT_SERVICE}/start`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify([playerEntity, enemyEntity])
        });

        if (combatResponse.ok) {
            currentCombatMatch = await combatResponse.json();
            playerPotions = 3;
            isPlayerTurn = true;
            isDefending = false;
            showMessage('Combate iniciado!', 'success');
            displayCombatArena();
        } else {
            showMessage('Erro ao iniciar combate', 'error');
        }
    } catch (error) {
        showMessage('Erro de conexão com o servidor de combate', 'error');
        console.error('Start combat error:', error);
    }
}

function displayCombatArena() {
    document.getElementById('combat-setup').style.display = 'none';
    document.getElementById('combat-arena').style.display = 'block';

    const player = currentCombatMatch.participants[0];
    const enemy = currentCombatMatch.participants[1];

    displayCombatFighter('combat-player', player);
    displayCombatFighter('combat-enemy', enemy);

    updateCombatLog();
    enableCombatActions();
}

function displayCombatFighter(containerId, entity) {
    const container = document.getElementById(containerId);
    const healthPercent = Math.max(0, (entity.health / entity.maxHealth) * 100);
    
    container.innerHTML = `
        <h3>${entity.name}</h3>
        <div class="health-bar-container">
            <div class="health-bar" style="width: ${healthPercent}%; background-color: ${healthPercent > 50 ? '#4CAF50' : healthPercent > 20 ? '#FFC107' : '#F44336'}">
                ${entity.health} / ${entity.maxHealth} HP
            </div>
        </div>
        <div class="combat-fighter-stats">
            <div class="stat-item">
                <strong>⚔️ Ataque</strong>
                <span>${entity.attack}</span>
            </div>
            <div class="stat-item">
                <strong>🛡️ Defesa</strong>
                <span>${entity.defense}</span>
            </div>
        </div>
    `;
}

function updateCombatLog() {
    const logContainer = document.getElementById('combat-log');
    logContainer.innerHTML = currentCombatMatch.combatLog.map(entry => {
        let className = 'log-entry';
        if (entry.includes('dano') || entry.includes('damage')) {
            className += ' damage';
        }
        if (entry.includes('derrotado') || entry.includes('Fim') || entry.includes('venceu')) {
            className += ' victory';
        }
        if (entry.includes('defendeu') || entry.includes('bloqueou') || entry.includes('defensiva')) {
            className += ' defend';
        }
        return `<div class="${className}">${entry}</div>`;
    }).join('');
    
    logContainer.scrollTop = logContainer.scrollHeight;
}

function enableCombatActions() {
    document.getElementById('attack-btn').disabled = false;
    document.getElementById('defend-btn').disabled = false;
    document.getElementById('potion-btn').disabled = playerPotions <= 0;
    updateTurnIndicator('Seu Turno!');
}

function disableCombatActions() {
    document.getElementById('attack-btn').disabled = true;
    document.getElementById('defend-btn').disabled = true;
    document.getElementById('potion-btn').disabled = true;
    updateTurnIndicator('Turno do Inimigo...');
}

function updateTurnIndicator(text) {
    const indicator = document.getElementById('turn-text');
    if (indicator) {
        indicator.textContent = text;
    }
}

async function executeAttack() {
    if (!currentCombatMatch || !isPlayerTurn) return;

    console.log('>>> EXECUTANDO ATAQUE DO JOGADOR'); // ← ADICIONE

    disableCombatActions();
    isPlayerTurn = false;
    isDefending = false;

    const player = currentCombatMatch.participants[0];
    const enemy = currentCombatMatch.participants[1];

    try {
        const response = await fetch(
            `${API_CONFIG.COMBAT_SERVICE}/${currentCombatMatch.id}/turn?action=attack&attackerId=${player.id}&targetId=${enemy.id}`,
            { method: 'POST' }
        );

        console.log('Response do ataque:', response.status); // ← ADICIONE

        if (response.ok) {
            currentCombatMatch = await response.json();
            
            console.log('Match atualizado:', currentCombatMatch); // ← ADICIONE
            
            displayCombatFighter('combat-player', currentCombatMatch.participants[0]);
            displayCombatFighter('combat-enemy', currentCombatMatch.participants[1]);
            updateCombatLog();

            // Verifica se o inimigo morreu
            if (currentCombatMatch.participants[1].health <= 0 || !currentCombatMatch.participants[1].isAlive) {
                console.log('INIMIGO DERROTADO!'); // ← ADICIONE
                showMessage('🎉 Você venceu o combate!', 'success');
                showResetButton();
                return;
            }

            console.log('Inimigo ainda vivo, chamando enemyTurn() em 1.5s...'); // ← ADICIONE
            
            // Turno do inimigo após 1.5s
            setTimeout(() => {
                console.log('CHAMANDO enemyTurn()'); // ← ADICIONE
                enemyTurn();
            }, 1500);
        }
    } catch (error) {
        console.error('Erro no executeAttack:', error); // ← ADICIONE
        showMessage('Erro ao executar ataque', 'error');
        isPlayerTurn = true;
        enableCombatActions();
    }
}

async function executeDefend() {
    if (!currentCombatMatch || !isPlayerTurn) return;

    disableCombatActions();
    isDefending = true;

    currentCombatMatch.combatLog.push(`${currentCombatMatch.participants[0].name} assumiu postura defensiva! Dano reduzido em 50% no próximo turno.`);
    updateCombatLog();

    setTimeout(() => enemyTurn(), 1500);
}

async function usePotion() {
    if (!currentCombatMatch || !isPlayerTurn || playerPotions <= 0) return;

    disableCombatActions();
    playerPotions--;

    const player = currentCombatMatch.participants[0];
    const healAmount = 30;
    const newHealth = Math.min(player.health + healAmount, player.maxHealth);
    const actualHeal = newHealth - player.health;

    player.health = newHealth;

    currentCombatMatch.combatLog.push(`${player.name} usou uma poção e recuperou ${actualHeal} HP! Poções restantes: ${playerPotions}`);
    
    displayCombatFighter('combat-player', player);
    updateCombatLog();

    setTimeout(() => enemyTurn(), 1500);
}

async function enemyTurn() {
    if (!currentCombatMatch) return;

    updateTurnIndicator('Turno do Inimigo...');
  console.log('!!! enemyTurn INICIADO !!!'); // ← ADICIONE LOGO NO INÍCIO
    
    if (!currentCombatMatch) {
        console.log('ERRO: currentCombatMatch é null!'); // ← ADICIONE
        return;
    }

    console.log('currentCombatMatch existe:', currentCombatMatch); // ← ADICIONE

    updateTurnIndicator('Turno do Inimigo...');

    const player = currentCombatMatch.participants[0];
    const enemy = currentCombatMatch.participants[1];

    console.log('Player:', player); // ← ADICIONE
    console.log('Enemy:', enemy); 

    try {
        const response = await fetch(
            `${API_CONFIG.COMBAT_SERVICE}/${currentCombatMatch.id}/turn?action=attack&attackerId=${enemy.id}&targetId=${player.id}`,
            { method: 'POST' }
        );

        if (response.ok) {
            currentCombatMatch = await response.json();
            
            if (isDefending) {
                const lastLog = currentCombatMatch.combatLog[currentCombatMatch.combatLog.length - 1];
                currentCombatMatch.combatLog[currentCombatMatch.combatLog.length - 1] = lastLog + ' (Dano reduzido pela defesa!)';
                isDefending = false;
            }
            
            displayCombatFighter('combat-player', currentCombatMatch.participants[0]);
            displayCombatFighter('combat-enemy', currentCombatMatch.participants[1]);
            updateCombatLog();

            // Verifica se o jogador morreu
            if (currentCombatMatch.participants[0].health <= 0 || !currentCombatMatch.participants[0].isAlive) {
                showMessage('💀 Você foi derrotado!', 'error');
                showResetButton();
                return;
            }

            // Volta para o turno do jogador após 1s
            setTimeout(() => {
                isPlayerTurn = true;
                enableCombatActions();
            }, 1000);
        }
    } catch (error) {
        showMessage('Erro no turno do inimigo', 'error');
        console.error('Enemy turn error:', error);
        isPlayerTurn = true;
        enableCombatActions();
    }
}

function showResetButton() {
    document.getElementById('attack-btn').disabled = true;
    document.getElementById('defend-btn').disabled = true;
    document.getElementById('potion-btn').disabled = true;
    document.getElementById('reset-btn').style.display = 'inline-block';
}

function resetCombat() {
    endCombat();
    document.getElementById('reset-btn').style.display = 'none';
}

function endCombat() {
    currentCombatMatch = null;
    enemyEntity = null;
    playerPotions = 3;
    isPlayerTurn = true;
    isDefending = false;
    
    document.getElementById('combat-setup').style.display = 'block';
    document.getElementById('combat-arena').style.display = 'none';
    document.getElementById('player-select').value = '';
    document.getElementById('player-preview').innerHTML = '';
    document.getElementById('enemy-preview').innerHTML = '';
    document.getElementById('start-combat-btn').disabled = true;
    document.getElementById('attack-btn').disabled = false;
    document.getElementById('reset-btn').style.display = 'none';
    
    showMessage('Combate finalizado', 'info');
}

// ==================== INITIALIZATION ====================

window.addEventListener('load', () => {
    console.log('RPG Game System loaded');
    console.log('API Configuration:', API_CONFIG);
});