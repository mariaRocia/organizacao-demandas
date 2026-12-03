# Nexo - Configuração do Ambiente

## Pré-requisitos

1. Baixar e instalar o [Docker Desktop](https://docs.docker.com/desktop/).
2. Clonar este repositório e abrir a pasta do projeto no terminal. A raiz é a pasta onde está o arquivo `compose.yaml`.
3. Abrir o Docker Desktop e aguardar a inicialização. No Windows, usar o modo de containers Linux.

## Configuração e Execução

### 1. Subindo o ambiente com Docker

Após instalar o Docker e clonar o repositório, execute o seguinte comando na raiz do projeto:

```bash
docker compose up -d --build
```

Esse comando será responsável por:

- Instalar o Node.js, o MySQL e as dependências dentro dos containers.
- Compilar a interface em Vue.js.
- Criar e iniciar os containers da aplicação e do banco de dados.
- Criar as tabelas automaticamente na primeira inicialização.

### 2. Tempo de Configuração

Na primeira execução, pode haver um tempo maior de espera, pois o Docker precisa baixar as imagens e instalar as dependências.

O terminal mostrará o andamento dessas etapas. Para conferir se os containers estão prontos, execute:

```bash
docker compose ps
```

Os serviços `app` e `mysql` devem aparecer com o status `healthy`. A aplicação inicia depois que o banco estiver pronto.

### 3. Verificação das Instalações

Para acompanhar os logs da aplicação, execute:

```bash
docker compose logs -f app
```

Quando a configuração terminar, os logs mostrarão mensagens como estas:

```text
Banco nexo_demandas preparado. Os dados existentes foram preservados.
Nexo disponível em http://0.0.0.0:3001
```

Esse endereço é usado dentro do container. Para acessar pelo navegador, utilize a porta indicada na próxima etapa.

Pressione `Ctrl + C` para sair dos logs. Os containers continuarão rodando.

Se algum serviço apresentar erro, consulte os logs com:

```bash
docker compose logs --tail 100 app mysql
```

### 4. Acesso ao Projeto

Após a finalização da configuração, o sistema estará disponível em:

```text
http://localhost:8088
```

Para verificar a conexão com o banco de dados, acesse:

```text
http://localhost:8088/api/health
```

A resposta esperada é:

```json
{"status":"ok","storage":"mysql"}
```

### 5. Parando o Ambiente

Para encerrar os containers, execute:

```bash
docker compose down
```

Os dados ficam salvos no volume do Docker e estarão disponíveis quando o ambiente for iniciado novamente.
