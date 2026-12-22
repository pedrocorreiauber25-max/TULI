# TULI — Descobrir, brincar e crescer

Aplicação web progressiva em português do Brasil, destinada a apoiar comunicação, aprendizagem, emoções, rotinas, autonomia e brincadeira de crianças de 2 a 6 anos.

## Funcionalidades atualmente disponíveis
- Cartões de comunicação e construção de mensagens.
- Emoções, escolhas e sugestões de apoio.
- Exploração de cores, formas, números, letras e memória.
- Missões interativas de descoberta com 12 desafios sobre animais, comparação, organização e atenção, com alternativas em ordem variável, repetição e reforço positivo.
- Trilha infantil com 12 desafios progressivos de cores, animais, formas, escolhas, números, emoções, rotina, comunicação e atenção; respostas por toque, sem exigir fala e com reforço positivo.
- Rotinas visuais personalizáveis.
- Pausas e sugestões de conforto.
- Preferências de acessibilidade.
- Perfil infantil com preferências de linguagem, comunicação e som.
- Primeira integração de conta familiar Supabase: cadastro, login, recuperação de senha, sessão persistente, sair deste dispositivo, encerrar outras sessões e encerrar todas as sessões.
- Sincronização do perfil infantil, rotinas, cartões personalizados, frases favoritas e contador de atividades com a base de dados da família.

## Segurança e limitações
Esta versão está em implementação e **não está pronta para uso comercial**. A chave presente em `supabase-config.js` é uma chave publicável; nunca inserir chaves service_role ou segredos no navegador ou no GitHub.

As regras RLS da base de dados limitam os registos ao utilizador autenticado. Ainda é obrigatório testar com duas contas independentes, testar os fluxos de confirmação/recuperação de e-mail, configurar os URLs permitidos no Supabase Auth e validar a sincronização em vários dispositivos.

A interface permite encerrar sessões locais, outras sessões ou todas as sessões. Ainda não existe uma lista de dispositivos individuais nem revogação seletiva por aparelho.

Não introduzir dados clínicos, relatórios, moradas, escola ou fotografias de crianças. Não utilizar dados reais de crianças durante os testes técnicos. Exportação e eliminação de conta, gestão avançada de dispositivos, MFA opcional, pagamentos, backups e revisão independente de segurança/privacidade ainda precisam de ser concluídos.

A TULI é uma ferramenta educativa e de apoio. Não diagnostica, não promete desenvolver fala e não substitui terapia ou acompanhamento profissional.


### Novidade — jogo de classificação

- Atividade infantil com 12 desafios de classificação por categorias (animais, alimentos, transportes, roupas, utensílios, móveis, frutas, higiene e brinquedos).
- As opções aparecem em ordem variável, com repetição da instrução, tentativa sem punição e reforço positivo.
- A participação é registada no contador geral de atividades; não é uma avaliação clínica ou diagnóstica.


### Jogo de padrões

- 12 desafios visuais de sequências e padrões com cores, formas, animais, alimentos e objetos.
- Alternativas em ordem variável, repetição da instrução, tentativa sem punição e reforço positivo.
- A atividade não exige resposta falada e não é uma avaliação clínica.


### Jogo da memória com dificuldade ajustável

- Três níveis de dificuldade: 3, 5 ou 8 pares.
- Número de tentativas e pares encontrados apresentados durante a atividade.
- Cartas com identificação acessível e feedback positivo; a dificuldade pode ser ajustada ao conforto da criança.


### Desafios de resolução de problemas

- 12 situações cotidianas ilustradas: chuva, sede, higiene, frio, desenho, organização, descanso, cuidado com plantas, leitura, refeições e segurança na rua.
- Escolhas embaralhadas, repetição de instruções, feedback positivo e possibilidade de tentar novamente.
- O conteúdo deve ser acompanhado por um adulto e não substitui orientação de segurança ou supervisão.


## Verificações automáticas

O repositório inclui verificações básicas executadas pelo GitHub Actions em cada envio para a branch principal e em pull requests. O teste valida a sintaxe dos scripts embutidos, IDs HTML duplicados, elementos essenciais de comunicação, idioma do manifesto, ficheiros em cache e ausência de chaves privilegiadas do Supabase no cliente. Estas verificações são testes estáticos; não substituem testes reais em Android/iOS, testes de acessibilidade, nem auditoria de segurança.
