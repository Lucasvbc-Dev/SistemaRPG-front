# RPG Game - Frontend

Frontend completo para o sistema de jogo RPG em Spring Boot.

## 📋 Pré-requisitos

1. **Backend rodando**: Certifique-se de que os 3 microserviços do backend estão rodando no IntelliJ:
   - `auth-service` na porta **8080**
   - `character-service` na porta **8081**
   - `combat-service` na porta **8082**

2. **MySQL configurado**: O backend precisa estar conectado ao MySQL com as configurações corretas.

## 🚀 Como usar

### Opção 1: Abrir diretamente no navegador

1. Navegue até a pasta `rpg-frontend`
2. Abra o arquivo `index.html` diretamente no seu navegador (Chrome, Firefox, Edge, etc.)

### Opção 2: Usar um servidor local (Recomendado)

#### Com VS Code:
1. Abra a pasta `rpg-frontend` no VS Code
2. Instale a extensão "Live Server" (se ainda não tiver)
3. Clique com o botão direito no arquivo `index.html`
4. Selecione "Open with Live Server"
5. O navegador abrirá automaticamente em `http://localhost:5500` (ou outra porta)

#### Com Python:
```bash
cd rpg-frontend
python3 -m http.server 8000
```
Depois acesse: `http://localhost:8000`

#### Com Node.js:
```bash
cd rpg-frontend
npx serve
```

## 📖 Funcionalidades Implementadas

### 1. Autenticação (Auth Service - 8080)
- ✅ Registro de novos usuários
- ✅ Login com username e password
- ✅ Recebimento e armazenamento de token JWT
- ✅ Logout

### 2. Gerenciamento de Personagens (Character Service - 8081)
- ✅ Criar novos personagens
- ✅ Visualizar lista de personagens do usuário
- ✅ Ver detalhes completos de cada personagem
- ✅ Atributos: nome, classe, vida, ataque, defesa, nível
- ✅ Classes disponíveis: Warrior, Mage, Rogue, Paladin, Ranger

### 3. Sistema de Inventário (Character Service - 8081)
- ✅ Visualizar inventário de cada personagem
- ✅ Adicionar itens ao inventário
- ✅ Tipos de itens: Weapon, Armor, Potion, Accessory
- ✅ Atributos dos itens: quantidade, bônus de ataque, bônus de defesa

### 4. Sistema de Combate (Combat Service - 8082)
- ✅ Iniciar combate entre personagem e inimigo
- ✅ Gerador de inimigos aleatórios (Goblin, Orc, Troll, Dragon, Skeleton)
- ✅ Sistema de turnos (jogador ataca, inimigo contra-ataca)
- ✅ Barra de vida visual
- ✅ Log de combate em tempo real
- ✅ Detecção de vitória/derrota
- ✅ Finalizar combate

## 🎮 Como Jogar

1. **Registre-se**: Crie uma conta com username, email e senha
2. **Faça Login**: Entre com suas credenciais
3. **Crie um Personagem**: 
   - Clique em "Criar Personagem"
   - Escolha nome, classe e atributos
   - Personalize vida, ataque, defesa e nível
4. **Gerencie o Inventário**:
   - Clique em um personagem para ver detalhes
   - Adicione itens ao inventário
   - Veja os bônus de cada item
5. **Entre em Combate**:
   - Vá para a aba "Combate"
   - Selecione seu personagem
   - Gere um inimigo aleatório
   - Clique em "Iniciar Combate"
   - Use o botão "Atacar" para lutar
   - Acompanhe o log de combate

## 🔧 Estrutura de Arquivos

```
rpg-frontend/
├── index.html      # Estrutura HTML principal
├── styles.css      # Estilos e design responsivo
├── app.js          # Lógica JavaScript e integração com APIs
└── README.md       # Este arquivo
```

## 🌐 Endpoints Utilizados

### Auth Service (8080)
- `POST /api/auth/register` - Registrar usuário
- `POST /api/auth/login` - Fazer login

### Character Service (8081)
- `POST /api/characters` - Criar personagem
- `GET /api/characters/{id}` - Buscar personagem
- `GET /api/characters/user/{userId}` - Listar personagens do usuário
- `PUT /api/characters/{id}` - Atualizar personagem
- `GET /api/characters/{characterId}/inventory` - Listar inventário
- `POST /api/characters/{characterId}/inventory` - Adicionar item

### Combat Service (8082)
- `POST /api/combat/start` - Iniciar combate
- `POST /api/combat/{matchId}/turn` - Executar turno
- `GET /api/combat/{matchId}` - Status do combate

## 🎨 Design

- Interface moderna e responsiva
- Gradientes coloridos
- Animações suaves
- Feedback visual para todas as ações
- Sistema de mensagens (sucesso, erro, info)
- Layout adaptável para mobile

## ⚠️ Solução de Problemas

### Erro de CORS
Se você encontrar erros de CORS, certifique-se de que o backend está configurado para aceitar requisições do frontend. Você pode precisar adicionar configuração CORS nos controllers do Spring Boot:

```java
@CrossOrigin(origins = "*")
@RestController
public class YourController {
    // ...
}
```

### Backend não responde
1. Verifique se todos os 3 serviços estão rodando
2. Confirme as portas: 8080, 8081, 8082
3. Verifique o console do IntelliJ para erros
4. Teste os endpoints diretamente com Postman ou curl

### Personagens não aparecem
1. Verifique se você está logado
2. Confirme que o character-service está rodando na porta 8081
3. Verifique o console do navegador (F12) para erros

## 📝 Notas Técnicas

- **Sem dependências externas**: Apenas HTML, CSS e JavaScript puro
- **Compatível com todos os navegadores modernos**
- **Código comentado e organizado**
- **Pronto para expansão e customização**

## 🔐 Segurança

⚠️ **IMPORTANTE**: Este é um projeto de demonstração. Para produção:
- Implemente HTTPS
- Adicione validação mais robusta
- Proteja o token JWT adequadamente
- Implemente refresh tokens
- Adicione rate limiting
- Valide todos os inputs no backend

## 📞 Suporte

Se encontrar problemas:
1. Verifique o console do navegador (F12 > Console)
2. Verifique os logs do backend no IntelliJ
3. Confirme que todas as portas estão corretas
4. Teste os endpoints individualmente

---

**Desenvolvido para integração completa com o backend Spring Boot RPG Game System**
