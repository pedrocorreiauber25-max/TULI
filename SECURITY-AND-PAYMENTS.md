# TULI — plano de segurança, contas e pagamentos

Este documento define o trabalho necessário antes de a TULI ser disponibilizada a famílias. Não significa que essas funcionalidades já estejam implementadas.

## Princípios obrigatórios
- A conta é do adulto responsável; as crianças não têm credenciais próprias.
- Recolher o mínimo de dados possível. Não pedir diagnóstico, relatórios clínicos, morada, escola ou fotografias na fase inicial.
- O perfil da criança só deve guardar dados estritamente necessários e com consentimento parental verificável.
- Cada família só pode consultar e alterar os seus próprios perfis e registos.
- Não usar dados de crianças para publicidade, perfilagem comercial ou treino de modelos.
- Disponibilizar exportação e eliminação de conta/dados, política de privacidade clara e contactos de apoio.
- Não afirmar conformidade legal sem revisão especializada e testes.

## Arquitetura proposta
- Aplicação: interface PWA durante a fase de protótipo; avaliar empacotamento nativo para Android/iOS antes das lojas.
- Backend separado e exclusivo da TULI. Não reutilizar a base de dados de My Box in Love.
- Autenticação de adultos com verificação de email e recuperação de conta.
- Base de dados com Row Level Security (RLS) em todas as tabelas expostas.
- Identidade do responsável obtida do token autenticado; nunca confiar num user_id enviado livremente pelo navegador.
- Chaves secretas/service-role apenas no servidor, nunca no HTML, JavaScript público ou repositório.
- Cópias de segurança, limites de utilização, registos de segurança e processo de resposta a incidentes antes do lançamento.

## Estrutura de dados inicial a avaliar
- parent_accounts: identidade do adulto, ligada ao utilizador autenticado.
- child_profiles: alcunha opcional, faixa etária e preferências não clínicas.
- activity_progress: apenas progresso funcional mínimo, sem pontuações comparativas.
- subscriptions: estado de acesso confirmado pelo servidor, origem da compra, validade e identificador de transação protegido.

Cada tabela deverá ter RLS ativada e políticas de propriedade testadas com duas contas diferentes. Não criar políticas genéricas que permitam a qualquer utilizador autenticado ler todos os registos.

## Pagamentos e subscrições
- Android: Google Play Billing.
- iOS: Apple StoreKit / compras dentro da aplicação, respeitando as regras das lojas.
- A aplicação nunca decide sozinha que uma compra é válida.
- Um endpoint seguro no servidor valida recibos/tokens com a loja e atualiza o direito de acesso.
- Tratar renovação, cancelamento, expiração, reembolso, período de tolerância, recuperação de compras e mudança de dispositivo.
- Não guardar dados de cartões bancários. O pagamento é processado pelas lojas.
- Os preços indicativos anteriormente discutidos (€4,99/mês e €39,99/ano) são apenas uma hipótese comercial, ainda não configurada.

## Testes obrigatórios
1. Conta A não consegue ler nem alterar dados da conta B.
2. Utilizador sem sessão não consegue aceder a dados privados.
3. Utilizador não consegue tornar-se administrador alterando dados do perfil.
4. Subscrição falsa, expirada ou reembolsada não desbloqueia a aplicação.
5. Compra válida restaura acesso no mesmo dispositivo e noutro dispositivo.
6. Eliminação de conta remove os dados pessoais associados, respeitando obrigações legais de retenção.
7. Testes de acessibilidade, utilização por crianças, funcionamento offline e recuperação após perda de ligação.

## Estado atual
A versão presente continua a ser uma demonstração estática. Não tem autenticação, backend, sincronização, encriptação de dados de perfil, pagamentos ou recuperação de conta. Não usar dados reais de crianças nesta fase.
