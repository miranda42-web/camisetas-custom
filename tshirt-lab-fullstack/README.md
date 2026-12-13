# T-Shirt Lab — Aplicação Full-Stack (Frontend + Backend)

## 👤 Integrantes
- **João Pedro Miranda Araújo**

## 📌 Disciplina e Avaliação
- **Instituição:** UNEMAT — Campus Sinop (Tecnologia em Análise e Desenvolvimento de Sistemas)
- **Disciplina:** Desenvolvimento Web (FACET-SNP-307 — 2026/2)
- **Professor:** Prof. Dr. Ivan Luiz Pedroso Pires

## 🎯 Tema e Descrição do Sistema
O **T-Shirt Lab** é uma aplicação web Full-Stack integrada voltada ao gerenciamento e catálogo de estampas personalizadas para camisetas. A plataforma permite que qualquer visitante pesquise, ordene e visualize detalhes das estampas disponíveis, enquanto usuários autenticados podem criar novas estampas, editar registros existentes e remover itens do catálogo com persistência em banco de dados relacional.

## 🛠️ Tecnologias Utilizadas
- **Frontend:** HTML5 Semântico, CSS3, Bootstrap 5.3, JavaScript ES6+ (`fetch` com `async/await` e manipulação dinâmica de DOM).
- **Backend:** Node.js, Express (ES Modules), `cors`, `dotenv`.
- **Banco de Dados:** MySQL (`mysql2/promise` com pool de conexões).
- **Autenticação e Segurança:** **Opção A — JWT (`jsonwebtoken`)** com hash de senhas via **`bcrypt`** e consultas SQL parametrizadas.

---

## ⚙️ Como Criar o Banco e Executar o Projeto

### 1. Configurar o Banco de Dados (MySQL)
1. Abra o seu cliente MySQL (MySQL Workbench, terminal ou phpMyAdmin).
2. Execute o script localizado em `backend/banco.sql`. Ele criará o banco `tshirt_lab_db`, as tabelas `usuarios` e `estampas` (com chave estrangeira `usuario_id`) e os registros iniciais.

### 2. Configurar e Iniciar o Backend
1. Acesse a pasta do servidor:
   ```bash
   cd backend
   ```
2. Instale as dependências:
   ```bash
   npm install
   ```
3. Crie o arquivo `.env` a partir do modelo `.env.example`:
   ```bash
   cp .env.example .env
   ```
   Preencha o `.env` com a sua senha do MySQL (`DB_PASSWORD`) e uma chave secreta para o token (`JWT_SECRET`).
4. Inicie o servidor em modo de desenvolvimento:
   ```bash
   npm run dev
   ```
   O backend ficará ativo em `http://localhost:3000`.

### 3. Executar o Frontend
1. Abra a pasta `frontend/` no VS Code.
2. Clique com o botão direito em `frontend/index.html` e selecione **"Open with Live Server"** (ou abra via servidor HTTP local).
3. Para testar o login rapidamente, clique em **"Entrar / Cadastrar"**, crie uma conta na aba **"Criar Conta"** (que grava a senha com hash `bcrypt` no banco) e faça login.

---

## 🔌 Lista de Endpoints da API

| Método | Rota | Autenticação | Descrição | Status HTTP |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/auth/registrar` | Pública | Cadastra novo usuário com senha criptografada (`bcrypt`) | `201`, `400`, `500` |
| `POST` | `/auth/login` | Pública | Autentica usuário e retorna `{ token, usuario }` | `200`, `400`, `401`, `500` |
| `GET` | `/estampas?busca=&ordem=` | Pública | Lista estampas com filtro `LIKE` e ordenação `ASC`/`DESC` no SQL | `200`, `500` |
| `GET` | `/estampas/:id` | Pública | Retorna os detalhes de uma estampa específica | `200`, `404`, `500` |
| `POST` | `/estampas` | **Bearer JWT** | Cria nova estampa vinculando `usuario_id` do token | `201`, `400`, `401`, `500` |
| `PUT` | `/estampas/:id` | **Bearer JWT** | Atualiza dados de uma estampa existente | `200`, `400`, `401`, `404`, `500` |
| `DELETE` | `/estampas/:id` | **Bearer JWT** | Exclui uma estampa pelo ID | `200`, `401`, `404`, `500` |
