# TULI — implementação, segurança e lançamento

## Estado real
A versão publicada no GitHub Pages é uma PWA de demonstração em evolução. A primeira camada de autenticação familiar foi adicionada, mas a aplicação ainda não está pronta para uso comercial nem para receber dados reais de crianças.

## Contas familiares
- A conta pertence ao adulto responsável; a criança não recebe credenciais.
- A mesma conta pode iniciar sessão em vários dispositivos.
- O cliente usa apenas a chave pública/publicável do projeto TULI. Nunca colocar uma chave service_role no repositório.
- A confirmação de e-mail, recuperação de senha e URLs de redirecionamento têm de ser configuradas e testadas no Supabase Auth.
- A interface permite terminar a sessão local, encerrar as outras sessões e encerrar todas as sessões.
- A lista de dispositivos individuais e a revogação por aparelho específico ainda exigem um serviço seguro de gestão de dispositivos.
- O perfil infantil é sincronizado em child_profiles. Rotinas visuais, cartões personalizados, frases favoritas e contador de atividades são sincronizados em child_app_state. Os registos diários livres continuam apenas no dispositivo e não são enviados para a nuvem nesta fase.

## Dados e privacidade
- RLS deve permanecer ativa em todas as tabelas expostas.
- Cada família só pode consultar e alterar os seus próprios registos.
- Os perfis infantis devem guardar apenas alcunha opcional, faixa etária e preferências funcionais não clínicas.
- Não recolher diagnóstico, relatórios clínicos, morada, escola, fotografias ou dados de saúde nesta fase.
- Não usar dados infantis para publicidade, perfilagem comercial ou treino de modelos.
- Implementar exportação, eliminação de conta/dados, política de privacidade, termos e consentimento parental verificável antes do lançamento.
- Não inserir dados reais de crianças durante testes técnicos.

## Segurança antes de vender
1. Testar registo e confirmação de e-mail.
2. Testar recuperação e alteração de senha.
3. Testar duas contas independentes e provar que não conseguem ler nem alterar os dados uma da outra.
4. Testar acesso sem sessão e tentativas de manipular identificadores.
5. Testar encerramento de sessões em vários dispositivos e documentar o tempo de expiração dos tokens.
6. Rever limites de tentativas, política de senha, MFA opcional, registos e alertas.
7. Rever backups, exportação, eliminação e resposta a incidentes.
8. Fazer revisão de segurança e privacidade independente antes de aceitar dados reais.

## Conteúdo educativo
A TULI é uma ferramenta educativa e de apoio. Não diagnostica, não promete desenvolver fala e não substitui terapia ou acompanhamento profissional. As atividades devem ser revistas por profissionais qualificados e permitir comunicação por fala, gesto, toque, imagens ou cartões.

## Comercialização
Site, domínio, páginas sociais, preços, pagamentos e publicação nas lojas serão preparados depois dos testes técnicos, revisão de privacidade e validação dos conteúdos. Não ativar pagamentos reais nesta fase.


## Verificação técnica adicional — 20/12/2026
- Confirmado que as seis tabelas públicas existentes têm RLS ativa.
- As políticas consultadas exigem autenticação e restringem os registos ao utilizador responsável e aos perfis infantis que lhe pertencem; as políticas de alteração também validam o proprietário no `WITH CHECK`.
- A verificação de segurança do Supabase continua a assinalar **proteção contra senhas comprometidas desativada**. Deve ser ativada nas definições de autenticação antes de abrir o registo ao público.
- A revisão das políticas não substitui o teste prático com duas contas independentes. Esse teste continua obrigatório antes de guardar dados reais.
