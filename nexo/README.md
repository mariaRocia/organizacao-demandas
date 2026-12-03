# Nexo - Configuração do Ambiente

## Pré-requisitos

1. Baixar e instalar o Docker na máquina: [Docker Desktop](https://docs.docker.com/desktop/).
2. Clonar o projeto e entrar na pasta:

   ```bash
   git clone https://github.com/mariaRocia/organizacao-demandas.git
   cd organizacao-demandas
   ```

Após a instalação, abra o Docker Desktop e aguarde a inicialização. No Windows, use o modo de containers Linux.

## Configuração e Execução

### 1. Subindo o ambiente com Docker

Após instalar o Docker e clonar o repositório, abra o terminal na raiz do projeto e execute:

```bash
docker compose up -d --build
```

Esse comando será responsável por:

- Instalar o Node.js, o MySQL e as dependências do projeto dentro dos containers.
- Preparar a interface em Vue.js e a aplicação em Node.js.
- Criar e iniciar os containers necessários.
- Criar o banco e as tabelas automaticamente na primeira execução.

### 2. Tempo de Configuração

Na primeira execução, pode haver um tempo maior de espera, pois o Docker precisa baixar as imagens e instalar as dependências. Nas próximas vezes, parte dessa preparação já estará pronta.

Durante a criação do ambiente, o terminal exibirá mensagens semelhantes a estas:

```text
✔ nexo-app                  Built
✔ Network nexo_default      Created
✔ Volume nexo_mysql_data    Created
✔ Container nexo-mysql-1    Healthy
✔ Container nexo-app-1      Started
```

A aplicação aguarda o MySQL ficar pronto antes de iniciar.

### 3. Verificação das Instalações

Para acompanhar os logs da aplicação e conferir a inicialização, execute:

```bash
docker compose logs -f app
```

Quando tudo estiver configurado, você verá mensagens como estas:

#### Banco de dados preparado

```text
Banco nexo_demandas preparado. Os dados existentes foram preservados.
```

#### Projeto ativo

```text
Nexo disponível em http://0.0.0.0:3001
```

Esse endereço é usado dentro do container. Para acessar pelo navegador, use o endereço da próxima etapa.

Pressione `Ctrl + C` para sair dos logs. Os containers continuarão rodando.

Para verificar o estado dos containers, execute:

```bash
docker compose ps
```

Os serviços `app` e `mysql` devem aparecer como `healthy`. Se algum deles apresentar erro, consulte os logs:

```bash
docker compose logs --tail 100 app mysql
```

### 4. Acesso ao Projeto

Após a finalização da configuração, o site estará disponível em:

```text
http://localhost:8088
```

Para conferir a conexão com o banco, acesse [http://localhost:8088/api/health](http://localhost:8088/api/health). A resposta deve mostrar `"status":"ok"` e `"storage":"mysql"`.

### 5. Parando o Ambiente

Para encerrar os containers, execute:

```bash
docker compose down
```

Os dados ficam salvos no volume do Docker e estarão disponíveis quando o ambiente for iniciado novamente.
