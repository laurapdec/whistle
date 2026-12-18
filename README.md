# Whistle

Aprenda a reconhecer os pássaros do Brasil pelo canto. Projeto de hobby, sem fins comerciais.

    npm install
    npm run dev        # abre o app
    npm test           # testes
    npm run build      # site estático em dist/
    npm run catalogo   # refaz src/catalogo.json e public/midia (precisa de ffmpeg)

O progresso fica no navegador e, para quem cria conta, também no Supabase, junto com as amizades.
O banco está em `supabase/esquema.sql` (cole no SQL Editor; pode rodar de novo) e o endereço, em
`.env.production`. No painel, deixe o login por e-mail ligado e "Confirm email" desligado.
Sem o `.env.production`, o app funciona sem contas e o ranking usa links com o placar do dia.

Para revisar os áudios, abra o app com `#revisar` no fim do endereço.

Cantos e fotos vêm do iNaturalist, sob licenças Creative Commons. Várias proíbem uso comercial (NC),
então o app não pode ser vendido nem ter anúncios com este catálogo. Os créditos ficam em `src/catalogo.json`.
