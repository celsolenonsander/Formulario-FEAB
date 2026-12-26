# Ficha de Cadastro FEAB

Página estática. Os dados preenchidos
ficam no navegador: ao clicar no botão, a ficha é montada no WhatsApp para a
pessoa revisar e enviar.

## Configuração

Edite `config.json`:

- `whatsappNumber`: número que receberá a ficha, com DDI e DDD, somente dígitos
  (por exemplo, `"5519999999999"`). O botão informa se o número estiver vazio
  ou inválido.
- `requiredFields`: IDs dos campos obrigatórios. Para tornar outros campos
  obrigatórios, adicione seus IDs a essa lista; para removê-los, retire-os.
  Os IDs estão nos atributos `id` dos campos em `index.html`.

## Busca de CEP

Ao digitar os oito números do CEP, a página consulta o ViaCEP e preenche
logradouro, bairro, cidade e estado. Também é possível iniciar a consulta pelo
botão **Buscar CEP**. O CEP é enviado ao serviço ViaCEP; os demais dados do
formulário permanecem no navegador até a pessoa escolher enviá-los pelo
WhatsApp.

## Versões do cabeçalho

A URL normal mostra a arte com presidente e vice. Para mostrar somente o
presidente, acrescente `?cabecalho=presidente` ao endereço da página, por
exemplo: `https://seu-usuario.github.io/seu-repositorio/?cabecalho=presidente`.

## Publicação no GitHub Pages

Envie os arquivos desta pasta para um repositório GitHub. Em **Settings >
Pages**, selecione a branch e a pasta raiz (`/`) como fonte. A imagem original
`Sem título.jpeg` deve permanecer junto dos arquivos da página.
