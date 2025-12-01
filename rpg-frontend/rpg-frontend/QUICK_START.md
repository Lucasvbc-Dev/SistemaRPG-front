# 🚀 Guia Rápido de Início

## Passo 1: Certifique-se que o Backend está Rodando

Abra o IntelliJ e inicie os 3 microserviços:

1. **auth-service** → Porta 8080
2. **character-service** → Porta 8081  
3. **combat-service** → Porta 8082

Aguarde até que todos os serviços estejam completamente iniciados (verifique os logs).

## Passo 2: Abra o Frontend

### Método Mais Simples:
1. Extraia a pasta `rpg-frontend` para qualquer local
2. Abra o arquivo `index.html` diretamente no seu navegador

### Método Recomendado (VS Code):
1. Abra a pasta `rpg-frontend` no VS Code
2. Instale a extensão **Live Server**
3. Clique com botão direito em `index.html`
4. Selecione **"Open with Live Server"**

## Passo 3: Crie sua Conta

1. Clique na aba **"Registrar"**
2. Preencha:
   - Username: `seu_usuario`
   - Email: `seu@email.com`
   - Password: `sua_senha`
3. Clique em **"Criar Conta"**

## Passo 4: Faça Login

1. Volte para a aba **"Login"**
2. Entre com seu username e senha
3. Você será redirecionado para o jogo

## Passo 5: Crie seu Primeiro Personagem

1. Clique em **"+ Criar Personagem"**
2. Preencha:
   - Nome: ex: `Aragorn`
   - Classe: escolha entre Warrior, Mage, Rogue, Paladin, Ranger
   - Ajuste os atributos (Vida, Ataque, Defesa, Nível)
3. Clique em **"Criar Personagem"**

## Passo 6: Adicione Itens ao Inventário

1. Clique no card do seu personagem
2. Clique em **"+ Adicionar Item"**
3. Preencha:
   - Nome: ex: `Espada Lendária`
   - Tipo: Weapon, Armor, Potion ou Accessory
   - Quantidade, Bônus de Ataque, Bônus de Defesa
4. Clique em **"Adicionar Item"**

## Passo 7: Entre em Combate!

1. Clique na aba **"Combate"**
2. Selecione seu personagem no dropdown
3. Clique em **"Gerar Inimigo Aleatório"**
4. Clique em **"Iniciar Combate"**
5. Use o botão **"⚔️ Atacar"** para lutar
6. Acompanhe o log de combate
7. Vença o inimigo! 🎉

## ⚠️ Problemas Comuns

### "Erro de conexão"
- Verifique se os 3 serviços do backend estão rodando
- Confirme as portas: 8080, 8081, 8082

### "Personagens não aparecem"
- Certifique-se de que você está logado
- Verifique o console do navegador (F12)

### "CORS error"
- Adicione `@CrossOrigin(origins = "*")` nos controllers do Spring Boot

## 📞 Precisa de Ajuda?

1. Abra o console do navegador (F12 > Console)
2. Verifique os logs do IntelliJ
3. Leia o arquivo `README.md` completo
4. Consulte o arquivo `VALIDATION.md` para ver todas as funcionalidades

---

**Divirta-se jogando! 🎮✨**
